import React, { useState } from "react";
import { getSocket } from "../utils/socket";
import styles from "./MessageBubble.module.css";

const EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥"];

const avatarColor = (name) => {
  const colors = ["#6c63ff","#f59e0b","#10b981","#3b82f6","#ec4899","#8b5cf6"];
  let i = 0;
  for (let c of (name || "")) i += c.charCodeAt(0);
  return colors[i % colors.length];
};

const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function MessageBubble({ message, isOwn, showAvatar, roomId }) {
  const [showPicker, setShowPicker] = useState(false);

  const reactToMessage = (emoji) => {
    const socket = getSocket();
    if (socket) {
      socket.emit("react_message", { messageId: message._id, emoji, roomId });
    }
    setShowPicker(false);
  };

  const groupedReactions = (message.reactions || []).reduce((acc, r) => {
    acc[r.emoji] = (acc[r.emoji] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className={`${styles.wrapper} ${isOwn ? styles.own : ""}`}>
      {!isOwn && showAvatar && (
        <div
          className={`avatar ${styles.avatar}`}
          style={{ background: avatarColor(message.sender?.username), color: "#fff", fontSize: 11, width: 30, height: 30 }}
        >
          {message.sender?.username?.slice(0, 2).toUpperCase()}
        </div>
      )}
      {!isOwn && !showAvatar && <div style={{ width: 30 }} />}

      <div className={styles.content}>
        {!isOwn && showAvatar && (
          <span className={styles.senderName}>{message.sender?.username}</span>
        )}

        <div
          className={styles.bubble}
          onMouseEnter={() => setShowPicker(true)}
          onMouseLeave={() => setShowPicker(false)}
        >
          <span className={styles.text}>{message.content}</span>
          <span className={styles.time}>{formatTime(message.createdAt)}</span>

          {showPicker && (
            <div className={styles.emojiPicker}>
              {EMOJIS.map((e) => (
                <button key={e} className={styles.emojiBtn} onClick={() => reactToMessage(e)}>
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>

        {Object.entries(groupedReactions).length > 0 && (
          <div className={styles.reactions}>
            {Object.entries(groupedReactions).map(([emoji, count]) => (
              <button
                key={emoji}
                className={styles.reaction}
                onClick={() => reactToMessage(emoji)}
              >
                {emoji} <span>{count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
