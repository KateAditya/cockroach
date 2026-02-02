import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Store uploadType from field name or default to 'general'
    // We'll use the file's fieldname convention: 'file:uploadType'
    const uploadType = req.uploadType || "general";
    const targetDir = path.join(uploadsDir, uploadType);

    // Create subdirectory if it doesn't exist
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    cb(null, targetDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase();
    cb(null, baseName + "-" + uniqueSuffix + ext);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
  const allowedVideoTypes = /mp4|webm|ogg|mov|avi/;
  const allowedZipTypes = /zip|rar|7z/;

  const ext = path.extname(file.originalname).toLowerCase();
  const mimetype = file.mimetype;

  // Check file type based on upload type
  const uploadType = req.uploadType || "general";

  if (uploadType === "images") {
    const isValidImage =
      allowedImageTypes.test(ext) && mimetype.startsWith("image/");
    if (isValidImage) {
      cb(null, true);
    } else {
      cb(
        new Error("Only image files (JPEG, PNG, GIF, WebP) are allowed!"),
        false,
      );
    }
  } else if (uploadType === "videos") {
    const isValidVideo =
      allowedVideoTypes.test(ext) && mimetype.startsWith("video/");
    if (isValidVideo) {
      cb(null, true);
    } else {
      cb(
        new Error("Only video files (MP4, WebM, OGG, MOV, AVI) are allowed!"),
        false,
      );
    }
  } else if (uploadType === "files") {
    const isValidZip = allowedZipTypes.test(ext);
    if (isValidZip) {
      cb(null, true);
    } else {
      cb(new Error("Only compressed files (ZIP, RAR, 7Z) are allowed!"), false);
    }
  } else {
    // Allow all file types for general uploads
    cb(null, true);
  }
};

// Configure multer
export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
});

// Helper function to delete a file
export function deleteFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error("Error deleting file:", error);
    return false;
  }
}

// Helper function to get file URL
export function getFileUrl(req, filePath) {
  if (!filePath) return null;

  // If it's already a full URL, return it
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }

  // Convert file path to URL
  const relativePath = path.relative(uploadsDir, filePath);
  const protocol = req.protocol;
  const host = req.get("host");
  return `${protocol}://${host}/uploads/${relativePath.replace(/\\/g, "/")}`;
}
