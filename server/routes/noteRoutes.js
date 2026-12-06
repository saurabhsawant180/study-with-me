
import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import Note from "../models/Note.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

// Upload a note (login required)
router.post(
  "/upload",
  authMiddleware,
  upload.single("file"),
  async (req, res) => {
    try {
      const { title, subject } = req.body;

      if (!title?.trim() || !subject?.trim() || !req.file) {
        return res.status(400).json({
          success: false,
          message: "Title, subject and file are required"
        });
      }

      const note = await Note.create({
        title: title.trim(),
        subject: subject.trim(),
        author: req.userId,
        fileName: req.file.originalname,
        fileData: req.file.buffer,
        fileType: req.file.mimetype,
        fileSize: req.file.size
      });

      res.status(201).json({
        success: true,
        message: "Note uploaded successfully",
        note: {
          id: note._id,
          title: note.title,
          subject: note.subject,
          fileName: note.fileName,
          fileSize: note.fileSize,
          createdAt: note.createdAt
        }
      });
    } catch (error) {
      console.error("Note upload error:", error);
      res.status(500).json({
        success: false,
        message: "Could not upload note"
      });
    }
  }
);

// Get all notes (login required)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const notes = await Note.find()
      .select("-fileData")
      .populate("author", "name")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      notes
    });
  } catch (error) {
    console.error("Get notes error:", error);
    res.status(500).json({
      success: false,
      message: "Could not retrieve notes"
    });
  }
});

// Download a note (login required)
router.get("/:id/download", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID"
      });
    }

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found"
      });
    }

    res.setHeader("Content-Type", note.fileType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename*=UTF-8''${encodeURIComponent(note.fileName)}`
    );

    res.send(note.fileData);
  } catch (error) {
    console.error("Download error:", error);
    res.status(500).json({
      success: false,
      message: "Could not download note"
    });
  }
});

export default router;
