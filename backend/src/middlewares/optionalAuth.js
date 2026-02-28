const jwt = require("jsonwebtoken");

/**
 * Optional auth middleware: attaches user to req if token present, but doesn't block.
 */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { id: decoded.id, email: decoded.email, username: decoded.username };
    }
  } catch {
    // Token invalid or expired – proceed as unauthenticated
    req.user = null;
  }
  next();
};

module.exports = optionalAuth;
