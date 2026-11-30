import type { FC } from 'react';
import { AccountList } from './components/AccountList/AccountList';
import { Layout } from './components/Layout/Layout';
import { Message } from './components/Message/Message';
import { useAccounts } from './hooks/useAccounts';

export const App: FC = () => {
  const { status, accounts } = useAccounts();

  const renderContent = () => {
    if (status === 'error') {
      return <Message>Can&apos;t connect to the server. Retrying&hellip;</Message>;
    }
    if (!accounts) {
      return <Message>Loading&hellip;</Message>;
    }
    if (accounts.length === 0) {
      return <Message>No accounts configured.</Message>;
    }
    return <AccountList accounts={accounts} />;
  };

  return <Layout>{renderContent()}</Layout>;
};
