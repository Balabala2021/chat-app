import React from "react";
import styles from "./TypingIndicator.module.css";

export default function TypingIndicator({ names }) {
  const label =
    names.length === 1
      ? `${names[0]} is typing`
      : names.length === 2
      ? `${names[0]} and ${names[1]} are typing`
      : "Several people are typing";

  return (
    <div className={styles.wrapper}>
      <div className={styles.dots}>
        <span /><span /><span />
      </div>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
