const config = require("../config");

const getUsernameFromCookie = (req) => {
  const cookieValue = req.cookies?.[config.cookieName];
  if (!cookieValue || typeof cookieValue !== "string") {
    return null;
  }
  return cookieValue.trim();
};

const requireLogin = (req, res, next) => {
  const username = getUsernameFromCookie(req);

  if (!username) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  req.username = username;
  return next();
};

module.exports = {
  getUsernameFromCookie,
  requireLogin,
};
