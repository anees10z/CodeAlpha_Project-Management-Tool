
import bcrypt from "bcryptjs";
import User from "../models/User.js";

// Register a new user
export const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  // Check whether user already exists
  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  // Hash password before saving
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user in MongoDB
  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
  });

  return user;
};

// Login an existing user
export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  // Password is select:false in User model,
  // so explicitly select it for password comparison.
  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+password");

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error("This account is inactive");
    error.statusCode = 403;
    throw error;
  }

  // Compare entered password with stored hash
  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordCorrect) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  return user;
};
