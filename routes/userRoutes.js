const express = require("express");
const User = require("../model/User");
const router = express.Router();
const jwt = require("jsonwebtoken");

// POST /api/users/register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 1) Validate input
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "username, email, and password are required",
      });
    }

    // 2) Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "A user with that email already exists",
      });
    }

    // 3) Create new user
    const newUser = await User.create({
      username,
      email,
      password,
    });

    // 4) Respond without password
    return res.status(201).json({
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      createdAt: newUser.createdAt,
    });
  } catch (error) {
  console.error(error);
  return res.status(500).json({ message: "Server error" });
}
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1) Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Incorrect email or password." });
    }

    // 2) Find user by email
    const user = await User.findOne({ email });

    // Generic error message (same for email not found OR bad password)
    if (!user) {
      return res.status(400).json({ message: "Incorrect email or password." });
    }

    // 3) Compare passwords (instance method OR bcrypt.compare)
    const passwordMatches = await user.isCorrectPassword(password);
    if (!passwordMatches) {
      return res.status(400).json({ message: "Incorrect email or password." });
    }

    // 4) Create JWT (non-sensitive payload)
    const payload = { _id: user._id, username: user.username };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    // 5) Respond with token + user data (no password)
    return res.json({
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
