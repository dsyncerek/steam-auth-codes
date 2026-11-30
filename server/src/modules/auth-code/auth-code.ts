import { generateAuthCode } from 'steam-totp';

export const AUTH_CODE_PERIOD = 30_000;

export interface AuthCode {
  code: string;
  validity: number;
}

export const msUntilNextPeriod = (now: number): number => AUTH_CODE_PERIOD - (now % AUTH_CODE_PERIOD);

export const createAuthCode = (sharedSecret: string): AuthCode => ({
  code: generateAuthCode(sharedSecret),
  validity: msUntilNextPeriod(Date.now()),
});
