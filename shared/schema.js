import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  integer,
  decimal,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - for admin authentication
export const users = pgTable("users", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("admin"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Categories table
export const categories = pgTable("categories", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  priority: integer("priority").default(0), // Higher priority = shown first in navbar (0-999)
  parentId: varchar("parent_id").references(() => categories.id, {
    onDelete: "cascade",
  }), // For subcategories
  customFields: jsonb("custom_fields"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Units table - for quantity units (ml, l, cm, kg, etc.)
export const units = pgTable("units", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(), // ml, l, cm, kg, etc.
  displayName: text("display_name").notNull(), // Milliliters, Liters, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Products table (cockroach paste products)
export const projects = pgTable("projects", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  title: text("title").notNull(), // Product name
  description: text("description").notNull(),
  images: jsonb("images")
    .notNull()
    .default(sql`'[]'`), // Array of image URLs in order
  imageUrl: text("image_url").notNull(), // Primary/first image for backwards compatibility
  zipUrl: text("zip_url"), // Not needed but keeping for compatibility
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  discount: decimal("discount", { precision: 5, scale: 2 }).default("0"),
  demoUrl: text("demo_url"), // YouTube or other demo video URL
  videoUrl: text("video_url"), // Video file URL (uploaded or link)
  videoThumbnailUrl: text("video_thumbnail_url"), // Thumbnail for video
  quantities: jsonb("quantities")
    .notNull()
    .default(sql`'[]'`), // Array of {value, unit, sufficientFor, price} e.g., [{value: 10, unit: "ml", sufficientFor: "1 BHK", price: 99.99}]
  addons: jsonb("addons")
    .notNull()
    .default(sql`'[]'`), // Array of {name, price, fileUrl} objects
  customFields: jsonb("custom_fields"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Project Categories join table
export const projectCategories = pgTable("project_categories", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  projectId: varchar("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  categoryId: varchar("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userName: text("user_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  alternatePhone: text("alternate_phone"),
  addressLine1: text("address_line1").notNull(),
  addressLine2: text("address_line2"),
  landmark: text("landmark"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  country: text("country").notNull().default("India"),
  projectId: varchar("project_id")
    .references(() => projects.id, { onDelete: "cascade" }),
  items: jsonb("items").default(sql`'[]'`),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  razorpayOrderId: text("razorpay_order_id"),
  razorpayPaymentId: text("razorpay_payment_id"),
  razorpaySignature: text("razorpay_signature"),
  status: text("status").notNull().default("pending"),
  downloadToken: text("download_token").unique(),
  tokenExpiry: timestamp("token_expiry"),
  selectedAddons: jsonb("selected_addons").default(sql`'[]'`), // Array of addon indices that were selected
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  projectId: varchar("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  orderId: varchar("order_id").references(() => orders.id, {
    onDelete: "set null",
  }),
  userName: text("user_name").notNull(),
  email: text("email").notNull(),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Site Settings table - for logo, title, etc.
export const siteSettings = pgTable("site_settings", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  siteName: text("site_name").notNull().default("ProjectMart"),
  logoUrl: text("logo_url"), // URL to the logo image
  faviconUrl: text("favicon_url"), // URL to favicon
  primaryColor: text("primary_color").default("#000000"),
  secondaryColor: text("secondary_color").default("#ffffff"),
  description: text("description"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  socialLinks: jsonb("social_links").default(sql`'{}'`), // {facebook, instagram, twitter, etc.}
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Customers table - for customer authentication and profile
export const customers = pgTable("customers", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  phone: text("phone").unique(),
  name: text("name").notNull(),
  googleId: text("google_id").unique(), // For Google OAuth
  phoneVerified: timestamp("phone_verified"), // When phone was verified
  emailVerified: timestamp("email_verified"), // When email was verified
  profilePicture: text("profile_picture"), // Profile picture URL
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastLoginAt: timestamp("last_login_at"),
});

// Customer Addresses table
export const customerAddresses = pgTable("customer_addresses", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id")
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  alternatePhone: text("alternate_phone"),
  addressLine1: text("address_line1").notNull(), // House No., Building Name
  addressLine2: text("address_line2"), // Road name, Area, Colony
  landmark: text("landmark"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  country: text("country").notNull().default("India"),
  addressType: text("address_type").notNull().default("home"), // home, work, other
  isDefault: integer("is_default").notNull().default(0), // 1 for default address, 0 otherwise
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Cart table
export const cart = pgTable("cart", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id")
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  projectId: varchar("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  quantityOption: jsonb("quantity_option").notNull(), // Selected quantity option {value, unit, sufficientFor, price}
  selectedAddons: jsonb("selected_addons").default(sql`'[]'`), // Array of selected addon indices
  quantity: integer("quantity").notNull().default(1), // Number of items
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Customer Sessions table - for phone/email OTP authentication
export const customerSessions = pgTable("customer_sessions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id")
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// OTP Verification table - for phone/email verification
export const otpVerifications = pgTable("otp_verifications", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  identifier: text("identifier").notNull(), // Phone number or email
  otp: text("otp").notNull(), // 6-digit OTP
  type: text("type").notNull(), // 'phone' or 'email'
  verified: integer("verified").notNull().default(0), // 0 = not verified, 1 = verified
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
const projectCategoriesRelations = relations(projectCategories, ({ one }) => ({
  project: one(projects, {
    fields: [projectCategories.projectId],
    references: [projects.id],
  }),
  category: one(categories, {
    fields: [projectCategories.categoryId],
    references: [categories.id],
  }),
}));

const categoriesRelations = relations(categories, ({ many }) => ({
  projectCategories: many(projectCategories),
}));

const projectsRelations = relations(projects, ({ many }) => ({
  projectCategories: many(projectCategories),
  orders: many(orders),
}));

const ordersRelations = relations(orders, ({ one, many }) => ({
  project: one(projects, {
    fields: [orders.projectId],
    references: [projects.id],
  }),
  reviews: many(reviews),
}));

const reviewsRelations = relations(reviews, ({ one }) => ({
  project: one(projects, {
    fields: [reviews.projectId],
    references: [projects.id],
  }),
  order: one(orders, {
    fields: [reviews.orderId],
    references: [orders.id],
  }),
}));

const customersRelations = relations(customers, ({ many }) => ({
  addresses: many(customerAddresses),
  cartItems: many(cart),
  sessions: many(customerSessions),
}));

const customerAddressesRelations = relations(customerAddresses, ({ one }) => ({
  customer: one(customers, {
    fields: [customerAddresses.customerId],
    references: [customers.id],
  }),
}));

const cartRelations = relations(cart, ({ one }) => ({
  customer: one(customers, {
    fields: [cart.customerId],
    references: [customers.id],
  }),
  project: one(projects, {
    fields: [cart.projectId],
    references: [projects.id],
  }),
}));

const customerSessionsRelations = relations(customerSessions, ({ one }) => ({
  customer: one(customers, {
    fields: [customerSessions.customerId],
    references: [customers.id],
  }),
}));

// Zod schemas for validation
const insertUserSchema = createInsertSchema(users, {
  username: z.string().min(3).max(50),
  password: z.string().min(6),
}).omit({
  id: true,
  createdAt: true,
});

export {
  categoriesRelations,
  projectsRelations,
  ordersRelations,
  reviewsRelations,
  customersRelations,
  customerAddressesRelations,
  cartRelations,
  customerSessionsRelations,
  insertUserSchema,
};

export const insertCategorySchema = createInsertSchema(categories, {
  name: z.string().min(1).max(100),
  description: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
});

export const insertProjectSchema = createInsertSchema(projects, {
  title: z.string().min(1).max(200),
  description: z.string().min(10),
  imageUrl: z.string().url(),
  zipUrl: z.string().url().optional().or(z.literal("")),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/),
  discount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .optional(),
  categoryId: z.string(),
}).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders, {
  userName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().min(10).max(15),
  projectId: z.string(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/),
}).omit({
  id: true,
  createdAt: true,
  razorpayOrderId: true,
  razorpayPaymentId: true,
  razorpaySignature: true,
  status: true,
  downloadToken: true,
  tokenExpiry: true,
});

export const selectUserSchema = createSelectSchema(users);
export const selectCategorySchema = createSelectSchema(categories);
export const selectProjectSchema = createSelectSchema(projects);
export const selectOrderSchema = createSelectSchema(orders);

// Customer schemas
export const insertCustomerSchema = createInsertSchema(customers, {
  email: z.string().email(),
  phone: z.string().min(10).max(15).optional(),
  name: z.string().min(1).max(100),
}).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true,
});

export const insertCustomerAddressSchema = createInsertSchema(
  customerAddresses,
  {
    fullName: z.string().min(1).max(100),
    phone: z.string().min(10).max(15),
    alternatePhone: z.string().min(10).max(15).optional(),
    addressLine1: z.string().min(5).max(200),
    addressLine2: z.string().max(200).optional(),
    landmark: z.string().max(100).optional(),
    city: z.string().min(2).max(100),
    state: z.string().min(2).max(100),
    pincode: z.string().regex(/^\d{6}$/),
    country: z.string().min(2).max(100),
    addressType: z.enum(["home", "work", "other"]),
  },
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCartItemSchema = createInsertSchema(cart, {
  customerId: z.string(),
  projectId: z.string(),
  quantity: z.number().min(1).max(100),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectCustomerSchema = createSelectSchema(customers);
export const selectCustomerAddressSchema =
  createSelectSchema(customerAddresses);
export const selectCartItemSchema = createSelectSchema(cart);
