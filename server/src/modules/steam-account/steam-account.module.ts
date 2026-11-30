import { Module } from '@nestjs/common';
import { SteamAccountGateway } from './steam-account.gateway';
import { SteamAccountService } from './steam-account.service';

@Module({
  providers: [SteamAccountService, SteamAccountGateway],
  exports: [SteamAccountService],
})
export class SteamAccountModule {}
