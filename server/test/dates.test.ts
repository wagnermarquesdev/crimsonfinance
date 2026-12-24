import { describe, expect, it } from 'vitest';
import { todayISO } from '../src/domain/dates.js';

describe('todayISO', () => {
  it('usa o fuso do Brasil, não o do servidor (UTC)', () => {
    // 22/12 01:30 UTC = 21/12 22:30 em Brasília
    const now = new Date('2026-12-22T01:30:00Z');
    expect(todayISO('America/Sao_Paulo', now)).toBe('2026-12-21');
    expect(todayISO('UTC', now)).toBe('2026-12-22');
  });
});
