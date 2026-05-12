const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Message = require("../models/Message");
const Room = require("../models/Room");

const onlineUsers = new Map(); // userId -> socketId

const initSocket = (io) => {
  // Auth middleware for sockets
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("Authentication error"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (!user) return next(new Error("User not found"));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", async (socket) => {
    const user = socket.user;
    console.log(`User connected: ${user.username} (${socket.id})`);

    // Mark user online
    onlineUsers.set(user._id.toString(), socket.id);
    await User.findByIdAndUpdate(user._id, { isOnline: true });
    io.emit("user_status", { userId: user._id, isOnline: true });

    // Join all user's rooms automatically
    const userRooms = await Room.find({ members: user._id });
    userRooms.forEach((room) => socket.join(room._id.toString()));

    // ── JOIN ROOM ──────────────────────────────────────────────
    socket.on("join_room", async ({ roomId }) => {
      socket.join(roomId);
      socket.to(roomId).emit("user_joined", {
        userId: user._id,
        username: user.username,
        roomId,
      });
    });

    // ── SEND MESSAGE ───────────────────────────────────────────
    socket.on("send_message", async ({ roomId, content, type = "text" }) => {
      try {
        if (!content || !content.trim()) return;

        const message = await Message.create({
          content: content.trim(),
          sender: user._id,
          room: roomId,
          type,
          readBy: [user._id],
        });

        await Room.findByIdAndUpdate(roomId, {
          lastMessage: message._id,
          lastActivity: new Date(),
        });

        const populated = await message.populate("sender", "username avatar");

        io.to(roomId).emit("receive_message", populated);
      } catch (err) {
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // ── TYPING INDICATORS ─────────────────────────────────────
    socket.on("typing", ({ roomId }) => {
      socket.to(roomId).emit("user_typing", {
        userId: user._id,
        username: user.username,
        roomId,
      });
    });

    socket.on("stop_typing", ({ roomId }) => {
      socket.to(roomId).emit("user_stop_typing", {
        userId: user._id,
        roomId,
      });
    });

    // ── READ RECEIPTS ─────────────────────────────────────────
    socket.on("mark_read", async ({ roomId }) => {
      try {
        await Message.updateMany(
          { room: roomId, readBy: { $ne: user._id } },
          { $addToSet: { readBy: user._id } }
        );
        socket.to(roomId).emit("messages_read", {
          userId: user._id,
          roomId,
        });
      } catch (err) {
        console.error("mark_read error:", err);
      }
    });

    // ── EMOJI REACTION ────────────────────────────────────────
    socket.on("react_message", async ({ messageId, emoji, roomId }) => {
      try {
        const message = await Message.findById(messageId);
        if (!message) return;

        const existing = message.reactions.find(
          (r) => r.user.toString() === user._id.toString() && r.emoji === emoji
        );
        if (existing) {
          message.reactions = message.reactions.filter(
            (r) => !(r.user.toString() === user._id.toString() && r.emoji === emoji)
          );
        } else {
          message.reactions.push({ emoji, user: user._id });
        }
        await message.save();

        io.to(roomId).emit("reaction_updated", {
          messageId,
          reactions: message.reactions,
        });
      } catch (err) {
        console.error("react_message error:", err);
      }
    });

    // ── DISCONNECT ────────────────────────────────────────────
    socket.on("disconnect", async () => {
      console.log(`User disconnected: ${user.username}`);
      onlineUsers.delete(user._id.toString());
      await User.findByIdAndUpdate(user._id, {
        isOnline: false,
        lastSeen: new Date(),
      });
      io.emit("user_status", {
        userId: user._id,
        isOnline: false,
        lastSeen: new Date(),
      });
    });
  });
};

module.exports = { initSocket };
