import { create } from "zustand";
import api from "../utils/api";
import { initSocket, disconnectSocket } from "../utils/socket";

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem("token") || null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      initSocket(data.token);
      set({ user: data, token: data.token, isLoading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || "Login failed", isLoading: false });
      return false;
    }
  },

  register: async (username, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/auth/register", { username, email, password });
      localStorage.setItem("token", data.token);
      initSocket(data.token);
      set({ user: data, token: data.token, isLoading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || "Register failed", isLoading: false });
      return false;
    }
  },

  loadUser: async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const { data } = await api.get("/auth/me");
      initSocket(token);
      set({ user: data, token });
    } catch {
      localStorage.removeItem("token");
      set({ user: null, token: null });
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    disconnectSocket();
    set({ user: null, token: null });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
