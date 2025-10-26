import React from 'react';
import styles from './GameLayout.module.css';

interface GameLayoutProps {
  canvas: React.ReactNode;
  sidebarLeft: React.ReactNode;
  sidebarRight: React.ReactNode;
  footer: React.ReactNode;
  mobileControls: React.ReactNode;
}

export const GameLayout: React.FC<GameLayoutProps> = ({
  canvas,
  sidebarLeft,
  sidebarRight,
  footer,
  mobileControls,
}) => {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Snake Web</h1>
        <p className={styles.subtitle}>经典贪吃蛇，全新体验</p>
      </header>
      <main className={styles.main}>
        <aside className={styles.sidebar}>{sidebarLeft}</aside>
        <section className={styles.canvas}>{canvas}</section>
        <aside className={styles.sidebar}>{sidebarRight}</aside>
      </main>
      <footer className={styles.footer}>
        <div className={styles.desktopFooter}>{footer}</div>
        <div className={styles.mobileControls}>{mobileControls}</div>
      </footer>
    </div>
  );
};
