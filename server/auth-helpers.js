import crypto from "crypto";
import {
  SMS_SERVICE,
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_PHONE_NUMBER,
  MSG91_AUTH_KEY,
  MSG91_SENDER_ID,
  MSG91_TEMPLATE_ID,
  OTP_LENGTH,
} from "./auth-config.js";

// Generate a random OTP
export function generateOTP() {
  return crypto.randomInt(100000, 999999).toString();
}

// Send OTP via SMS
export async function sendSMS(phone, otp) {
  if (SMS_SERVICE === "console") {
    // Development mode - just log to console
    console.log(
      `📱 [DEV] SMS to ${phone}: Your OTP is ${otp}. Valid for 10 minutes.`,
    );
    return {
      success: true,
      message: "OTP logged to console (development mode)",
    };
  }

  if (SMS_SERVICE === "twilio") {
    try {
      const accountSid = TWILIO_ACCOUNT_SID;
      const authToken = TWILIO_AUTH_TOKEN;
      const client = require("twilio")(accountSid, authToken);

      await client.messages.create({
        body: `Your verification code is: ${otp}. Valid for 10 minutes.`,
        from: TWILIO_PHONE_NUMBER,
        to: phone,
      });

      return { success: true, message: "OTP sent successfully" };
    } catch (error) {
      console.error("Twilio SMS error:", error);
      return {
        success: false,
        message: "Failed to send SMS",
        error: error.message,
      };
    }
  }

  if (SMS_SERVICE === "msg91") {
    try {
      const response = await fetch(
        `https://api.msg91.com/api/v5/otp?template_id=${MSG91_TEMPLATE_ID}&mobile=${phone}&authkey=${MSG91_AUTH_KEY}&otp=${otp}`,
      );
      const data = await response.json();

      if (data.type === "success") {
        return { success: true, message: "OTP sent successfully" };
      } else {
        console.error("MSG91 SMS error:", data);
        return {
          success: false,
          message: "Failed to send SMS",
          error: data.message,
        };
      }
    } catch (error) {
      console.error("MSG91 SMS error:", error);
      return {
        success: false,
        message: "Failed to send SMS",
        error: error.message,
      };
    }
  }

  return { success: false, message: "SMS service not configured" };
}

// Send OTP via Email (using nodemailer)
export async function sendEmailOTP(email, otp, transporter) {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: "Your Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Verification Code</h2>
          <p>Your verification code is:</p>
          <h1 style="color: #4CAF50; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
          <p>This code will expire in 10 minutes.</p>
          <p style="color: #666; font-size: 12px;">If you didn't request this code, please ignore this email.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: "OTP sent to email successfully" };
  } catch (error) {
    console.error("Email OTP error:", error);
    // Fallback to console in development
    if (process.env.NODE_ENV === "development") {
      console.log(
        `📧 [DEV] Email to ${email}: Your OTP is ${otp}. Valid for 10 minutes.`,
      );
      return {
        success: true,
        message: "OTP logged to console (development mode)",
      };
    }
    return {
      success: false,
      message: "Failed to send email",
      error: error.message,
    };
  }
}

// Validate phone number format (Indian format)
export function validatePhoneNumber(phone) {
  // Remove any spaces, dashes, or brackets
  const cleaned = phone.replace(/[\s\-\(\)]/g, "");

  // Check for Indian format: +91XXXXXXXXXX or 10 digits
  const indianFormat = /^(\+91)?[6-9]\d{9}$/;

  if (indianFormat.test(cleaned)) {
    // Return with +91 prefix
    return cleaned.startsWith("+91") ? cleaned : `+91${cleaned}`;
  }

  return null;
}

// Validate email format
export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
