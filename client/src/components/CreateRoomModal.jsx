import React, { useState } from "react";
import useChatStore from "../store/chatStore";
import { getSocket } from "../utils/socket";
import styles from "./CreateRoomModal.module.css";

export default function CreateRoomModal({ onClose }) {
  const { createRoom, setActiveRoom, fetchMessages } = useChatStore();
  const [form, setForm] = useState({ name: "", description: "", isPrivate: false });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    const room = await createRoom(form.name.trim(), form.description, form.isPrivate);
    if (room) {
      const socket = getSocket();
      if (socket) socket.emit("join_room", { roomId: room._id });
      setActiveRoom(room);
      fetchMessages(room._id);
      onClose();
    }
    setLoading(false);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Create a room</h2>
          <button className={styles.close} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Room name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. design-talk"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Description (optional)</label>
            <input
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What's this room about?"
            />
          </div>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={form.isPrivate}
              onChange={(e) => setForm({ ...form, isPrivate: e.target.checked })}
            />
            <span>Private room</span>
          </label>

          <div className={styles.actions}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading || !form.name.trim()}>
              {loading ? "Creating…" : "Create room"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
