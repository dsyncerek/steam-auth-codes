import { Test } from '@nestjs/testing';
import { firstValueFrom, of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { SteamAccountGateway } from './steam-account.gateway';
import { SteamAccountAuthCode, SteamAccountService } from './steam-account.service';

describe('SteamAccountGateway', () => {
  it('wraps auth codes in the "accounts" event', async () => {
    const data: SteamAccountAuthCode[] = [{ username: 'lorem', authCode: { code: 'BCDFG', validity: 1000 } }];
    const moduleRef = await Test.createTestingModule({
      providers: [SteamAccountGateway, { provide: SteamAccountService, useValue: { watchAuthCodes: () => of(data) } }],
    }).compile();

    const response = await firstValueFrom(moduleRef.get(SteamAccountGateway).watchAccounts());

    expect(response).toEqual({ event: 'accounts', data });
  });
});
