import { type FC, useEffect, useState } from 'react';
import { formatSeconds, getProgress, getRemaining, isEnding } from '../../lib/authCode';
import type { AccountCode } from '../../models';
import styles from './AccountCard.module.css';

const COPIED_TIMEOUT = 1500;

interface AccountCardProps {
  account: AccountCode;
  now: number;
}

export const AccountCard: FC<AccountCardProps> = ({ account: { username, code, expiresAt }, now }) => {
  const [copied, setCopied] = useState(false);
  const remaining = getRemaining(expiresAt, now);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const handle = setTimeout(() => {
      setCopied(false);
    }, COPIED_TIMEOUT);
    return () => {
      clearTimeout(handle);
    };
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      className={styles.card}
      data-ending={isEnding(remaining)}
      onClick={() => void copy()}
      aria-label={`Copy code for ${username}`}
    >
      <span className={styles.code}>{code}</span>
      <span
        className={styles.bar}
        role="progressbar"
        aria-label="Code validity"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(getProgress(remaining) * 100)}
      >
        <span className={styles.fill} style={{ transform: `scaleX(${getProgress(remaining).toString()})` }} />
      </span>
      <span className={styles.username}>{username}</span>
      <span className={styles.meta} aria-live="polite">
        {copied ? 'Copied!' : formatSeconds(remaining)}
      </span>
    </button>
  );
};
