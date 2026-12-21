import express from "express";
import {
  createConversation,
  getMessages,
  sendMessage,
} from "../controllers/chatController.js";

const router = express.Router();

// Create conversation
router.post("/", createConversation);

router.get("/:conversationId/messages", getMessages)
router.post("/:conversationId/messages", sendMessage);

export default router;
