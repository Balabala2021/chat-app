import { create } from "zustand";
import api from "../utils/api";

const useChatStore = create((set, get) => ({
  rooms: [],
  activeRoom: null,
  messages: {},
  typingUsers: {},
  onlineUsers: {},

  fetchRooms: async () => {
    try {
      const { data } = await api.get("/rooms");
      set({ rooms: data });
    } catch (err) {
      console.error("fetchRooms error:", err);
    }
  },

  setActiveRoom: (room) => set({ activeRoom: room }),

  fetchMessages: async (roomId) => {
    try {
      const { data } = await api.get(`/messages/${roomId}`);
      set((state) => ({
        messages: { ...state.messages, [roomId]: data },
      }));
    } catch (err) {
      console.error("fetchMessages error:", err);
    }
  },

  addMessage: (message) => {
    const roomId = message.room;
    set((state) => ({
      messages: {
        ...state.messages,
        [roomId]: [...(state.messages[roomId] || []), message],
      },
      rooms: state.rooms.map((r) =>
        r._id === roomId ? { ...r, lastMessage: message, lastActivity: message.createdAt } : r
      ),
    }));
  },

  updateReactions: (messageId, reactions, roomId) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [roomId]: (state.messages[roomId] || []).map((m) =>
          m._id === messageId ? { ...m, reactions } : m
        ),
      },
    }));
  },

  createRoom: async (name, description, isPrivate) => {
    try {
      const { data } = await api.post("/rooms", { name, description, isPrivate });
      set((state) => ({ rooms: [data, ...state.rooms] }));
      return data;
    } catch (err) {
      console.error("createRoom error:", err);
    }
  },

  joinRoom: async (roomId) => {
    try {
      const { data } = await api.post(`/rooms/${roomId}/join`);
      set((state) => ({ rooms: [data, ...state.rooms] }));
      return data;
    } catch (err) {
      console.error("joinRoom error:", err);
    }
  },

  setTyping: (roomId, userId, username, isTyping) => {
    set((state) => {
      const roomTyping = { ...(state.typingUsers[roomId] || {}) };
      if (isTyping) roomTyping[userId] = username;
      else delete roomTyping[userId];
      return { typingUsers: { ...state.typingUsers, [roomId]: roomTyping } };
    });
  },

  setUserOnline: (userId, isOnline, lastSeen) => {
    set((state) => ({
      onlineUsers: { ...state.onlineUsers, [userId]: { isOnline, lastSeen } },
    }));
  },
}));

export default useChatStore;
