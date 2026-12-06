
import express from "express";
import Group from "../models/Group.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// Create a study group
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, subject, description } = req.body;

    if (!name || !subject) {
      return res.status(400).json({
        success: false,
        message: "Group name and subject are required"
      });
    }

    const group = await Group.create({
      name,
      subject,
      description: description || "",
      createdBy: req.userId,
      members: [req.userId]
    });

    res.status(201).json({
      success: true,
      group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all study groups
router.get("/", authMiddleware, async (req, res) => {
  try {
    const groups = await Group.find()
      .populate("createdBy", "name")
      .populate("members", "name")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      groups
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Join a study group
router.post("/:id/join", authMiddleware, async (req, res) => {
  try {
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { members: req.userId } },
      { new: true }
    ).populate("members", "name");

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Study group not found"
      });
    }

    res.json({
      success: true,
      group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Leave a study group
router.post("/:id/leave", authMiddleware, async (req, res) => {
  try {
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      { $pull: { members: req.userId } },
      { new: true }
    ).populate("members", "name");

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Study group not found"
      });
    }

    res.json({
      success: true,
      group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;
