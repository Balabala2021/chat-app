import React, { useState } from "react";
import useAuthStore from "../store/authStore";
import useChatStore from "../store/chatStore";
import CreateRoomModal from "./CreateRoomModal";
import styles from "./Sidebar.module.css";

const getInitials = (name) => name?.slice(0, 2).toUpperCase() || "??";
const avatarColor = (name) => {
  const colors = ["#6c63ff","#f59e0b","#10b981","#3b82f6","#ec4899","#8b5cf6"];
  let i = 0;
  for (let c of (name || "")) i += c.charCodeAt(0);
  return colors[i % colors.length];
};

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { rooms, activeRoom, setActiveRoom, fetchMessages } = useChatStore();
  const [showCreate, setShowCreate] = useState(false);

  const handleRoomClick = (room) => {
    setActiveRoom(room);
    fetchMessages(room._id);
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>⚡</span>
          <span className={styles.brandName}>FlashChat</span>
        </div>
        <button className={styles.createBtn} onClick={() => setShowCreate(true)} title="New room">
          +
        </button>
      </div>

      <div className={styles.section}>
        <span className={styles.sectionLabel}>Rooms</span>
      </div>

      <div className={styles.rooms}>
        {rooms.length === 0 && (
          <p className={styles.empty}>No rooms yet. Create one!</p>
        )}
        {rooms.map((room) => (
          <button
            key={room._id}
            className={`${styles.roomItem} ${activeRoom?._id === room._id ? styles.active : ""}`}
            onClick={() => handleRoomClick(room)}
          >
            <div
              className={`avatar ${styles.roomAvatar}`}
              style={{ background: avatarColor(room.name), color: "#fff", fontSize: 13, width: 36, height: 36 }}
            >
              {room.name.slice(0, 2).toUpperCase()}
            </div>
            <div className={styles.roomInfo}>
              <div className={styles.roomName}>{room.name}</div>
              {room.lastMessage && (
                <div className={styles.lastMsg}>
                  {room.lastMessage.content?.slice(0, 32)}
                  {room.lastMessage.content?.length > 32 ? "…" : ""}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className={styles.footer}>
        <div
          className={`avatar`}
          style={{ background: avatarColor(user?.username), color: "#fff", fontSize: 13, width: 34, height: 34 }}
        >
          {getInitials(user?.username)}
        </div>
        <div className={styles.userInfo}>
          <span className={styles.username}>{user?.username}</span>
          <span className={styles.online}>● Online</span>
        </div>
        <button className={styles.logoutBtn} onClick={logout} title="Logout">↪</button>
      </div>

      {showCreate && <CreateRoomModal onClose={() => setShowCreate(false)} />}
    </aside>
  );
}
