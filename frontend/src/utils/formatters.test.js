import { describe, expect, it } from 'vitest';
import {
  countWordsFromHtml,
  estimateReadingTime,
  resolveMediaUrl,
} from './formatters';

describe('Frontend formatters', () => {
  it('counts words and estimates reading time from HTML', () => {
    const html = '<h2>Heading</h2><p>Hello world from INKBLOG editorial platform.</p>';
    expect(countWordsFromHtml(html)).toBe(7);
    expect(estimateReadingTime(html)).toBe(1);
  });

  it('resolves local uploads and external URLs cleanly', () => {
    expect(resolveMediaUrl('https://images.unsplash.com/photo.jpg')).toBe(
      'https://images.unsplash.com/photo.jpg'
    );
    expect(resolveMediaUrl('/uploads/articles/sample.png')).toMatch(
      /\/uploads\/articles\/sample\.png$/
    );
  });
});
