
import { db } from "../config/db.js";
import { io } from "../config/socket.js";

// Create Conversation
export const createConversation = async (req, res, next) => {
    try {
        const { jobId, recruiterId, applicantId } = req.body;

        // Validate fields
        if (!jobId || !recruiterId || !applicantId) {
            return res.status(400).json({
                success: false,
                message: "Please provide all fields",
            });
        }

        // Check existing conversation
        const existingConversation = await db.query(
            `SELECT * FROM conversations
             WHERE job_id = $1
             AND recruiter_id = $2
             AND applicant_id = $3`,
            [jobId, recruiterId, applicantId]
        );

        if (existingConversation.rows.length > 0) {
            return res.status(200).json({
                success: true,
                message: "Conversation already exists",
                conversation: existingConversation.rows[0],
            });
        }

        // Create new conversation
        const result = await db.query(
            `INSERT INTO conversations
             (job_id, recruiter_id, applicant_id)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [jobId, recruiterId, applicantId]
        );

        res.status(201).json({
            success: true,
            message: "Conversation created successfully",
            conversation: result.rows[0],
        });

    } catch (error) {
        next(error);
    }
};


// Get Messages
export const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: "Conversation ID is required",
      });
    }

    const result = await db.query(
      `SELECT * FROM messages
       WHERE conversation_id = $1
       ORDER BY created_at ASC`,
      [conversationId]
    );

    res.status(200).json({
      success: true,
      messages: result.rows,
    });

  } catch (error) {
    next(error);
  }
};


// Send Message
export const sendMessage = async (req, res, next) => {
    try {
        const { conversationId } = req.params;
        const { senderId, message } = req.body;

        // Validate fields
        if (!senderId || !message) {
            return res.status(400).json({
                success: false,
                message: "Please provide senderId and message",
            });
        }

        // Insert message
        const result = await db.query(
            `INSERT INTO messages 
            (conversation_id, sender_id, message)
            VALUES ($1, $2, $3)
            RETURNING *`,
            [conversationId, senderId, message]
        );

        io.to(`conversation_${conversationId}`).emit(
            "receiveMessage",
            result.rows[0]
        );

        res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: result.rows[0],
        });

    } catch (error) {
        next(error);
    }
};