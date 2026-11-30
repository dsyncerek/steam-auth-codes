import type { FC } from 'react';
import { useNow } from '../../hooks/useNow';
import type { AccountCode } from '../../models';
import { AccountCard } from '../AccountCard/AccountCard';
import styles from './AccountList.module.css';

interface AccountListProps {
  accounts: AccountCode[];
}

export const AccountList: FC<AccountListProps> = ({ accounts }) => {
  const now = useNow(1000);

  return (
    <ul className={styles.list}>
      {accounts.map(account => (
        <li key={account.username}>
          <AccountCard account={account} now={now} />
        </li>
      ))}
    </ul>
  );
};
