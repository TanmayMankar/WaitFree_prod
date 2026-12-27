import UserModel from '../models/user.models.js';
import jwt from 'jsonwebtoken';

const generateTokens = (userId) => {

    const accessToken = jwt.sign(
        { userId },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        { userId },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
};

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,                 // true on Render (HTTPS), false on localhost
  sameSite: isProduction ? "none" : "lax", // "none" for Vercel <-> Render
};

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !password || !email) {
            return res.status(400).json({ message: "Name and password are required" });
        }

        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const user = await UserModel.create({ name, email, password });

        const { accessToken, refreshToken } = generateTokens(user._id);
        user.refreshToken = refreshToken;
        await user.save();

        res.cookie("token", accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
        res.cookie("refreshToken", refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

        res.status(201).json({ message: "User created successfully"});
    } catch (err) {
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map((e) => ({
              field: e.path,
              message: e.message,
            }));
        
            return res.status(400).json({
              success: false,
              errors,
            });
          }
        
          // Handle duplicate email error (MongoDB code 11000)
          if (err.code === 11000) {
            return res.status(409).json({
              success: false,
              errors: [{ field: 'email', message: 'Email is already registered' }],
            });
          }

          res.status(500).json({ success: false, message: 'Server error' });
    }
};

const loginUser = async (req, res) => {

    try {
        const { name, email, password } = req.body;
        if (!name || !password || !email) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "user not found" });
        }

        if (name !== user.name) {
            return res.status(400).json({ message: "invalid name" });
        }

        if (password !== user.password) {
            return res.status(400).json({ message: "invalid password" });
        }

        const { accessToken, refreshToken } = generateTokens(user._id);

        user.refreshToken = refreshToken;
        await user.save();

        res.cookie("token", accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
        res.cookie("refreshToken", refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

        res.status(200).json({ message: "logged in successfully"});
    } catch (err) {
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map((e) => ({
              field: e.path,
              message: e.message,
            }));
        
            return res.status(400).json({
              success: false,
              errors,
            });
          }
          res.status(500).json({ success: false, message: 'Server error' });
    }
};

const logout = (req, res) => {
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    };

    res.clearCookie("token", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);
    
    return res.status(200).json({ message: "Logged out successfully" });
};

const getMe = async (req, res) => {
    res.status(200).json(req.user.userId);
};

export default {
    registerUser,
    loginUser,
    logout,
    getMe
};