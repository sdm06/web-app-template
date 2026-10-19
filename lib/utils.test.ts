import { describe, it, expect } from 'vitest';
import { cn, formatCurrency, formatDate, getInitials, slugify, truncate } from '@/lib/utils';

describe('utils', () => {
  describe('cn', () => {
    it('merges class names correctly', () => {
      expect(cn('foo', 'bar')).toBe('foo bar');
      expect(cn('foo', false && 'bar')).toBe('foo');
      expect(cn('foo', { bar: true, baz: false })).toBe('foo bar');
    });

    it('handles tailwind conflicts', () => {
      expect(cn('p-2 p-4')).toBe('p-4');
      expect(cn('text-red-500 text-blue-500')).toBe('text-blue-500');
    });
  });

  describe('formatCurrency', () => {
    it('formats USD correctly', () => {
      expect(formatCurrency(2900)).toBe('$29');
      expect(formatCurrency(2999)).toBe('$30');
      expect(formatCurrency(0)).toBe('$0');
    });

    it('handles different currencies', () => {
      expect(formatCurrency(2900, 'EUR')).toBe('€29');
      expect(formatCurrency(2900, 'GBP')).toBe('£29');
    });
  });

  describe('formatDate', () => {
    it('formats date correctly', () => {
      const date = new Date('2024-01-15T10:30:00Z');
      const formatted = formatDate(date);
      expect(formatted).toContain('Jan');
      expect(formatted).toContain('15');
      expect(formatted).toContain('2024');
    });
  });

  describe('getInitials', () => {
    it('gets initials from name', () => {
      expect(getInitials('John Doe')).toBe('JD');
      expect(getInitials('Alice')).toBe('A');
      expect(getInitials('  John  Doe  ')).toBe('JD');
    });

    it('handles edge cases', () => {
      expect(getInitials('')).toBe('');
      expect(getInitials('A B C D')).toBe('AB');
    });
  });

  describe('slugify', () => {
    it('creates slug from text', () => {
      expect(slugify('Hello World')).toBe('hello-world');
      expect(slugify('Hello  World!')).toBe('hello-world');
      expect(slugify('Test@#$%')).toBe('test');
    });
  });

  describe('truncate', () => {
    it('truncates long text', () => {
      expect(truncate('Hello World', 8)).toBe('Hello Wo...');
      expect(truncate('Hi', 10)).toBe('Hi');
      expect(truncate('Hello World', 11)).toBe('Hello World');
    });
  });
});
