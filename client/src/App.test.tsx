import { act, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { FakeSocket } from './test/fakeSocket';
import { NOW, steamAccounts } from './test/fixtures';

const sockets = vi.hoisted(() => [] as FakeSocket[]);

vi.mock('socket.io-client', async () => {
  const { FakeSocket } = await import('./test/fakeSocket');
  return {
    io: () => {
      const socket = new FakeSocket();
      sockets.push(socket);
      return socket;
    },
  };
});

const socket = (): FakeSocket => {
  const current = sockets.at(-1);
  if (!current) {
    throw new Error('No socket created');
  }
  return current;
};

const receive = (event: string, ...args: unknown[]) => {
  act(() => {
    socket().receive(event, ...args);
  });
};

describe('App', () => {
  beforeEach(() => {
    sockets.length = 0;
    vi.useFakeTimers({ now: NOW, toFake: ['Date', 'setInterval', 'clearInterval'] });
  });

  it('shows a loading message until accounts arrive', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Steam Auth Codes' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('requests accounts on every connection', () => {
    render(<App />);

    receive('connect');
    receive('disconnect');
    receive('connect');

    expect(socket().emitted).toEqual(['accounts', 'accounts']);
  });

  it('shows an error when the server is unreachable', () => {
    render(<App />);

    receive('connect_error', new Error('xhr poll error'));

    expect(screen.getByRole('status')).toHaveTextContent("Can't connect to the server. Retrying…");
  });

  it('recovers after reconnecting', () => {
    render(<App />);

    receive('connect_error', new Error('xhr poll error'));
    receive('connect');
    receive('accounts', steamAccounts);

    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('shows a message when no accounts are configured', () => {
    render(<App />);

    receive('connect');
    receive('accounts', []);

    expect(screen.getByRole('status')).toHaveTextContent('No accounts configured.');
  });

  it('renders accounts and counts down their validity', () => {
    render(<App />);
    receive('connect');
    receive('accounts', steamAccounts);

    const card = screen.getByRole('button', { name: 'Copy code for dolore2' });
    expect(within(card).getByText('C9PBD')).toBeInTheDocument();
    expect(card).toHaveTextContent('20s');

    act(() => {
      vi.advanceTimersByTime(3_000);
    });

    expect(card).toHaveTextContent('17s');
  });

  it('replaces codes when the server pushes new ones', () => {
    render(<App />);
    receive('connect');
    receive('accounts', steamAccounts);

    receive('accounts', [{ username: 'dolore2', authCode: { code: 'BCDFG', validity: 30_000 } }]);

    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button')).toHaveTextContent('BCDFG');
  });

  it('disconnects the socket on unmount', () => {
    const { unmount } = render(<App />);

    unmount();

    expect(socket().disconnected).toBe(true);
  });
});
