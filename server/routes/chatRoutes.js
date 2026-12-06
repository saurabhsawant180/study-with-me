
import express from "express";
import ChatMessage from "../models/ChatMessage.js";
import Group from "../models/Group.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// Get messages for a study group
router.get("/:groupId", authMiddleware, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found"
      });
    }

    // auth.js sets req.userId, not req.user.id
    const userId = String(req.userId);

    const isMember = group.members.some(
      member => String(member) === userId
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "Join this group to access its chat"
      });
    }

    const messages = await ChatMessage.find({
      group: group._id
    })
      .populate("sender", "name")
      .sort({ createdAt: 1 });

    return res.json({
      success: true,
      messages
    });

  } catch (error) {
    console.error("Chat loading error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;
