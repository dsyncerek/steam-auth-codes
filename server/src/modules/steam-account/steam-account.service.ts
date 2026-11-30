import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { defer, map, Observable, repeat, startWith, timer } from 'rxjs';
import { Env, SteamAccount } from '../../config/env';
import { AuthCode, createAuthCode, msUntilNextPeriod } from '../auth-code/auth-code';

export interface SteamAccountAuthCode {
  username: string;
  authCode: AuthCode;
}

@Injectable()
export class SteamAccountService {
  private readonly steamAccounts: SteamAccount[];

  constructor(configService: ConfigService<Env, true>) {
    this.steamAccounts = configService.get('STEAM_ACCOUNTS', { infer: true });
  }

  public get count(): number {
    return this.steamAccounts.length;
  }

  public getAuthCodes(): SteamAccountAuthCode[] {
    return this.steamAccounts.map(({ username, sharedSecret }) => ({
      username,
      authCode: createAuthCode(sharedSecret),
    }));
  }

  public watchAuthCodes(): Observable<SteamAccountAuthCode[]> {
    return defer(() => timer(msUntilNextPeriod(Date.now()))).pipe(
      repeat(),
      startWith(null),
      map(() => this.getAuthCodes()),
    );
  }
}
