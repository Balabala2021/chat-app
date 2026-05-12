const express = require("express");
const router = express.Router();
const { getMessages, addReaction } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

router.get("/:roomId", protect, getMessages);
router.post("/:id/react", protect, addReaction);

module.exports = router;
