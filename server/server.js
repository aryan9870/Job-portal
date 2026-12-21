import { createServer } from "http";
import express from "express";
import cors from "cors";
import ErrorHandler from "./utils/errorHandler.js";
import userRouter from "./routes/userRoute.js";
import cookieParser from "cookie-parser";
import jobRouter from "./routes/jobRoute.js";
import applicationRouter from "./routes/applicationRoutes.js";
import { connectDB } from "./config/db.js";

import chatRouter from "./routes/chatRoutes.js";

import { initializeSocket } from "./config/socket.js";

connectDB();
const app = express();

const httpServer = createServer(app);

initializeSocket(httpServer);

// Middleware

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Test Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

app.use("/api/users", userRouter);
app.use("/api/jobs", jobRouter);
app.use("/api/applications", applicationRouter);
app.use("/api/chats", chatRouter);

// Route not found
app.use((req, res, next) => {
  return next(new ErrorHandler(`Route ${req.originalUrl} not found`, 404));
});

// Error handler middleware
app.use((err, req, res, next) => {
  console.log(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message,
  });
});


// Server Listen
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});