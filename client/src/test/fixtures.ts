import type { AccountCode, SteamAccount } from '../models';

export const NOW = 1_796_038_290_000;

export const steamAccounts: SteamAccount[] = [
  { username: 'dolore2', authCode: { code: 'C9PBD', validity: 20_000 } },
  { username: 'lorem3', authCode: { code: '8RY3P', validity: 20_000 } },
];

export const accountCode = (overrides: Partial<AccountCode> = {}): AccountCode => ({
  username: 'dolore2',
  code: 'C9PBD',
  expiresAt: NOW + 20_000,
  ...overrides,
});
