import express from "express";
import { registerUser, loginUser, logoutUser, isAuthenticated, uploadUserResume, forgotPassword, resetPassword } from "../controllers/userController.js";
import { isApplicant, isLoggedIn } from "../middleware/authMiddleware.js";
import upload from "../middleware/multer.js";
const router = express.Router();

// Register
router.post("/register", upload.single("image"), registerUser);

// Login 
router.post("/login", loginUser); 

// Logout
router.get("/logout",isLoggedIn, logoutUser);

router.get("/is-auth", isLoggedIn, isAuthenticated);

router.post("/resume", isLoggedIn, isApplicant, upload.single("resume"), uploadUserResume);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.post("/reset-password/:token", resetPassword);

export default router;
