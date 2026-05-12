const express = require("express");
const router = express.Router();
const { getRooms, createRoom, joinRoom, getPublicRooms } = require("../controllers/roomController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getRooms);
router.get("/public", protect, getPublicRooms);
router.post("/", protect, createRoom);
router.post("/:id/join", protect, joinRoom);

module.exports = router;
