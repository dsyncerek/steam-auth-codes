import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KNOWN_CODES, KNOWN_TIME, steamAccounts } from '../../test/fixtures';
import { SteamAccountAuthCode, SteamAccountService } from './steam-account.service';

describe('SteamAccountService', () => {
  let service: SteamAccountService;

  beforeEach(async () => {
    vi.useFakeTimers({ now: KNOWN_TIME });
    const moduleRef = await Test.createTestingModule({
      providers: [SteamAccountService, { provide: ConfigService, useValue: { get: vi.fn(() => steamAccounts) } }],
    }).compile();
    service = moduleRef.get(SteamAccountService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts configured accounts', () => {
    expect(service.count).toBe(2);
  });

  it('returns auth codes without shared secrets', () => {
    expect(service.getAuthCodes()).toStrictEqual([
      { username: 'dolore2', authCode: { code: KNOWN_CODES.dolore2, validity: 29_996 } },
      { username: 'dolore3', authCode: { code: KNOWN_CODES.dolore3, validity: 29_996 } },
    ]);
  });

  describe('watchAuthCodes', () => {
    it('emits immediately and then at every period boundary', () => {
      const emissions: SteamAccountAuthCode[][] = [];
      const subscription = service.watchAuthCodes().subscribe(codes => emissions.push(codes));

      expect(emissions).toHaveLength(1);
      vi.advanceTimersByTime(29_995);
      expect(emissions).toHaveLength(1);
      vi.advanceTimersByTime(1);
      expect(emissions).toHaveLength(2);
      expect(emissions[1][0].authCode.validity).toBe(30_000);
      expect(emissions[1][0].authCode.code).not.toBe(KNOWN_CODES.dolore2);
      vi.advanceTimersByTime(60_000);
      expect(emissions).toHaveLength(4);

      subscription.unsubscribe();
      vi.advanceTimersByTime(60_000);
      expect(emissions).toHaveLength(4);
    });

    it('does not drift over time', () => {
      const validities: number[] = [];
      service.watchAuthCodes().subscribe(codes => validities.push(codes[0].authCode.validity));

      vi.advanceTimersByTime(29_996 + 10 * 60_000);

      expect(validities).toEqual([29_996, ...Array<number>(21).fill(30_000)]);
    });
  });
});
