import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const testSuffix = Date.now().toString(36);
const userA = {
  name: 'Test Writer A',
  username: `writera_${testSuffix}`,
  email: `writera_${testSuffix}@inkblog.test`,
  password: 'Password@123',
};
const userB = {
  name: 'Test Reader B',
  username: `readerb_${testSuffix}`,
  email: `readerb_${testSuffix}@inkblog.test`,
  password: 'Password@123',
};

let tokenA = '';
let tokenB = '';
let adminToken = '';
let createdPostId = '';
let createdPostSlug = '';
let createdCommentId = '';
let createdCategoryId = '';
let firstCategoryId = '';

beforeAll(async () => {
  const cat = await prisma.category.findFirst();
  firstCategoryId = cat.id;

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ identifier: 'admin@inkblog.dev', password: 'Admin@123456' });
  adminToken = adminLogin.body.data.token;
});

afterAll(async () => {
  if (createdPostId) {
    await prisma.blogPost.deleteMany({ where: { id: createdPostId } });
  }
  if (createdCategoryId) {
    await prisma.category.deleteMany({ where: { id: createdCategoryId } });
  }
  await prisma.user.deleteMany({
    where: { email: { in: [userA.email, userB.email] } },
  });
  await prisma.$disconnect();
});

describe('INKBLOG Backend REST API', () => {
  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  describe('Authentication & Authorization', () => {
    it('registers two new users and prevents duplicate registration', async () => {
      const resA = await request(app).post('/api/auth/register').send(userA);
      expect(resA.status).toBe(201);
      expect(resA.body.data.token).toBeTruthy();
      expect(resA.body.data.user.password).toBeUndefined();
      tokenA = resA.body.data.token;

      const resB = await request(app).post('/api/auth/register').send(userB);
      expect(resB.status).toBe(201);
      tokenB = resB.body.data.token;

      const dup = await request(app).post('/api/auth/register').send(userA);
      expect(dup.status).toBe(409);
    });

    it('rejects invalid credentials and authenticates valid login', async () => {
      const bad = await request(app)
        .post('/api/auth/login')
        .send({ identifier: userA.email, password: 'WrongPassword!' });
      expect(bad.status).toBe(401);

      const good = await request(app)
        .post('/api/auth/login')
        .send({ identifier: userA.username, password: userA.password });
      expect(good.status).toBe(200);
      expect(good.body.data.token).toBeTruthy();
    });

    it('protects /api/auth/me and blocks non-admin from /api/admin/dashboard', async () => {
      const unauth = await request(app).get('/api/auth/me');
      expect(unauth.status).toBe(401);

      const me = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${tokenA}`);
      expect(me.status).toBe(200);
      expect(me.body.data.user.email).toBe(userA.email);

      const forbidden = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${tokenA}`);
      expect(forbidden.status).toBe(403);
    });
  });

  describe('Blog Posts Lifecycle & Ownership', () => {
    it('creates a draft, updates it, publishes it, and enforces ownership', async () => {
      const draftRes = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          title: `Automated Architecture Essay ${testSuffix}`,
          subtitle: 'Testing draft to publish workflow',
          content: '<p>Full editorial test article body with <script>alert(1)</script> sanitized safely.</p>',
          categoryId: firstCategoryId,
          tags: ['Testing', 'Architecture'],
          status: 'DRAFT',
        });

      expect(draftRes.status).toBe(201);
      createdPostId = draftRes.body.data.post.id;
      createdPostSlug = draftRes.body.data.post.slug;
      expect(draftRes.body.data.post.status).toBe('DRAFT');
      expect(draftRes.body.data.post.content).not.toContain('<script>');

      // Draft should not be visible to anonymous users or userB
      const anonDraft = await request(app).get(`/api/posts/${createdPostSlug}`);
      expect(anonDraft.status).toBe(404);

      // UserB cannot edit UserA's post
      const forbiddenEdit = await request(app)
        .put(`/api/posts/${createdPostId}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ title: 'Hijacked Title' });
      expect(forbiddenEdit.status).toBe(403);

      // UserA publishes the post
      const pubRes = await request(app)
        .patch(`/api/posts/${createdPostId}/publish`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(pubRes.status).toBe(200);
      expect(pubRes.body.data.post.status).toBe('PUBLISHED');

      // Published post is now publicly readable & searchable
      const pubGet = await request(app).get(`/api/posts/${createdPostSlug}`);
      expect(pubGet.status).toBe(200);
      expect(pubGet.body.data.post.title).toContain(testSuffix);

      const searchGet = await request(app).get(`/api/posts?search=${testSuffix}`);
      expect(searchGet.status).toBe(200);
      expect(searchGet.body.data.posts.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Interactive Comment System & Security', () => {
    it('adds, replies, edits, likes, enforces ownership, and deletes comments', async () => {
      const unauthComment = await request(app)
        .post(`/api/posts/${createdPostId}/comments`)
        .send({ content: 'Anonymous comment attempt' });
      expect(unauthComment.status).toBe(401);

      const addRes = await request(app)
        .post(`/api/posts/${createdPostId}/comments`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ content: 'Thoughtful comment from User B' });
      expect(addRes.status).toBe(201);
      createdCommentId = addRes.body.data.comment.id;
      expect(addRes.body.data.totalCount).toBe(1);

      // UserA cannot edit UserB's comment
      const forbiddenCommentEdit = await request(app)
        .put(`/api/comments/${createdCommentId}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ content: 'Tampered comment' });
      expect(forbiddenCommentEdit.status).toBe(403);

      // UserB can edit their own comment
      const editRes = await request(app)
        .put(`/api/comments/${createdCommentId}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ content: 'Updated thoughtful comment from User B' });
      expect(editRes.status).toBe(200);
      expect(editRes.body.data.comment.content).toContain('Updated');

      // UserA replies to UserB's comment and likes it
      const replyRes = await request(app)
        .post(`/api/posts/${createdPostId}/comments`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ content: 'Thanks for reading!', parentId: createdCommentId });
      expect(replyRes.status).toBe(201);
      expect(replyRes.body.data.totalCount).toBe(2);

      const likeRes = await request(app)
        .post(`/api/comments/${createdCommentId}/like`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(likeRes.status).toBe(200);
      expect(likeRes.body.data.liked).toBe(true);
      expect(likeRes.body.data.likesCount).toBe(1);

      // UserA cannot delete UserB's comment
      const forbiddenDelete = await request(app)
        .delete(`/api/comments/${createdCommentId}`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(forbiddenDelete.status).toBe(403);

      // UserB deletes their own comment (cascading reply)
      const deleteRes = await request(app)
        .delete(`/api/comments/${createdCommentId}`)
        .set('Authorization', `Bearer ${tokenB}`);
      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.data.totalCount).toBe(0);
    });
  });

  describe('User Profile, Dashboard, Uploads & Admin Endpoints', () => {
    it('updates user profile and reads dashboard stats', async () => {
      const profRes = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ bio: 'Updated test author bio', location: 'Bengaluru' });
      expect(profRes.status).toBe(200);
      expect(profRes.body.data.user.profile.bio).toBe('Updated test author bio');

      const dashRes = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', `Bearer ${tokenA}`);
      expect(dashRes.status).toBe(200);
      expect(dashRes.body.data.stats.publishedCount).toBe(1);
    });

    it('rejects invalid file upload types and accepts valid PNG upload', async () => {
      const badUpload = await request(app)
        .post('/api/uploads/image')
        .set('Authorization', `Bearer ${tokenA}`)
        .attach('image', Buffer.from('not an image'), 'malicious.txt');
      expect(badUpload.status).toBe(400);

      // Minimal valid 1x1 PNG buffer
      const pngBuffer = Buffer.from(
        '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
        'hex'
      );
      const goodUpload = await request(app)
        .post('/api/uploads/image')
        .set('Authorization', `Bearer ${tokenA}`)
        .attach('image', pngBuffer, 'test-cover.png');
      expect(goodUpload.status).toBe(201);
      expect(goodUpload.body.data.url).toMatch(/^\/uploads\/articles\/.*\.png$/);

      // Cleanup uploaded test file
      const uploadedFile = path.resolve(__dirname, '..', goodUpload.body.data.url.replace(/^\//, ''));
      if (fs.existsSync(uploadedFile)) {
        fs.unlinkSync(uploadedFile);
      }
    });

    it('allows admin to view dashboard analytics and manage categories', async () => {
      const adminDash = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminDash.status).toBe(200);
      expect(adminDash.body.data.overview.totalUsers).toBeGreaterThanOrEqual(6);
      expect(adminDash.body.data.overview.publishedArticles).toBeGreaterThanOrEqual(20);

      const catRes = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: `Test Category ${testSuffix}`, description: 'Temporary test category' });
      expect(catRes.status).toBe(201);
      createdCategoryId = catRes.body.data.category.id;

      const delCat = await request(app)
        .delete(`/api/categories/${createdCategoryId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delCat.status).toBe(200);
      createdCategoryId = '';
    });
  });
});
