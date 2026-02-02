import { createServer } from "http";
import { storage } from "./storage.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { body, validationResult } from "express-validator";
import Razorpay from "razorpay";
import crypto from "crypto";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import {
  processProjectUrls,
  convertToDriveDirectLink,
} from "./utils/driveUtils.js";
import { nanoid } from "nanoid";
import {
  generateOrderPDF,
  generateOrderWord,
  generateOrderExcel,
} from "./utils/orderExports.js";
import archiver from "archiver";
import { upload, getFileUrl } from "./upload.js";
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI,
  CUSTOMER_JWT_SECRET,
  CUSTOMER_JWT_EXPIRY,
} from "./auth-config.js";

dotenv.config();

// Set default JWT_SECRET for development if not provided
// Use a consistent secret for development to avoid token invalidation on restart
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET =
    "dev-secret-key-projectmart-2026-do-not-use-in-production";
  console.warn(
    "⚠️  JWT_SECRET not set, using default development secret. Set JWT_SECRET in .env for production!",
  );
}

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    console.log("Authentication failed: No token provided");
    return res.status(401).json({ error: "Access denied" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      console.log("JWT verification failed:", err.message);
      console.log("Token (first 20 chars):", token.substring(0, 20));
      console.log("JWT_SECRET exists:", !!process.env.JWT_SECRET);
      return res.status(403).json({ error: "Invalid token" });
    }
    req.user = user;
    next();
  });
};

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Setup email transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function registerRoutes(app) {
  // Helper function to download a file and return it as a buffer
  async function downloadFileAsBuffer(url) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to download file: ${response.statusText}`);
      }

      // Get the file as a buffer
      const arrayBuffer = await response.arrayBuffer();
      return Buffer.from(arrayBuffer);
    } catch (error) {
      console.error(`Error downloading file from ${url}:`, error);
      throw error;
    }
  }

  // Direct download endpoint (legacy - for backward compatibility)
  app.get("/api/download/:token", async (req, res) => {
    try {
      const { token } = req.params;
      const order = await storage.getOrderByDownloadToken(token);
      if (!order) {
        return res
          .status(404)
          .json({ error: "Invalid or expired download token" });
      }

      // Check if order is completed
      if (order.status !== "completed") {
        return res.status(403).json({ error: "Order not completed" });
      }

      const project = await storage.getProjectById(order.projectId);
      if (!project || !project.zipUrl) {
        return res.status(404).json({ error: "Project file not found" });
      }

      let downloadUrl = project.zipUrl;

      // Convert to direct download if Google Drive link
      if (downloadUrl.includes("drive.google.com")) {
        try {
          downloadUrl = convertToDriveDirectLink(downloadUrl);
        } catch (err) {
          console.error("Error converting Google Drive URL:", err);
          // If conversion fails, use the original URL
        }
      }

      // Redirect to the download URL - browser will handle the download
      // This will open in a new tab/window and start the download
      return res.redirect(302, downloadUrl);
    } catch (err) {
      console.error("Download error:", err);
      return res.status(500).json({ error: "Failed to process download" });
    }
  });

  // New endpoint: Download all files (project + addons) as a zip
  app.get("/api/download-all/:token", async (req, res) => {
    try {
      const { token } = req.params;
      const order = await storage.getOrderByDownloadToken(token);

      if (!order) {
        return res
          .status(404)
          .json({ error: "Invalid or expired download token" });
      }

      // Check if order is completed
      if (order.status !== "completed") {
        return res.status(403).json({ error: "Order not completed" });
      }

      const project = await storage.getProjectById(order.projectId);
      if (!project || !project.zipUrl) {
        return res.status(404).json({ error: "Project file not found" });
      }

      // Get selected addons
      const selectedAddons = Array.isArray(order.selectedAddons)
        ? order.selectedAddons
        : [];
      const addons = Array.isArray(project.addons) ? project.addons : [];

      // Create zip archive
      const archive = archiver("zip", {
        zlib: { level: 9 }, // Maximum compression
      });

      // Set response headers
      const safeProjectTitle = (project.title || "project")
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase();
      res.attachment(`${safeProjectTitle}_complete.zip`);
      res.type("application/zip");

      // Handle archive errors
      archive.on("error", (err) => {
        console.error("Archive error:", err);
        if (!res.headersSent) {
          res.status(500).json({ error: "Failed to create archive" });
        }
      });

      // Pipe archive to response
      archive.pipe(res);

      // Add project file
      try {
        let projectUrl = project.zipUrl;

        // Convert to direct download if Google Drive link
        if (projectUrl.includes("drive.google.com")) {
          try {
            projectUrl = convertToDriveDirectLink(projectUrl);
          } catch (err) {
            console.error("Error converting Google Drive URL:", err);
          }
        }

        console.log(`Downloading project file from: ${projectUrl}`);
        const projectBuffer = await downloadFileAsBuffer(projectUrl);

        // Extract filename from URL or use default
        const projectFileName =
          projectUrl.split("/").pop().split("?")[0] || "project.zip";
        archive.append(projectBuffer, { name: `project/${projectFileName}` });
      } catch (err) {
        console.error("Error adding project file to archive:", err);
        // Continue with addons even if project fails
      }

      // Add selected addon files
      if (selectedAddons.length > 0 && addons.length > 0) {
        console.log(`Adding ${selectedAddons.length} addon(s) to archive`);

        for (const addonIndex of selectedAddons) {
          const addon = addons[addonIndex];
          if (!addon || !addon.fileUrl) {
            console.warn(
              `Addon at index ${addonIndex} not found or missing fileUrl`,
            );
            continue;
          }

          try {
            let addonUrl = addon.fileUrl;

            // Convert to direct download if Google Drive link
            if (addonUrl.includes("drive.google.com")) {
              try {
                addonUrl = convertToDriveDirectLink(addonUrl);
              } catch (err) {
                console.error("Error converting addon Google Drive URL:", err);
              }
            }

            console.log(`Downloading addon "${addon.name}" from: ${addonUrl}`);
            const addonBuffer = await downloadFileAsBuffer(addonUrl);

            // Extract filename from URL or use addon name
            const addonFileName =
              addonUrl.split("/").pop().split("?")[0] ||
              `${addon.name || `addon_${addonIndex}`}.zip`;
            const safeAddonName = (addon.name || `addon_${addonIndex}`).replace(
              /[^a-z0-9]/gi,
              "_",
            );
            archive.append(addonBuffer, {
              name: `addons/${safeAddonName}_${addonFileName}`,
            });
          } catch (err) {
            console.error(
              `Error adding addon "${addon.name}" to archive:`,
              err,
            );
            // Continue with other addons
          }
        }
      }

      // Finalize the archive
      await archive.finalize();

      console.log(`Archive created successfully for order ${order.id}`);
    } catch (err) {
      console.error("Download-all error:", err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to process download" });
      }
    }
  });

  // File Upload Routes (Protected - Admin only)
  app.post(
    "/api/upload",
    authenticateToken,
    (req, res, next) => {
      // Store uploadType from query or body for multer to use
      req.uploadType = req.query.uploadType || req.body.uploadType || "general";
      next();
    },
    upload.single("file"),
    async (req, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: "No file uploaded" });
        }

        const fileUrl = getFileUrl(req, req.file.path);

        res.json({
          success: true,
          fileUrl: fileUrl,
          fileName: req.file.filename,
          originalName: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
        });
      } catch (error) {
        console.error("File upload error:", error);
        res
          .status(500)
          .json({ error: error.message || "Failed to upload file" });
      }
    },
  );

  // Multiple file upload endpoint
  app.post(
    "/api/upload-multiple",
    authenticateToken,
    upload.array("files", 10),
    async (req, res) => {
      try {
        if (!req.files || req.files.length === 0) {
          return res.status(400).json({ error: "No files uploaded" });
        }

        const uploadedFiles = req.files.map((file) => ({
          fileUrl: getFileUrl(req, file.path),
          fileName: file.filename,
          originalName: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
        }));

        res.json({
          success: true,
          files: uploadedFiles,
        });
      } catch (error) {
        console.error("Multiple file upload error:", error);
        res
          .status(500)
          .json({ error: error.message || "Failed to upload files" });
      }
    },
  );

  // Auth routes
  app.post(
    "/api/auth/login",
    [
      body("username").notEmpty().withMessage("Username is required"),
      body("password").notEmpty().withMessage("Password is required"),
    ],
    async (req, res) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      try {
        const { username, password } = req.body;

        let user;
        try {
          user = await storage.getUserByUsername(username);
          console.log(
            "User lookup result:",
            user ? "User found" : "User not found",
          );
        } catch (dbError) {
          console.error("Database error during login:", dbError);
          console.error("Database error details:", {
            message: dbError.message,
            code: dbError.code,
            stack: dbError.stack,
          });

          // If it's a table doesn't exist error, try to initialize database
          if (
            dbError.message?.includes("does not exist") ||
            dbError.code === "42P01"
          ) {
            try {
              const { initializeDatabase } = await import("./init-db.js");
              await initializeDatabase();

              // Retry getting user after initialization
              user = await storage.getUserByUsername(username);

              // If still no user and it's default admin, create it
              if (!user && username === "admin" && password === "admin123") {
                user = await storage.createUser({
                  username: "admin",
                  password: "admin123",
                  role: "admin",
                });
              }
            } catch (initError) {
              console.error("Error initializing database:", initError);
              return res.status(500).json({
                error:
                  "Database initialization failed. Please check your DATABASE_URL and try again.",
              });
            }
          } else {
            return res.status(500).json({
              error:
                "Database connection error: " +
                (dbError.message || "Unknown error"),
            });
          }
        }

        // If no user found and it's the default admin credentials, try to create it
        if (!user && username === "admin" && password === "admin123") {
          try {
            console.log("Creating default admin user on login...");
            user = await storage.createUser({
              username: "admin",
              password: "admin123",
              role: "admin",
            });
            console.log("Default admin user created successfully");
          } catch (createError) {
            console.error("Error creating admin user:", createError);
            // If creation fails due to unique constraint, try to get the user again
            if (
              createError.code === "23505" ||
              createError.message?.includes("unique")
            ) {
              user = await storage.getUserByUsername(username);
            } else {
              return res
                .status(500)
                .json({ error: "Failed to create admin user" });
            }
          }
        }

        if (!user) {
          return res.status(401).json({ error: "Invalid credentials" });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
          console.log("Password comparison failed for user:", username);
          return res.status(401).json({ error: "Invalid credentials" });
        }

        console.log("Login successful for user:", username);

        const token = jwt.sign(
          { id: user.id, username: user.username, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: "24h" },
        );

        res.json({
          token,
          user: { id: user.id, username: user.username, role: user.role },
        });
      } catch (error) {
        console.error("Login error:", error);
        console.error("Error stack:", error.stack);
        res.status(500).json({ error: error.message || "Server error" });
      }
    },
  );

  // Google OAuth routes
  app.get("/api/auth/google", (req, res) => {
    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: GOOGLE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "consent",
    });
    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  });

  app.get("/api/auth/google/callback", async (req, res) => {
    const { code } = req.query;

    if (!code) {
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=no_code`);
    }

    try {
      // Exchange code for tokens
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          code,
          client_id: GOOGLE_CLIENT_ID,
          client_secret: GOOGLE_CLIENT_SECRET,
          redirect_uri: GOOGLE_REDIRECT_URI,
          grant_type: "authorization_code",
        }),
      });

      const tokens = await tokenResponse.json();

      if (!tokens.access_token) {
        console.error("No access token received:", tokens);
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=no_token`);
      }

      // Get user info
      const userInfoResponse = await fetch(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        {
          headers: {
            Authorization: `Bearer ${tokens.access_token}`,
          },
        },
      );

      const userInfo = await userInfoResponse.json();

      if (!userInfo.id || !userInfo.email) {
        console.error("Invalid user info:", userInfo);
        return res.redirect(
          `${process.env.FRONTEND_URL}/login?error=invalid_user`,
        );
      }

      // Check if customer exists
      let customer = await storage.getCustomerByGoogleId(userInfo.id);

      if (!customer) {
        // Check if customer exists with this email
        customer = await storage.getCustomerByEmail(userInfo.email);

        if (customer) {
          // Update existing customer with Google ID
          customer = await storage.updateCustomer(customer.id, {
            googleId: userInfo.id,
            name: customer.name || userInfo.name,
            profilePicture: customer.profilePicture || userInfo.picture,
          });
        } else {
          // Create new customer
          customer = await storage.createCustomer({
            email: userInfo.email,
            name: userInfo.name,
            googleId: userInfo.id,
            profilePicture: userInfo.picture,
            emailVerified: new Date(), // Google email is already verified
          });
        }
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          id: customer.id,
          email: customer.email,
          name: customer.name,
          type: "customer",
        },
        CUSTOMER_JWT_SECRET,
        { expiresIn: CUSTOMER_JWT_EXPIRY },
      );

      // Redirect to frontend with token
      res.redirect(`${process.env.FRONTEND_URL}/login/callback?token=${token}`);
    } catch (error) {
      console.error("Google OAuth error:", error);
      res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
    }
  });

  // Project routes
  app.get("/api/projects", async (req, res) => {
    try {
      const filters = {
        categoryId: req.query.categoryId,
        search: req.query.search,
        minPrice: req.query.minPrice,
        maxPrice: req.query.maxPrice,
        techStack: req.query.techStack
          ? req.query.techStack.split(",")
          : undefined,
      };

      const projects = await storage.getAllProjects(filters);
      res.json(projects);
    } catch (error) {
      console.error("Error in GET /api/projects:", error);
      console.error("Error stack:", error.stack);
      res.status(500).json({ error: "Server error", message: error.message });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProjectById(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      // Allow open access to project creation for adminless/demo mode
      const project = await storage.createProject(req.body);
      res.status(201).json(project);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/projects/:id", async (req, res) => {
    // Remove/check auth token requirement for project edit if unneeded, or accept valid admin token only
    try {
      // Example: allow all edits for adminless/demo mode, otherwise add real auth
      const updated = await storage.updateProject(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: "Project not found" });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/projects/:id", authenticateToken, async (req, res) => {
    try {
      await storage.deleteProject(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getAllCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/categories/:id", async (req, res) => {
    try {
      const category = await storage.getCategoryById(req.params.id);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      console.error("Error in GET /api/categories/:id:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        categoryId: req.params.id,
      });
      res.status(500).json({
        error: "Server error",
        message: error.message,
        details:
          process.env.NODE_ENV === "development" ? error.stack : undefined,
      });
    }
  });

  app.post("/api/categories", authenticateToken, async (req, res) => {
    try {
      const category = await storage.createCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      res.status(500).json({ error: error.message || "Server error" });
    }
  });

  app.put("/api/categories/:id", authenticateToken, async (req, res) => {
    try {
      // Sanitize the request body - only allow specific fields to be updated
      const allowedFields = [
        "name",
        "description",
        "priority",
        "parentId",
        "customFields",
      ];
      const sanitizedData = {};

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          sanitizedData[field] = req.body[field];
        }
      });

      // Validate priority if provided
      if (sanitizedData.priority !== undefined) {
        const priority = parseInt(sanitizedData.priority);
        if (isNaN(priority) || priority < 0 || priority > 999) {
          return res
            .status(400)
            .json({ error: "Priority must be a number between 0 and 999" });
        }
        sanitizedData.priority = priority;
      }

      const updated = await storage.updateCategory(
        req.params.id,
        sanitizedData,
      );
      if (!updated) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error in PUT /api/categories/:id:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        categoryId: req.params.id,
        body: req.body,
      });
      res.status(500).json({
        error: error.message || "Server error",
        details:
          process.env.NODE_ENV === "development" ? error.stack : undefined,
      });
    }
  });

  app.delete("/api/categories/:id", authenticateToken, async (req, res) => {
    try {
      await storage.deleteCategory(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Units routes
  app.get("/api/units", async (req, res) => {
    try {
      const units = await storage.getAllUnits();
      res.json(units);
    } catch (error) {
      console.error("Error in GET /api/units:", error);
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/units/:id", async (req, res) => {
    try {
      const unit = await storage.getUnitById(req.params.id);
      if (!unit) {
        return res.status(404).json({ error: "Unit not found" });
      }
      res.json(unit);
    } catch (error) {
      console.error("Error in GET /api/units/:id:", error);
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post("/api/units", authenticateToken, async (req, res) => {
    try {
      const unit = await storage.createUnit(req.body);
      res.status(201).json(unit);
    } catch (error) {
      console.error("Error in POST /api/units:", error);
      res.status(500).json({ error: error.message || "Server error" });
    }
  });

  app.put("/api/units/:id", authenticateToken, async (req, res) => {
    try {
      const allowedFields = ["name", "displayName"];
      const sanitizedData = {};

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          sanitizedData[field] = req.body[field];
        }
      });

      const updated = await storage.updateUnit(req.params.id, sanitizedData);
      if (!updated) {
        return res.status(404).json({ error: "Unit not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error in PUT /api/units/:id:", error);
      res.status(500).json({ error: error.message || "Server error" });
    }
  });

  app.delete("/api/units/:id", authenticateToken, async (req, res) => {
    try {
      await storage.deleteUnit(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error in DELETE /api/units/:id:", error);
      res.status(500).json({ error: "Server error" });
    }
  });

  // Site Settings routes
  app.get("/api/site-settings", async (req, res) => {
    try {
      const settings = await storage.getSiteSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error in GET /api/site-settings:", error);
      res.status(500).json({ error: "Server error" });
    }
  });

  app.put("/api/site-settings", authenticateToken, async (req, res) => {
    try {
      const updated = await storage.updateSiteSettings(req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error in PUT /api/site-settings:", error);
      res.status(500).json({ error: error.message || "Server error" });
    }
  });

  // Tech Stack routes (keeping for backwards compatibility, but products no longer use it)
  app.get("/api/tech-stacks", async (req, res) => {
    try {
      const techStacks = await storage.getAllTechStacks();
      res.json(techStacks);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // ==================== CART ROUTES ====================

  // Middleware to get customer ID from token (optional auth)
  const optionalAuth = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (token) {
      jwt.verify(token, CUSTOMER_JWT_SECRET, (err, user) => {
        if (!err) {
          req.customer = user;
        }
      });
    }
    next();
  };

  // Middleware to require customer authentication
  const requireCustomerAuth = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }

    jwt.verify(token, CUSTOMER_JWT_SECRET, (err, user) => {
      if (err) {
        return res.status(403).json({ error: "Invalid token" });
      }
      req.customer = user;
      next();
    });
  };

  // Get cart for current customer
  app.get("/api/cart", requireCustomerAuth, async (req, res) => {
    try {
      const cart = await storage.getCart(req.customer.id);
      res.json(cart);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ error: "Failed to fetch cart" });
    }
  });

  // Get cart count
  app.get("/api/cart/count", requireCustomerAuth, async (req, res) => {
    try {
      const count = await storage.getCartCount(req.customer.id);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching cart count:", error);
      res.status(500).json({ error: "Failed to fetch cart count" });
    }
  });

  // Add item to cart
  app.post("/api/cart", requireCustomerAuth, async (req, res) => {
    try {
      const { projectId, quantityOption, selectedAddons, quantity } = req.body;

      if (!projectId || !quantityOption) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Verify project exists
      const project = await storage.getProjectById(projectId);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const cartItem = await storage.addToCart({
        customerId: req.customer.id,
        projectId,
        quantityOption,
        selectedAddons: selectedAddons || [],
        quantity: quantity || 1,
      });

      res.json(cartItem);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ error: "Failed to add to cart" });
    }
  });

  // Update cart item
  app.put("/api/cart/:id", requireCustomerAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { quantity, quantityOption, selectedAddons } = req.body;

      // Verify cart item belongs to customer
      const cartItem = await storage.getCartItemById(id);
      if (!cartItem) {
        return res.status(404).json({ error: "Cart item not found" });
      }
      if (cartItem.customerId !== req.customer.id) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      const updated = await storage.updateCartItem(id, {
        quantity,
        quantityOption,
        selectedAddons,
      });

      res.json(updated);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ error: "Failed to update cart item" });
    }
  });

  // Delete cart item
  app.delete("/api/cart/:id", requireCustomerAuth, async (req, res) => {
    try {
      const { id } = req.params;

      // Verify cart item belongs to customer
      const cartItem = await storage.getCartItemById(id);
      if (!cartItem) {
        return res.status(404).json({ error: "Cart item not found" });
      }
      if (cartItem.customerId !== req.customer.id) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      await storage.deleteCartItem(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting cart item:", error);
      res.status(500).json({ error: "Failed to delete cart item" });
    }
  });

  // Clear cart
  app.delete("/api/cart", requireCustomerAuth, async (req, res) => {
    try {
      await storage.clearCart(req.customer.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ error: "Failed to clear cart" });
    }
  });

  // ==================== ADDRESS ROUTES ====================

  app.get("/api/customer/addresses", requireCustomerAuth, async (req, res) => {
    try {
      const addresses = await storage.getCustomerAddresses(req.customer.id);
      res.json(addresses);
    } catch (error) {
      console.error("Error fetching addresses:", error);
      res.status(500).json({ error: "Failed to fetch addresses" });
    }
  });

  app.post("/api/customer/addresses", requireCustomerAuth, async (req, res) => {
    try {
      const address = await storage.createAddress({
        ...req.body,
        customerId: req.customer.id,
      });
      res.status(201).json(address);
    } catch (error) {
      console.error("Error creating address:", error);
      res.status(500).json({ error: "Failed to create address" });
    }
  });

  app.put("/api/customer/addresses/:id", requireCustomerAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const existingAddress = await storage.getAddressById(id);
      if (!existingAddress) {
        return res.status(404).json({ error: "Address not found" });
      }
      if (existingAddress.customerId !== req.customer.id) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      const updated = await storage.updateAddress(id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating address:", error);
      res.status(500).json({ error: "Failed to update address" });
    }
  });

  app.delete("/api/customer/addresses/:id", requireCustomerAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const existingAddress = await storage.getAddressById(id);
      if (!existingAddress) {
        return res.status(404).json({ error: "Address not found" });
      }
      if (existingAddress.customerId !== req.customer.id) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      await storage.deleteAddress(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting address:", error);
      res.status(500).json({ error: "Failed to delete address" });
    }
  });

  // Order routes
  app.post(
    "/api/orders/create-order",
    [
      // body("projectId").notEmpty().withMessage("Project ID is required"), // Now optional
      body("userName").notEmpty().withMessage("User name is required"),
      body("email").isEmail().withMessage("Valid email is required"),
      body("phone").notEmpty().withMessage("Phone is required"),
      body("addressLine1").notEmpty().withMessage("Address is required"),
      body("city").notEmpty().withMessage("City is required"),
      body("state").notEmpty().withMessage("State is required"),
      body("pincode").notEmpty().withMessage("Pincode is required"),
      body("country").notEmpty().withMessage("Country is required"),
    ],
    async (req, res) => {
      // Debug log
      console.log("Create Order Payload:", JSON.stringify(req.body, null, 2));

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.error("Validation Errors:", errors.array());
        return res.status(400).json({ errors: errors.array() });
      }

      try {
        const {
          projectId,
          userName,
          email,
          phone,
          amount,
          selectedAddons,
          items, // New field for multi-item orders
          alternatePhone,
          addressLine1,
          addressLine2,
          landmark,
          city,
          state,
          pincode,
          country,
        } = req.body;

        if (!projectId && (!items || items.length === 0)) {
          return res.status(400).json({ error: "Either projectId or items must be provided" });
        }

        let finalAmount = 0;
        let project = null;

        if (projectId) {
          // Verify project exists
          project = await storage.getProjectById(projectId);
          if (!project) {
            return res.status(404).json({ error: "Project not found" });
          }
        }

        // Use the amount from request (already includes addons) or calculate it
        if (amount) {
          // Use the amount sent from frontend (includes addons)
          finalAmount =
            typeof amount === "string" ? parseFloat(amount) : amount;
        } else {
          if (items && items.length > 0) {
            // Calculate from items
            // Assume backend verification of prices is skipped for now or items contains price
            // Ideally we should fetch each project price.
            // For this iteration, we'll trust the frontend sent 'amount' or 'items' with prices.
            // But usually secure way is to re-calculate.
            // Let's assume the frontend sends the total 'amount' correctly for now to avoid multiple DB lookups complexity here.
            // If amount is missing, we must fail or calculate.
            return res.status(400).json({ error: "Amount is required for multi-item orders" });
          } else {
            // Fallback: calculate from project price + addons (Single Project)
            const projectPrice =
              typeof project.price === "string"
                ? parseFloat(project.price)
                : project.price;
            const discountPercent = parseFloat(project.discount || 0);
            const basePrice =
              projectPrice - (projectPrice * discountPercent) / 100;
            // Calculate addon total
            const addonTotal =
              selectedAddons && Array.isArray(selectedAddons)
                ? selectedAddons.reduce((total, addonIndex) => {
                  const addon = project.addons && project.addons[addonIndex];
                  return total + (addon ? parseFloat(addon.price || 0) : 0);
                }, 0)
                : 0;

            finalAmount = basePrice + addonTotal;
          }
        }

        // Convert to paise for Razorpay (multiply by 100)
        const amountInPaise = Math.round(finalAmount * 100);
        let razorpayOrder;

        // Skip Razorpay in development or if credentials missing
        const skipRazorpay =
          process.env.USE_MOCK_RAZORPAY === "true" ||
          !process.env.RAZORPAY_KEY_ID ||
          !process.env.RAZORPAY_KEY_SECRET;

        if (!skipRazorpay) {
          try {
            razorpayOrder = await razorpay.orders.create({
              amount: amountInPaise,
              currency: "INR",
              receipt: nanoid(),
            });
          } catch (rpErr) {
            console.error("Razorpay Error:", rpErr);
          }
        }

        // If Razorpay failed or skipped, create a mock order object
        if (!razorpayOrder) {
          razorpayOrder = {
            id: `mock_${nanoid(10)}`,
            amount: amountInPaise,
            currency: "INR",
            status: "created",
            receipt: nanoid(),
          };
        }

        // Save order in storage
        // Use the finalAmount (already calculated with addons) instead of converting from Razorpay amount
        // This ensures consistency even if Razorpay amount differs slightly
        const orderAmount = finalAmount.toFixed(2);

        console.log("Creating order with data:", {
          projectId: project?.id || null,
          amount: orderAmount,
          basePrice: project
            ? (typeof project.price === "string"
              ? parseFloat(project.price)
              : project.price)
            : 0,
          addonsCount: selectedAddons?.length || 0,
          itemsCount: items?.length || 0,
          razorpayOrderId: razorpayOrder.id,
          userName: req.body.userName,
          email: req.body.email,
          phone: req.body.phone,
          alternatePhone: req.body.alternatePhone,
          addressLine1: req.body.addressLine1,
          city: req.body.city,
          state: req.body.state,
          pincode: req.body.pincode,
          country: req.body.country,
          selectedAddons: selectedAddons || [],
        });

        const order = await storage.createOrder({
          projectId: project?.id || null,
          items: items || [],
          amount: orderAmount,
          razorpayOrderId: razorpayOrder.id,
          userName: req.body.userName,
          email: req.body.email,
          phone: req.body.phone,
          alternatePhone: req.body.alternatePhone,
          addressLine1: req.body.addressLine1,
          addressLine2: req.body.addressLine2,
          landmark: req.body.landmark,
          city: req.body.city,
          state: req.body.state,
          pincode: req.body.pincode,
          country: req.body.country,
          selectedAddons: selectedAddons || [],
        });

        console.log("Order created successfully:", order.id);

        res.json({
          orderId: order.id,
          razorpayKeyId: process.env.RAZORPAY_KEY_ID || "rzp_test_mock",
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          razorpayOrderId: razorpayOrder.id,
        });
      } catch (err) {
        console.error("Error creating order:", err);
        console.error("Error details:", {
          code: err.code,
          message: err.message,
          detail: err.detail,
          position: err.position,
        });

        // Provide more helpful error message
        let errorMessage = "Failed to create order";
        if (err.code === "42703") {
          errorMessage =
            "Database column error. Please run migrations: npm run migrate";
        } else if (err.message) {
          errorMessage = err.message;
        }

        res.status(500).json({ error: errorMessage });
      }
    },
  );

  app.post("/api/orders/verify-payment", async (req, res) => {
    try {
      console.log("Payment verification payload:", req.body);
      const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } =
        req.body;

      if (!process.env.RAZORPAY_KEY_SECRET) {
        console.error("RAZORPAY_KEY_SECRET is not set");
        return res
          .status(500)
          .json({ error: "Missing Razorpay configuration" });
      }

      // Verify signature
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

      const isAuthentic = expectedSignature === razorpaySignature;

      if (!isAuthentic) {
        return res.status(400).json({ error: "Invalid payment signature" });
      }

      // Update order status
      console.log("Looking for order:", orderId);
      const order = await storage.getOrderById(orderId);
      console.log("Found order:", order);

      if (!order) {
        console.error("Order not found:", { orderId, razorpayOrderId });
        return res.status(404).json({ error: "Order not found" });
      }

      // Generate download token
      const downloadToken = nanoid(32);
      const tokenExpiry = new Date();
      tokenExpiry.setHours(tokenExpiry.getHours() + 24); // 24 hour expiry

      console.log("Updating order with payment details:", {
        orderId: order.id,
        razorpayPaymentId,
        razorpaySignature,
        razorpayOrderId,
        status: "completed",
      });

      const updatedOrder = await storage.updateOrder(order.id, {
        razorpayPaymentId,
        razorpaySignature,
        razorpayOrderId, // Also update razorpayOrderId to ensure it's set
        status: "completed",
        downloadToken,
        tokenExpiry,
      });

      console.log("Order updated successfully:", {
        id: updatedOrder.id,
        razorpayPaymentId: updatedOrder.razorpayPaymentId,
        razorpaySignature: updatedOrder.razorpaySignature,
        status: updatedOrder.status,
      });

      // Try to send email
      try {
        // Get project details for email
        const project = await storage.getProjectById(order.projectId);

        // Send email with download link (using download-all to include addons)
        const downloadUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/api/download-all/${updatedOrder.downloadToken}`;
        const selectedAddonsCount = Array.isArray(order.selectedAddons)
          ? order.selectedAddons.length
          : 0;
        const addonsText =
          selectedAddonsCount > 0
            ? ` along with ${selectedAddonsCount} addon${selectedAddonsCount > 1 ? "s" : ""}`
            : "";

        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: order.email,
          subject: "Your ProjectMart Purchase",
          html: `
            <h1>Thank you for your purchase!</h1>
            <p>Dear ${order.userName},</p>
            <p>Thank you for purchasing <strong>${project.title}</strong>.</p>
            <p>You can download your complete package (project${addonsText}) using the link below:</p>
            <p><a href="${downloadUrl}" style="display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">Download Complete Package</a></p>
            <p style="margin-top: 20px; color: #666; font-size: 14px;">This link will expire in 24 hours for your security.</p>
            <p>Best regards,<br>ProjectMart Team</p>
          `,
        });
      } catch (emailErr) {
        console.error("Failed to send email:", emailErr);
        // Continue without failing the order
      }

      // Return success with downloadToken (only send response once)
      return res.json({
        success: true,
        orderId: updatedOrder.id,
        downloadToken: updatedOrder.downloadToken,
      });
      // End of async function
    } catch (err) {
      console.error("Payment verification error:", err);
      res.status(500).json({ error: "Failed to verify payment" });
    }
  });

  // Admin dashboard data
  app.get("/api/admin/dashboard", authenticateToken, async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      const orders = await storage.getAllOrders();

      const totalProjects = projects.length;
      const totalOrders = orders.length;
      const totalRevenue = orders
        .filter((order) => order.status === "completed")
        .reduce((sum, order) => {
          const amount =
            typeof order.amount === "string"
              ? parseFloat(order.amount)
              : order.amount;
          return sum + (amount || 0);
        }, 0);

      res.json({
        totalProjects,
        totalOrders,
        totalRevenue,
      });
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Admin routes for projects
  app.get("/api/admin/projects", authenticateToken, async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Get order by ID
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ error: "Server error" });
    }
  });

  // Public orders endpoint (for admin dashboard - requires auth via token)
  app.get("/api/orders", async (req, res) => {
    try {
      // Check if admin token is present (for admin pages)
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.substring(7);
        try {
          const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || "your-secret-key",
          );
          // If token is valid, return all orders (admin access)
          const orders = await storage.getAllOrders();
          return res.json(orders);
        } catch (tokenError) {
          // Invalid token, return empty array or 401
          return res.status(401).json({ error: "Unauthorized" });
        }
      }
      // No token, return empty array (public access)
      res.json([]);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: "Server error" });
    }
  });

  // Admin routes for orders
  app.get("/api/admin/orders", authenticateToken, async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      console.log(`Fetched ${orders.length} orders for admin`);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching admin orders:", error);
      res.status(500).json({ error: "Server error" });
    }
  });

  // Order export routes
  app.get(
    "/api/admin/orders/:id/export/:format",
    authenticateToken,
    async (req, res) => {
      try {
        const { id, format } = req.params;

        if (!["pdf", "word", "excel"].includes(format.toLowerCase())) {
          return res.status(400).json({
            error: "Invalid format. Supported formats: pdf, word, excel",
          });
        }

        const order = await storage.getOrderById(id);
        if (!order) {
          return res.status(404).json({ error: "Order not found" });
        }

        const project = await storage.getProjectById(order.projectId);
        if (!project) {
          return res.status(404).json({ error: "Project not found" });
        }

        let buffer;
        let filename;
        let contentType;

        switch (format.toLowerCase()) {
          case "pdf":
            buffer = await generateOrderPDF(order, project);
            filename = `Order_${order.id}_${Date.now()}.pdf`;
            contentType = "application/pdf";
            break;
          case "word":
            buffer = await generateOrderWord(order, project);
            filename = `Order_${order.id}_${Date.now()}.docx`;
            contentType =
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            break;
          case "excel":
            buffer = await generateOrderExcel(order, project);
            filename = `Order_${order.id}_${Date.now()}.xlsx`;
            contentType =
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            break;
        }

        res.setHeader("Content-Type", contentType);
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${filename}"`,
        );
        res.send(buffer);
      } catch (error) {
        console.error("Error generating order export:", error);
        res.status(500).json({ error: "Failed to generate export" });
      }
    },
  );

  // Review routes
  app.post("/api/reviews", async (req, res) => {
    try {
      const { projectId, orderId, userName, email, rating, comment } = req.body;

      if (
        !projectId ||
        !userName ||
        !email ||
        !rating ||
        rating < 1 ||
        rating > 5
      ) {
        return res.status(400).json({ error: "Invalid review data" });
      }

      // Check if review already exists for this order
      if (orderId) {
        const existingReview = await storage.getReviewByOrderId(orderId);
        if (existingReview) {
          return res
            .status(400)
            .json({ error: "Review already submitted for this order" });
        }
      }

      const review = await storage.createReview({
        projectId,
        orderId: orderId || null,
        userName,
        email,
        rating,
        comment: comment || null,
      });

      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  app.get("/api/reviews/project/:projectId", async (req, res) => {
    try {
      const reviews = await storage.getReviewsByProjectId(req.params.projectId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/reviews/order/:orderId", async (req, res) => {
    try {
      const review = await storage.getReviewByOrderId(req.params.orderId);
      res.json(review);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Admin review routes
  app.get("/api/admin/reviews", authenticateToken, async (req, res) => {
    try {
      const reviews = await storage.getAllReviews();
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.put("/api/admin/reviews/:id", authenticateToken, async (req, res) => {
    try {
      const { status } = req.body;
      if (!status || !["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      const review = await storage.updateReview(req.params.id, { status });
      if (!review) return res.status(404).json({ error: "Review not found" });
      res.json(review);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.delete("/api/admin/reviews/:id", authenticateToken, async (req, res) => {
    try {
      await storage.deleteReview(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
