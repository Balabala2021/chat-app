import React, { useEffect, useRef, useState, useCallback } from "react";
import useChatStore from "../store/chatStore";
import useAuthStore from "../store/authStore";
import { getSocket } from "../utils/socket";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import styles from "./ChatWindow.module.css";

export default function ChatWindow() {
  const { activeRoom, messages, typingUsers } = useChatStore();
  const { user } = useAuthStore();
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);

  const roomMessages = messages[activeRoom?._id] || [];
  const roomTyping = typingUsers[activeRoom?._id] || {};
  const typingList = Object.values(roomTyping).filter(Boolean);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [roomMessages.length]);

  useEffect(() => {
    const socket = getSocket();
    if (socket && activeRoom) {
      socket.emit("join_room", { roomId: activeRoom._id });
      socket.emit("mark_read", { roomId: activeRoom._id });
    }
  }, [activeRoom?._id]);

  const handleTyping = useCallback(() => {
    const socket = getSocket();
    if (!socket || !activeRoom) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit("typing", { roomId: activeRoom._id });
    }

    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit("stop_typing", { roomId: activeRoom._id });
    }, 1500);
  }, [activeRoom]);

  const sendMessage = () => {
    const socket = getSocket();
    if (!socket || !input.trim() || !activeRoom) return;

    socket.emit("send_message", {
      roomId: activeRoom._id,
      content: input.trim(),
    });
    setInput("");

    if (isTypingRef.current) {
      isTypingRef.current = false;
      socket.emit("stop_typing", { roomId: activeRoom._id });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className={styles.window}>
      <div className={styles.header}>
        <div className={styles.roomInfo}>
          <span className={styles.roomName}>{activeRoom.name}</span>
          <span className={styles.memberCount}>
            {activeRoom.members?.length} members
          </span>
        </div>
      </div>

      <div className={styles.messages}>
        {roomMessages.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>💬</div>
            <p>No messages yet. Say hello!</p>
          </div>
        )}

        {roomMessages.map((msg, idx) => {
          const prev = roomMessages[idx - 1];
          const showAvatar = !prev || prev.sender?._id !== msg.sender?._id;
          return (
            <MessageBubble
              key={msg._id}
              message={msg}
              isOwn={msg.sender?._id === user?._id}
              showAvatar={showAvatar}
              roomId={activeRoom._id}
            />
          );
        })}

        {typingList.length > 0 && <TypingIndicator names={typingList} />}
        <div ref={bottomRef} />
      </div>

      <div className={styles.inputArea}>
        <input
          className={styles.input}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            handleTyping();
          }}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${activeRoom.name}`}
          autoFocus
        />
        <button
          className={styles.sendBtn}
          onClick={sendMessage}
          disabled={!input.trim()}
        >
          ➤
        </button>
      </div>
    </div>
  );
}
