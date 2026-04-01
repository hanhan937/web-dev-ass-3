const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const config = require("../config");
const { getUsernameFromCookie } = require("../middleware/auth");

const router = express.Router();

const usernamePattern = /^[a-zA-Z0-9_]{3,30}$/;

const normalizeUsername = (value) => String(value || "").trim();
const normalizePassword = (value) => String(value || "");

const setUserCookie = (res, username) => {
  res.cookie(config.cookieName, username, {
    httpOnly: true,
    sameSite: config.cookieSameSite,
    secure: config.cookieSecure,
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
};

router.get("/isLoggedIn", async (req, res) => {
  const username = getUsernameFromCookie(req);

  if (!username) {
    return res.status(401).json({ error: "Not logged in" });
  }

  const existingUser = await User.findOne({ username }).lean();
  if (!existingUser) {
    return res.status(401).json({ error: "Invalid session" });
  }

  return res.json({ username });
});

router.post("/register", async (req, res) => {
  const username = normalizeUsername(req.body?.username);
  const password = normalizePassword(req.body?.password);

  if (!usernamePattern.test(username)) {
    return res.status(400).json({
      error: "Username must be 3-30 characters and use letters, numbers, or underscore.",
    });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must have at least 6 characters." });
  }

  const exists = await User.findOne({ username }).lean();
  if (exists) {
    return res.status(409).json({ error: "Username already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ username, passwordHash });
  setUserCookie(res, username);

  return res.status(201).json({ username });
});

router.post("/login", async (req, res) => {
  const username = normalizeUsername(req.body?.username);
  const password = normalizePassword(req.body?.password);

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const user = await User.findOne({ username });
  if (!user) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  setUserCookie(res, user.username);
  return res.json({ username: user.username });
});

router.post("/logout", (req, res) => {
  res.clearCookie(config.cookieName, {
    sameSite: config.cookieSameSite,
    secure: config.cookieSecure,
  });
  return res.json({ ok: true });
});

module.exports = router;
