const jwt = require("jsonwebtoken");

const secret = process.env.JWT_SECRET;
const expiration = "2h";

// Express middleware: (req, res, next)
function authMiddleware(req, res, next) {
  // Allows token to be sent via req.body, req.query, or headers
  let token =
    req.body?.token ||
    req.query?.token ||
    req.headers.authorization;

  // If token was sent in Authorization header: "Bearer <token>"
  if (req.headers.authorization) {
    token = token.split(" ").pop().trim();
  }

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  // Verify token and attach user data
  try {
    const decoded = jwt.verify(token, secret, { maxAge: expiration });

    // lab login token payload is { _id, username }
    // lesson template expects { data: ... }
    // So support BOTH formats safely:
    
    req.user = decoded.data || decoded;

    return next();
  } catch (error) {
    console.log("Invalid token");
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = authMiddleware;
