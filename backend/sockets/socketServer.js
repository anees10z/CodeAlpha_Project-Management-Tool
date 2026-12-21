
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../models/User.js";
import ProjectMember from "../models/ProjectMember.js";

let io;

const getCookieValue = (cookieHeader, cookieName) => {
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";");

  for (const cookie of cookies) {
    const [name, ...valueParts] = cookie.trim().split("=");

    if (name === cookieName) {
      return decodeURIComponent(valueParts.join("="));
    }
  }

  return null;
};

export const initializeSocket = (httpServer) => {
  if (io) return io;

  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  // Authenticate every socket connection using the HttpOnly JWT cookie.
  io.use(async (socket, next) => {
    try {
      const cookieName =
        process.env.COOKIE_NAME || "worksphere_token";

      const token = getCookieValue(
        socket.handshake.headers.cookie,
        cookieName
      );

      if (!token) {
        return next(new Error("Authentication required"));
      }

      if (!process.env.JWT_SECRET) {
        return next(new Error("Server authentication is not configured"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      if (!mongoose.isValidObjectId(decoded.id)) {
        return next(new Error("Invalid authentication token"));
      }

      const user = await User.findById(decoded.id).select(
        "_id name isActive"
      );

      if (!user || !user.isActive) {
        return next(new Error("Invalid or inactive account"));
      }

      socket.data.user = {
        id: user._id.toString(),
        name: user.name,
      };

      next();
    } catch (error) {
      next(new Error("Invalid or expired authentication token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.user.id;

    // Every authenticated user gets a private room.
    socket.join(`user:${userId}`);

    console.log(
      `Socket connected: ${socket.id} (User: ${userId})`
    );

    // Join a project room only after checking membership.
    socket.on("project:join", async (payload, callback) => {
      try {
        const projectId =
          typeof payload === "string"
            ? payload
            : payload?.projectId;

        if (!mongoose.isValidObjectId(projectId)) {
          return callback?.({
            success: false,
            message: "Invalid project ID",
          });
        }

        const membership = await ProjectMember.exists({
          project: projectId,
          user: userId,
        });

        if (!membership) {
          return callback?.({
            success: false,
            message: "You are not a member of this project",
          });
        }

        await socket.join(`project:${projectId}`);

        callback?.({
          success: true,
          message: "Joined project room",
        });
      } catch (error) {
        console.error("Project room join error:", error.message);

        callback?.({
          success: false,
          message: "Unable to join project room",
        });
      }
    });

    // Leave a project room.
    socket.on("project:leave", async (payload, callback) => {
      try {
        const projectId =
          typeof payload === "string"
            ? payload
            : payload?.projectId;

        if (!mongoose.isValidObjectId(projectId)) {
          return callback?.({
            success: false,
            message: "Invalid project ID",
          });
        }

        await socket.leave(`project:${projectId}`);

        callback?.({
          success: true,
          message: "Left project room",
        });
      } catch (error) {
        console.error("Project room leave error:", error.message);

        callback?.({
          success: false,
          message: "Unable to leave project room",
        });
      }
    });

    socket.on("disconnect", (reason) => {
      console.log(
        `Socket disconnected: ${socket.id} (${reason})`
      );
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};
