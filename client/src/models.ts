export interface AuthCode {
  code: string;
  validity: number;
}

export interface SteamAccount {
  username: string;
  authCode: AuthCode;
}

export interface AccountCode {
  username: string;
  code: string;
  expiresAt: number;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'error';
