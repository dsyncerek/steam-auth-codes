import type { FC, ReactNode } from 'react';
import styles from './Layout.module.css';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: FC<LayoutProps> = ({ children }) => (
  <>
    <header className={styles.section}>
      <h1 className={styles.title}>Steam Auth Codes</h1>
      <p className={styles.description}>All your Steam Guard codes in one place.</p>
    </header>
    <main className={`${styles.section} ${styles.main}`}>{children}</main>
    <footer className={`${styles.section} ${styles.footer}`}>
      <p>
        Created with <span className={styles.heart}>❤</span> by <a href="https://dsyncerek.dev/">dsyncerek</a>.
      </p>
    </footer>
  </>
);
