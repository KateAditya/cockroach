// Google OAuth Configuration
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
export const GOOGLE_REDIRECT_URI =
  process.env.GOOGLE_REDIRECT_URI ||
  "http://localhost:3000/api/auth/google/callback";

// JWT Configuration for customer sessions
export const CUSTOMER_JWT_SECRET =
  process.env.CUSTOMER_JWT_SECRET ||
  process.env.JWT_SECRET ||
  "dev-customer-secret-change-in-production-" + Date.now();
export const CUSTOMER_JWT_EXPIRY = "7d"; // 7 days

// OTP Configuration
export const OTP_EXPIRY_MINUTES = 10; // OTP expires in 10 minutes
export const OTP_LENGTH = 6; // 6-digit OTP

// SMS Service Configuration (You can use Twilio, MSG91, or any other service)
export const SMS_SERVICE = process.env.SMS_SERVICE || "console"; // 'console' for development, 'twilio' for production
export const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || "";
export const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || "";
export const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || "";

// MSG91 Configuration (Alternative to Twilio - Popular in India)
export const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY || "";
export const MSG91_SENDER_ID = process.env.MSG91_SENDER_ID || "KLLMAX";
export const MSG91_TEMPLATE_ID = process.env.MSG91_TEMPLATE_ID || "";
