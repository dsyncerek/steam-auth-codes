import { describe, expect, it } from 'vitest';
import { STEAM_ACCOUNTS_ENV, steamAccounts } from '../test/fixtures';
import { validateEnv } from './env';

describe('validateEnv', () => {
  it('applies defaults', () => {
    expect(validateEnv({})).toEqual({ PORT: 3000, STEAM_ACCOUNTS: [] });
  });

  it('parses port and accounts', () => {
    expect(validateEnv({ PORT: '4000', STEAM_ACCOUNTS: STEAM_ACCOUNTS_ENV })).toEqual({
      PORT: 4000,
      STEAM_ACCOUNTS: steamAccounts,
    });
  });

  it('ignores whitespace and empty entries', () => {
    const env = validateEnv({ STEAM_ACCOUNTS: ` dolore2 : kaGRU+4Rfsq3QCEPmv69r/C61qk= ,, ` });

    expect(env.STEAM_ACCOUNTS).toEqual([steamAccounts[0]]);
  });

  it('drops unknown variables', () => {
    expect(validateEnv({ SECRET: 'x' })).not.toHaveProperty('SECRET');
  });

  it.each([
    ['PORT', 'abc'],
    ['PORT', '70000'],
    ['STEAM_ACCOUNTS', 'lorem'],
    ['STEAM_ACCOUNTS', ':kaGRU+4Rfsq3QCEPmv69r/C61qk='],
    ['STEAM_ACCOUNTS', 'lorem:not base64'],
    ['STEAM_ACCOUNTS', 'lorem:WIlffXDw/5LY94S5gWjUR3zLRR8=s'],
    ['STEAM_ACCOUNTS', 'lorem:c2hvcnQ='],
    ['STEAM_ACCOUNTS', `${STEAM_ACCOUNTS_ENV},dolore2:kaGRU+4Rfsq3QCEPmv69r/C61qk=`],
  ])('rejects invalid %s=%s', (key, value) => {
    expect(() => validateEnv({ [key]: value })).toThrow(/Invalid environment variables/);
  });

  it('does not reveal secrets in the error message', () => {
    expect(() => validateEnv({ STEAM_ACCOUNTS: 'lorem:c2hvcnQ=' })).toThrow(/sharedSecret must encode 20 bytes/);
    expect(() => validateEnv({ STEAM_ACCOUNTS: 'lorem:c2hvcnQ=' })).not.toThrow(/c2hvcnQ=/);
  });
});
