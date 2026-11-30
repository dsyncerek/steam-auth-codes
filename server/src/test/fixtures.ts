import { SteamAccount } from '../config/env';

export const steamAccounts: SteamAccount[] = [
  { username: 'dolore2', sharedSecret: 'kaGRU+4Rfsq3QCEPmv69r/C61qk=' },
  { username: 'dolore3', sharedSecret: '+UnU9Xkq/+5NuAHE6otDZrPVtKw=' },
];

export const STEAM_ACCOUNTS_ENV = steamAccounts.map(account => `${account.username}:${account.sharedSecret}`).join(',');

// Window start 1796038290000; codes recorded from the original 2019 server.
export const KNOWN_TIME = 1_796_038_290_004;
export const KNOWN_CODES = { dolore2: 'C9PBD', dolore3: '8RY3P' };

export const AUTH_CODE_PATTERN = /^[23456789BCDFGHJKMNPQRTVWXY]{5}$/;
