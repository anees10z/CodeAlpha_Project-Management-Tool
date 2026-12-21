
import "dotenv/config";
import http from "http";

import app from "./app.js";
import connectDB from "./config/db.js";
import { initializeSocket } from "./sockets/socketServer.js";

const PORT = process.env.PORT || 5000;

// Create the HTTP server.
const httpServer = http.createServer(app);

const startServer = async () => {
  try {
    // Connect to MongoDB before accepting connections.
    await connectDB();

    // Initialize Socket.IO after database connection.
    initializeSocket(httpServer);

    // Start HTTP + Socket.IO on the same server.
    httpServer.listen(PORT, () => {
      console.log(`WorkSphere server running on port ${PORT}`);
      console.log(`API URL: http://localhost:${PORT}`);
      console.log("Socket.IO server initialized.");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
