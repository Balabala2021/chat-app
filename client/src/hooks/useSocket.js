import { useEffect } from "react";
import { getSocket } from "../utils/socket";
import useChatStore from "../store/chatStore";
import useAuthStore from "../store/authStore";

const useSocket = () => {
  const { addMessage, setTyping, setUserOnline, updateReactions } = useChatStore();
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on("receive_message", (message) => {
      addMessage(message);
    });

    socket.on("user_typing", ({ userId, username, roomId }) => {
      setTyping(roomId, userId, username, true);
    });

    socket.on("user_stop_typing", ({ userId, roomId }) => {
      setTyping(roomId, userId, null, false);
    });

    socket.on("user_status", ({ userId, isOnline, lastSeen }) => {
      setUserOnline(userId, isOnline, lastSeen);
    });

    socket.on("reaction_updated", ({ messageId, reactions, roomId }) => {
      const activeRoom = useChatStore.getState().activeRoom;
      if (activeRoom) updateReactions(messageId, reactions, activeRoom._id);
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_typing");
      socket.off("user_stop_typing");
      socket.off("user_status");
      socket.off("reaction_updated");
    };
  }, [token, addMessage, setTyping, setUserOnline, updateReactions]);
};

export default useSocket;
