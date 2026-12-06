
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

// REAL-TIME GROUP CHAT
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinGroup", async ({ groupId, userId }) => {
    try {
      const group = await Group.findById(groupId);

      if (!group) {
        socket.emit("chatError", "Group not found.");
        return;
      }

      const isMember = group.members.some(
        member => String(member) === String(userId)
      );

      if (!isMember) {
        socket.emit("chatError", "You are not a member of this group.");
        return;
      }

      // Leave previous group room
      if (socket.currentGroup) {
        socket.leave(socket.currentGroup);
      }

      // Join selected group room
      socket.join(String(groupId));
	  socket.emit("groupJoined");
      socket.currentGroup = String(groupId);
      socket.userId = String(userId);

      console.log(`User ${userId} joined group ${groupId}`);

      socket.emit("groupJoined", { groupId });

    } catch (error) {
      console.error("Join group error:", error);
      socket.emit("chatError", "Unable to join group chat.");
    }
  });

  socket.on("sendMessage", async ({ groupId, userId, message }) => {
    try {
      groupId = String(groupId);
      userId = String(userId);

      if (
        socket.currentGroup !== groupId ||
        socket.userId !== userId ||
        !message?.trim()
      ) {
        socket.emit("chatError", "Please join the group before sending.");
        return;
      }

      const group = await Group.findById(groupId);

      if (!group || !group.members.some(
        member => String(member) === userId
      )) {
        socket.emit("chatError", "You are not a member of this group.");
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

      // Broadcast to every connected member in this group
      io.to(groupId).emit("newMessage", populatedMessage);

      console.log(`Message broadcast to group ${groupId}`);

    } catch (error) {
      console.error("Send message error:", error);
      socket.emit("chatError", "Message could not be sent.");
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// START SERVER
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
