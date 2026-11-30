import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';
import { validateEnv } from './config/env';
import { HealthController } from './modules/health/health.controller';
import { SteamAccountModule } from './modules/steam-account/steam-account.module';

export const API_PREFIX = 'api';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '../../client/dist'),
      exclude: [`/${API_PREFIX}/{*path}`],
    }),
    SteamAccountModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
