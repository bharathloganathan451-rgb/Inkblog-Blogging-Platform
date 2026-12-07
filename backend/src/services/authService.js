import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import env from '../config/env.js';
import ApiError from '../utils/apiError.js';
import { sanitizePlainText } from '../utils/sanitize.js';

export function signToken(user, rememberMe = false) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      username: user.username,
    },
    env.jwtSecret,
    { expiresIn: rememberMe ? '30d' : env.jwtExpiresIn }
  );
}

export function sanitizeUserOutput(user) {
  if (!user) return null;
  const { password: _removed, ...safeUser } = user;
  return safeUser;
}

export async function registerUser({ name, username, email, password }) {
  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { username }],
    },
    select: { email: true, username: true },
  });

  if (existing) {
    if (existing.email === email) {
      throw new ApiError(409, 'An account with this email already exists.');
    }
    throw new ApiError(409, 'This username is already taken.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name: sanitizePlainText(name),
      username,
      email,
      password: hashedPassword,
      role: 'USER',
      profile: {
        create: {
          bio: '',
          avatar: '',
        },
      },
    },
    include: { profile: true },
  });

  const token = signToken(user);
  return { user: sanitizeUserOutput(user), token };
}

export async function loginUser({ identifier, password, rememberMe = false }) {
  const normalized = identifier.trim().toLowerCase();

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalized }, { username: normalized }],
    },
    include: { profile: true },
  });

  if (!user) {
    throw new ApiError(401, 'Invalid email/username or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated by an administrator.');
  }

  const passwordValid = await bcrypt.compare(password, user.password);
  if (!passwordValid) {
    throw new ApiError(401, 'Invalid email/username or password.');
  }

  const token = signToken(user, rememberMe);
  return { user: sanitizeUserOutput(user), token };
}
