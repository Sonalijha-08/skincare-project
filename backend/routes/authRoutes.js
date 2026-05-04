import express from "express";
import User from "../models/user.js";
import LoginLog from "../models/loginLog.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "aalvora-secret-key-2024";

// Simple password hashing using crypto
const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

const verifyPassword = (password, hashedPassword) => {
  return hashPassword(password) === hashedPassword;
};

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Register new user
router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email: rawEmail, password } = req.body;
    const email = rawEmail.toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    // Hash password
    const hashedPassword = hashPassword(password);

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
    });

    // Generate token
    const token = generateToken(user);

    res.status(201).json({ 
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login user (regular)
router.post("/login", async (req, res) => {
  try {
    const { email: rawEmail, password } = req.body;
    const email = rawEmail.toLowerCase();

    const user = await User.findOne({ email });
    if (!user) {
      // Log failed attempt
      await LoginLog.create({
        user: { email },
        status: 'failed',
        ip: req.ip,
        userAgent: req.headers['user-agent']
      });
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = verifyPassword(password, user.password);
    if (!isMatch) {
      // Log failed attempt
      await LoginLog.create({
        user: { email, id: user._id, firstName: user.firstName, lastName: user.lastName },
        status: 'failed',
        ip: req.ip,
        userAgent: req.headers['user-agent']
      });
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Block admin accounts from using the user login portal
    if (user.role === 'admin') {
      return res.status(403).json({
        message: "Admin accounts must use the Admin Login portal. Please go to /admin/login"
      });
    }

    const token = generateToken(user);

    // Log successful login
    await LoginLog.create({
      user: { email, id: user._id, firstName: user.firstName, lastName: user.lastName },
      status: 'success',
      ip: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({ 
      message: "Login successful",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin-only login
router.post("/admin-login", async (req, res) => {
  try {
    console.log(`[DEBUG] req.body:`, req.body);
    const { email: rawEmail, password } = req.body;
    if (!rawEmail) {
      console.log(`[DEBUG] Email is MISSING in req.body`);
      return res.status(400).json({ message: "Email is required" });
    }
    const email = rawEmail.toLowerCase();
    console.log(`[DEBUG] Admin login attempt for: ${email}`);
    
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`[DEBUG] User NOT found for: ${email}`);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = verifyPassword(password, user.password);
    if (!isMatch) {
      console.log(`[DEBUG] Password mismatch for: ${email}`);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    console.log(`[DEBUG] User found. Role: |${user.role}|`);
    if (user.role !== 'admin') {
      console.log(`[DEBUG] Role check failed for: ${email}. Reg Role: ${user.role}`);
      return res.status(403).json({ message: "Admin access required" });
    }

    const token = generateToken(user);

    // Log successful admin login
    await LoginLog.create({
      user: { email, id: user._id, firstName: user.firstName, lastName: user.lastName },
      status: 'success',
      ip: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({ 
      message: "Admin login successful",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify token (for checking if user is logged in)
router.get("/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user: { ...user.toObject(), role: user.role } });
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
});

export default router;
