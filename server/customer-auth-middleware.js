import jwt from "jsonwebtoken";
import { storage } from "./storage.js";
import { CUSTOMER_JWT_SECRET } from "./auth-config.js";

// Middleware to authenticate customer using JWT
export const authenticateCustomer = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ error: "Access denied. No token provided." });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, CUSTOMER_JWT_SECRET);

    // Check if session exists and is valid
    const session = await storage.getSessionByToken(token);
    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ error: "Session expired or invalid" });
    }

    // Attach customer info to request
    req.customerId = decoded.customerId;
    req.customerEmail = decoded.email;

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(403).json({ error: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(403).json({ error: "Token expired" });
    }
    return res.status(500).json({ error: "Authentication failed" });
  }
};

// Optional authentication - doesn't fail if no token
export const optionalAuthenticateCustomer = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (token) {
      const decoded = jwt.verify(token, CUSTOMER_JWT_SECRET);
      const session = await storage.getSessionByToken(token);

      if (session && session.expiresAt >= new Date()) {
        req.customerId = decoded.customerId;
        req.customerEmail = decoded.email;
      }
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};
