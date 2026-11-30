import type { AccountCode, SteamAccount } from '../models';

export const AUTH_CODE_PERIOD = 30_000;
export const ENDING_THRESHOLD = 5_000;

export const toAccountCodes = (accounts: SteamAccount[], receivedAt: number): AccountCode[] =>
  accounts.map(({ username, authCode }) => ({
    username,
    code: authCode.code,
    expiresAt: receivedAt + authCode.validity,
  }));

export const getRemaining = (expiresAt: number, now: number): number =>
  Math.min(AUTH_CODE_PERIOD, Math.max(0, expiresAt - now));

export const getProgress = (remaining: number): number => remaining / AUTH_CODE_PERIOD;

export const isEnding = (remaining: number): boolean => remaining <= ENDING_THRESHOLD;

export const formatSeconds = (remaining: number): string => `${Math.ceil(remaining / 1000).toString()}s`;
