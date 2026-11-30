import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { Server } from 'node:http';
import { io, Socket } from 'socket.io-client';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { API_PREFIX, AppModule } from './app.module';
import { validateEnv } from './config/env';
import { SteamAccountAuthCode } from './modules/steam-account/steam-account.service';
import { AUTH_CODE_PATTERN, STEAM_ACCOUNTS_ENV } from './test/fixtures';

describe('App (e2e)', () => {
  let app: INestApplication<Server>;
  let socket: Socket | undefined;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ConfigService)
      .useValue(new ConfigService(validateEnv({ STEAM_ACCOUNTS: STEAM_ACCOUNTS_ENV })))
      .compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix(API_PREFIX);
    await app.listen(0);
  });

  afterEach(() => {
    socket?.disconnect();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health reports status and account count', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);

    expect(response.body).toEqual({ status: 'ok', accounts: 2 });
  });

  it('returns a JSON 404 for unknown API routes', async () => {
    const response = await request(app.getHttpServer()).get('/api/unknown').expect(404);

    expect(response.body).toMatchObject({ statusCode: 404, message: 'Cannot GET /api/unknown' });
  });

  it('streams auth codes over socket.io without shared secrets', async () => {
    const client = io(await app.getUrl(), { transports: ['websocket'] });
    socket = client;
    const accounts = await new Promise<SteamAccountAuthCode[]>(resolve => {
      client.on('accounts', resolve);
      client.emit('accounts');
    });

    expect(accounts.map(account => account.username)).toEqual(['dolore2', 'dolore3']);
    for (const account of accounts) {
      expect(Object.keys(account)).toEqual(['username', 'authCode']);
      expect(account.authCode.code).toMatch(AUTH_CODE_PATTERN);
      expect(account.authCode.validity).toBeGreaterThan(0);
      expect(account.authCode.validity).toBeLessThanOrEqual(30_000);
    }
  });
});
