import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import ErrorHandler from "../utils/errorHandler.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import { sendEmail } from "../utils/email.js";

import {
  findUserByEmail,
  createUser,
  updateUserResume,
  findUserById,
  updateUserPassword,
} from "../models/userModel.js";

export const registerUser = async (req, res, next) => {
  // Extract user details from request body
  const { name, email, password, role } = req.body;

  // Validate input
  if (!name || !email || !password) {
    return next(
      new ErrorHandler("name, email, and password are required", 400),
    );
  }

  if (!req.file) {
    return next(new ErrorHandler("Profile image required", 400));
  }

  // Check if user with the same email or username already exists
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return next(new ErrorHandler("User with this email already exists", 400));
  }

  // image upload to coloudianry
  const result = await uploadToCloudinary(req.file.buffer);
  const imageUrl = result.secure_url;

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create a new user
  const newUser = await createUser({
    name,
    email,
    password: hashedPassword,
    role,
    image: imageUrl,
  });

  // Generate JWT token
  const token = jwt.sign({ id: newUser.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  // send response with token in cookie
  res
    .status(201)
    .cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })
    .json({
      success: true,
      message: "User registered successfully",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        image: newUser.image,
      },
    });
};

export const loginUser = async (req, res, next) => {
  // Extract login details from request body
  const { email, password, role } = req.body;

  // Validate input
  if (!email || !password) {
    return next(new ErrorHandler("Email and password are required", 400));
  }

  // Check if user with the provided email exists
  const user = await findUserByEmail(email);
  if (!user) {
    return next(new ErrorHandler("Invalid email or password", 400));
  }

  // Role validation
  if (user.role !== role) {
    return next(
      new ErrorHandler("Please login using the correct account type", 400),
    );
  }

  // Compare provided password with the hashed password in the database
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return next(new ErrorHandler("Invalid email or password", 400));
  }

  // Generate JWT token
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  // send response with token in cookie
  res
    .status(200)
    .cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })
    .json({
      success: true,
      message: "User logged in successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
};

export const logoutUser = async (req, res, next) => {
  res
    .clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    })
    .json({
      success: true,
      message: "User logged out successfully",
    });
};

export const isAuthenticated = async (req, res, next) => {
  res.status(200).json({
    success: true,
    message: "You are allredy logged in",
    user: req.user,
  });
};

export const uploadUserResume = async (req, res, next) => {
  const userId = req.user.id;

  if (!req.file) {
    return next(new ErrorHandler("Please upload your resume", 400));
  }

  // Upload resume to Cloudinary
  const result = await uploadToCloudinary(req.file.buffer);
  const resumeUrl = result.secure_url;

  // Update PostgreSQL user
  const updatedUser = await updateUserResume(userId, resumeUrl);

  res.status(200).json({
    success: true,
    message: "Resume uploaded successfully",
    resume: updatedUser.resume,
  });
};


export const forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return next(new ErrorHandler("Email is required", 400));
  }

  const user = await findUserByEmail(email);

  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  const resetToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: "15m",
  });

  const resetPasswordUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  
  const html = `
  <h1>Reset Password</h1>
  <p>Click <a href="${resetPasswordUrl}">here</a> to reset your password</p>
  `;

  await sendEmail(email, "Reset Password", html);

  res.status(200).json({
    success: true,
    message: "Reset password email sent successfully",
    resetToken,
  });
};

export const resetPassword = async (req, res, next) => {
  const { token } = req.params;
  const { password, confirmPassword } = req.body;

  if (!password || !confirmPassword) {
    return next(new ErrorHandler("Password and confirm password are required", 400));
  }

  if (password !== confirmPassword) {
    return next(new ErrorHandler("Password and confirm password do not match", 400));
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await findUserById(decoded.id);
  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const updatedUser = await updateUserPassword(user.id, hashedPassword);

  res.status(200).json({
    success: true,
    message: "Password reset successfully",
    user: {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
    },
  });
};
