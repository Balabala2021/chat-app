import React from "react";
import styles from "./WelcomeScreen.module.css";

export default function WelcomeScreen() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.icon}>⚡</div>
      <h2 className={styles.title}>Welcome to FlashChat</h2>
      <p className={styles.sub}>Select a room from the sidebar or create a new one to start chatting.</p>
    </div>
  );
}
