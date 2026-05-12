const Room = require("../models/Room");
const Message = require("../models/Message");

const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ members: req.user._id })
      .populate("members", "username avatar isOnline")
      .populate("lastMessage")
      .sort({ lastActivity: -1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createRoom = async (req, res) => {
  try {
    const { name, description, isPrivate } = req.body;
    const room = await Room.create({
      name,
      description,
      isPrivate: isPrivate || false,
      members: [req.user._id],
      createdBy: req.user._id,
    });
    const populated = await room.populate("members", "username avatar isOnline");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const joinRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: "Room not found" });
    if (room.members.includes(req.user._id))
      return res.status(400).json({ message: "Already a member" });
    room.members.push(req.user._id);
    await room.save();
    const populated = await room.populate("members", "username avatar isOnline");
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPublicRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ isPrivate: false })
      .populate("members", "username avatar isOnline")
      .sort({ lastActivity: -1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getRooms, createRoom, joinRoom, getPublicRooms };
