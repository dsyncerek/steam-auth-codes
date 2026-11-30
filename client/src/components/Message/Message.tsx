import type { FC, ReactNode } from 'react';
import styles from './Message.module.css';

interface MessageProps {
  children: ReactNode;
}

export const Message: FC<MessageProps> = ({ children }) => (
  <p className={styles.message} role="status">
    {children}
  </p>
);
