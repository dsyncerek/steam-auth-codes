import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { toAccountCodes } from '../lib/authCode';
import type { AccountCode, ConnectionStatus, SteamAccount } from '../models';

export const useAccounts = (): { status: ConnectionStatus; accounts: AccountCode[] | undefined } => {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [accounts, setAccounts] = useState<AccountCode[]>();

  useEffect(() => {
    const socket = io();

    socket.on('connect', () => {
      setStatus('connected');
      socket.emit('accounts');
    });
    socket.on('connect_error', () => {
      setStatus('error');
    });
    socket.on('disconnect', () => {
      setStatus('connecting');
    });
    socket.on('accounts', (data: SteamAccount[]) => {
      setAccounts(toAccountCodes(data, Date.now()));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { status, accounts };
};
