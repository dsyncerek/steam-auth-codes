import { SubscribeMessage, WebSocketGateway, WsResponse } from '@nestjs/websockets';
import { map, Observable } from 'rxjs';
import { SteamAccountAuthCode, SteamAccountService } from './steam-account.service';

@WebSocketGateway()
export class SteamAccountGateway {
  constructor(private readonly steamAccountService: SteamAccountService) {}

  @SubscribeMessage('accounts')
  public watchAccounts(): Observable<WsResponse<SteamAccountAuthCode[]>> {
    return this.steamAccountService.watchAuthCodes().pipe(map(data => ({ event: 'accounts', data })));
  }
}
