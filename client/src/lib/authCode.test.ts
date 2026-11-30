import { describe, expect, it } from 'vitest';
import { NOW, steamAccounts } from '../test/fixtures';
import { formatSeconds, getProgress, getRemaining, isEnding, toAccountCodes } from './authCode';

describe('authCode helpers', () => {
  it('converts server validity to a local expiry time', () => {
    expect(toAccountCodes(steamAccounts, NOW)).toEqual([
      { username: 'dolore2', code: 'C9PBD', expiresAt: NOW + 20_000 },
      { username: 'lorem3', code: '8RY3P', expiresAt: NOW + 20_000 },
    ]);
  });

  it.each([
    [NOW + 12_000, NOW, 12_000],
    [NOW, NOW + 1, 0],
    [NOW + 45_000, NOW, 30_000],
  ])('getRemaining(%i, %i) = %i', (expiresAt, now, expected) => {
    expect(getRemaining(expiresAt, now)).toBe(expected);
  });

  it('computes progress', () => {
    expect(getProgress(30_000)).toBe(1);
    expect(getProgress(7_500)).toBe(0.25);
  });

  it('marks the last five seconds as ending', () => {
    expect(isEnding(5_001)).toBe(false);
    expect(isEnding(5_000)).toBe(true);
  });

  it('rounds seconds up', () => {
    expect(formatSeconds(12_001)).toBe('13s');
    expect(formatSeconds(0)).toBe('0s');
  });
});
