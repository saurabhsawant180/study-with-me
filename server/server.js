
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import groupRoutes from "./routes/groupRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import Group from "./models/Group.js";
import ChatMessage from "./models/ChatMessage.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Study With Me API is working!"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/chat", chatRoutes);

// Real-time group chat
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinGroup", async ({ groupId, userId }) => {
    try {
      const group = await Group.findById(groupId);

      if (!group || !group.members.some(
        member => member.toString() === userId
      )) {
        socket.emit("chatError", "You are not a member of this group.");
        return;
      }

      socket.join(groupId);
      socket.currentGroup = groupId;
      socket.userId = userId;
    } catch (error) {
      socket.emit("chatError", "Unable to join group chat.");
    }
  });

  socket.on("sendMessage", async ({ groupId, userId, message }) => {
    try {
      if (
        socket.currentGroup !== groupId ||
        socket.userId !== userId ||
        !message?.trim()
      ) {
        return;
      }

      const group = await Group.findById(groupId);

      if (!group || !group.members.some(
        member => member.toString() === userId
      )) {
        return;
      }

      const savedMessage = await ChatMessage.create({
        group: groupId,
        sender: userId,
        message: message.trim()
      });

      const populatedMessage = await savedMessage.populate(
        "sender",
        "name"
      );

      io.to(groupId).emit("newMessage", populatedMessage);
    } catch (error) {
      socket.emit("chatError", "Message could not be sent.");
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
