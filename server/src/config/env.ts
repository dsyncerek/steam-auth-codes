import { z } from 'zod';

const steamAccountSchema = z.object({
  username: z.string().trim().min(1, 'username is required'),
  sharedSecret: z
    .base64('sharedSecret must be base64')
    .refine(secret => Buffer.from(secret, 'base64').length === 20, 'sharedSecret must encode 20 bytes'),
});

export type SteamAccount = z.infer<typeof steamAccountSchema>;

const parseSteamAccounts = (value: string): unknown[] =>
  value
    .split(',')
    .map(entry => entry.trim())
    .filter(Boolean)
    .map(entry => {
      const separator = entry.indexOf(':');
      return separator === -1
        ? { username: entry, sharedSecret: '' }
        : { username: entry.slice(0, separator), sharedSecret: entry.slice(separator + 1).trim() };
    });

export const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  STEAM_ACCOUNTS: z
    .string()
    .default('')
    .transform(parseSteamAccounts)
    .pipe(z.array(steamAccountSchema))
    .refine(
      accounts => new Set(accounts.map(account => account.username)).size === accounts.length,
      'usernames must be unique',
    ),
});

export type Env = z.infer<typeof envSchema>;

export const validateEnv = (config: Record<string, unknown>): Env => {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
};
