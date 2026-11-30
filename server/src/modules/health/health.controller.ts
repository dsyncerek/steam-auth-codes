import { Controller, Get } from '@nestjs/common';
import { SteamAccountService } from '../steam-account/steam-account.service';

@Controller('health')
export class HealthController {
  constructor(private readonly steamAccountService: SteamAccountService) {}

  @Get()
  public check(): { status: 'ok'; accounts: number } {
    return { status: 'ok', accounts: this.steamAccountService.count };
  }
}
