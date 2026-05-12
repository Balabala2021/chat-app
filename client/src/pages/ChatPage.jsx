import React, { useEffect } from "react";
import useChatStore from "../store/chatStore";
import useSocket from "../hooks/useSocket";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import WelcomeScreen from "../components/WelcomeScreen";
import styles from "./ChatPage.module.css";

export default function ChatPage() {
  const { fetchRooms, activeRoom } = useChatStore();
  useSocket();

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        {activeRoom ? <ChatWindow /> : <WelcomeScreen />}
      </main>
    </div>
  );
}
