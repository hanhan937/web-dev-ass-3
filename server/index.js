const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const config = require("./config");
const userRoutes = require("./routes/userRoutes");
const sudokuRoutes = require("./routes/sudokuRoutes");
const highscoreRoutes = require("./routes/highscoreRoutes");

const app = express();

app.use(
  cors({
    origin: config.clientOrigin,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/user", userRoutes);
app.post("/api/logout", (_req, res) => {
  res.clearCookie(config.cookieName, {
    sameSite: config.cookieSameSite,
    secure: config.cookieSecure,
  });
  res.json({ ok: true });
});
app.use("/api/sudoku", sudokuRoutes);
app.use("/api/highscore", highscoreRoutes);

app.use((err, _req, res, _next) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const start = async () => {
  if (!config.mongoUri) {
    throw new Error("MONGODB_URI is required in server/.env");
  }

  await mongoose.connect(config.mongoUri);
  app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running on http://localhost:${config.port}`);
  });
};

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
