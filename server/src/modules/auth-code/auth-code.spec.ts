import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTH_CODE_PATTERN, KNOWN_CODES, KNOWN_TIME, steamAccounts } from '../../test/fixtures';
import { AUTH_CODE_PERIOD, createAuthCode, msUntilNextPeriod } from './auth-code';

describe('msUntilNextPeriod', () => {
  it.each([
    [0, 30_000],
    [1, 29_999],
    [29_999, 1],
    [30_000, 30_000],
    [KNOWN_TIME, 29_996],
  ])('at %i returns %i', (now, expected) => {
    expect(msUntilNextPeriod(now)).toBe(expected);
  });
});

describe('createAuthCode', () => {
  const [{ sharedSecret }] = steamAccounts;

  beforeEach(() => {
    vi.useFakeTimers({ now: KNOWN_TIME });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('generates the Steam Guard code and remaining validity', () => {
    expect(createAuthCode(sharedSecret)).toEqual({ code: KNOWN_CODES.dolore2, validity: 29_996 });
  });

  it('keeps the code within one period and changes it in the next one', () => {
    const first = createAuthCode(sharedSecret);
    vi.advanceTimersByTime(29_995);
    const sameWindow = createAuthCode(sharedSecret);
    vi.advanceTimersByTime(1);
    const nextWindow = createAuthCode(sharedSecret);

    expect(sameWindow).toEqual({ code: first.code, validity: 1 });
    expect(nextWindow.code).toMatch(AUTH_CODE_PATTERN);
    expect(nextWindow.code).not.toBe(first.code);
    expect(nextWindow.validity).toBe(AUTH_CODE_PERIOD);
  });
});
