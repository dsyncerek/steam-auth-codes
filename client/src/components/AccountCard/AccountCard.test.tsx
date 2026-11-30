import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { accountCode, NOW } from '../../test/fixtures';
import { AccountCard } from './AccountCard';

describe('AccountCard', () => {
  it('shows code, username and remaining time', () => {
    render(<AccountCard account={accountCode()} now={NOW + 8_000} />);

    const card = screen.getByRole('button', { name: 'Copy code for dolore2' });
    expect(card).toHaveTextContent('C9PBD');
    expect(card).toHaveTextContent('dolore2');
    expect(card).toHaveTextContent('12s');
    expect(card).toHaveAttribute('data-ending', 'false');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
  });

  it('highlights a code that is about to expire', () => {
    render(<AccountCard account={accountCode()} now={NOW + 16_000} />);

    expect(screen.getByRole('button')).toHaveAttribute('data-ending', 'true');
  });

  it('never shows negative time for an expired code', () => {
    render(<AccountCard account={accountCode()} now={NOW + 60_000} />);

    expect(screen.getByRole('button')).toHaveTextContent('0s');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('copies the code to the clipboard', async () => {
    const user = userEvent.setup();
    render(<AccountCard account={accountCode()} now={NOW} />);

    await user.click(screen.getByRole('button'));

    expect(await navigator.clipboard.readText()).toBe('C9PBD');
    expect(screen.getByRole('button')).toHaveTextContent('Copied!');
  });

  it('hides the copy confirmation after a moment', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValueOnce();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    render(<AccountCard account={accountCode()} now={NOW} />);

    fireEvent.click(screen.getByRole('button'));
    await act(() => Promise.resolve());
    expect(screen.getByRole('button')).toHaveTextContent('Copied!');
    act(() => {
      vi.advanceTimersByTime(1_500);
    });

    expect(screen.getByRole('button')).not.toHaveTextContent('Copied!');
  });

  it('keeps the remaining time when copying fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    render(<AccountCard account={accountCode()} now={NOW} />);

    await user.click(screen.getByRole('button'));

    expect(screen.getByRole('button')).toHaveTextContent('20s');
  });
});
