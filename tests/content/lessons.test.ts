import { describe, expect, it } from 'vitest';
import { lessons } from '@/content/lessons';
import { Lesson, type Fr } from '@/content/types';

const both = (fr: Fr) => (typeof fr === 'string' ? [fr] : [fr.CA, fr.FR]);

describe('lessons (bible section 5)', () => {
  it('has L1 to L8, each valid', () => {
    expect(lessons.map((l) => l.id)).toEqual(['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8']);
    for (const lesson of lessons) expect(() => Lesson.parse(lesson), lesson.id).not.toThrow();
  });

  it('keeps every lesson to 3 items or fewer, each with a reason (R-15, R-16)', () => {
    for (const lesson of lessons) {
      expect(lesson.items.length).toBeLessThanOrEqual(3);
      for (const item of lesson.items) if (item.type !== 'reveal') expect(item.reason.en.length).toBeGreaterThan(0);
    }
  });

  it('has no empty English or French text', () => {
    const walk = (value: unknown): void => {
      if (typeof value === 'string') expect(value.trim().length).toBeGreaterThan(0);
      else if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') Object.values(value).forEach(walk);
    };
    walk(lessons);
  });

  it('points fill-gap answers at a real chip', () => {
    for (const lesson of lessons)
      for (const item of lesson.items)
        if (item.type === 'fillGap') expect(item.answer).toBeLessThan(item.chips.length);
  });

  it('uses curly apostrophes only', () => {
    const text = JSON.stringify(lessons);
    expect(text).not.toMatch(/'/);
    for (const lesson of lessons) both(lesson.title.fr).forEach((t) => expect(t).not.toMatch(/'/));
  });
});
