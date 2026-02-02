import db from "./db.js";
import {
  users,
  projects,
  categories,
  orders,
  projectCategories,
  reviews,
  units,
  siteSettings,
  customers,
  customerAddresses,
  cart,
  customerSessions,
  otpVerifications,
} from "../shared/schema.js";
import { eq, and, like, gte, lte, desc, asc, inArray, sql } from "drizzle-orm";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";

class DbStorage {
  // User methods
  async getUserById(id) {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username) {
    try {
      const result = await db
        .select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);
      return result[0] || null;
    } catch (error) {
      console.error("Error fetching user by username:", error);
      throw error;
    }
  }

  async createUser(userData) {
    try {
      // Check if user already exists
      const existing = await this.getUserByUsername(userData.username);
      if (existing) {
        return existing;
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const result = await db
        .insert(users)
        .values({
          username: userData.username,
          password: hashedPassword,
          role: userData.role || "admin",
        })
        .returning();
      return result[0];
    } catch (error) {
      console.error("Error creating user:", error);
      // If it's a unique constraint error, try to get the existing user
      if (error.code === "23505" || error.message?.includes("unique")) {
        return await this.getUserByUsername(userData.username);
      }
      throw error;
    }
  }

  // Project methods
  async getAllProjects(filters = {}) {
    // Build conditions array
    const conditions = [];

    if (filters.categoryId) {
      const projectIds = await db
        .select({ projectId: projectCategories.projectId })
        .from(projectCategories)
        .where(eq(projectCategories.categoryId, filters.categoryId));

      if (projectIds.length > 0) {
        const ids = projectIds.map((p) => p.projectId);
        conditions.push(inArray(projects.id, ids));
      } else {
        return [];
      }
    }

    if (filters.search) {
      // Use SQL template for case-insensitive search
      const searchPattern = `%${filters.search}%`;
      conditions.push(
        sql`LOWER(${projects.title}) LIKE LOWER(${searchPattern})`,
      );
    }

    if (filters.minPrice) {
      conditions.push(gte(projects.price, filters.minPrice));
    }

    if (filters.maxPrice) {
      conditions.push(lte(projects.price, filters.maxPrice));
    }

    if (filters.techStack && filters.techStack.length > 0) {
      // Filter by tech stack using array overlap operator
      // Check if project's techStack array overlaps with any of the filter tech stack values
      const techArrayLiteral = `{${filters.techStack.map((t) => `"${t}"`).join(",")}}`;
      conditions.push(
        sql`${projects.techStack} && ${sql.raw(techArrayLiteral)}::text[]`,
      );
    }

    // Build query with all conditions combined
    // Use select() without explicit fields to let Drizzle handle the mapping
    let query = db.select().from(projects);

    if (conditions.length > 0) {
      if (conditions.length === 1) {
        query = query.where(conditions[0]);
      } else {
        query = query.where(and(...conditions));
      }
    }

    let allProjects;
    try {
      allProjects = await query;
    } catch (error) {
      console.error("❌ Error executing getAllProjects query:");
      console.error("   Message:", error.message);
      console.error("   Code:", error.code);
      console.error("   Detail:", error.detail);
      console.error("   Hint:", error.hint);
      console.error("   Stack:", error.stack);
      console.error("   Query conditions count:", conditions.length);
      console.error("   Filters:", JSON.stringify(filters, null, 2));

      // If it's a "relation does not exist" error, suggest initializing the database
      if (error.code === "42P01" || error.message?.includes("does not exist")) {
        console.error(
          "   💡 Suggestion: The projects table might not exist. Try running the database initialization.",
        );
      }

      throw error;
    }

    // Get categories for each project
    const projectsWithCategories = await Promise.all(
      allProjects.map(async (project) => {
        const projectCats = await db
          .select({
            id: categories.id,
            name: categories.name,
            description: categories.description,
          })
          .from(projectCategories)
          .innerJoin(
            categories,
            eq(projectCategories.categoryId, categories.id),
          )
          .where(eq(projectCategories.projectId, project.id));

        // Handle both camelCase (from Drizzle) and snake_case (from raw queries)
        const techStackData = project.techStack || project.tech_stack || [];
        const techStack = Array.isArray(techStackData)
          ? techStackData.filter((t) => t && typeof t === "string" && t.trim())
          : [];

        // Map fields to ensure consistent camelCase output
        return {
          id: project.id,
          title: project.title,
          description: project.description,
          imageUrl: project.imageUrl || project.image_url,
          zipUrl: project.zipUrl || project.zip_url,
          techStack: techStack.length > 0 ? techStack : [],
          addons: project.addons || [],
          price: project.price,
          discount: project.discount || "0",
          demoUrl: project.demoUrl || project.demo_url || null,
          customFields: project.customFields || project.custom_fields || null,
          createdAt: project.createdAt || project.created_at,
          categories: projectCats,
        };
      }),
    );

    return projectsWithCategories;
  }

  async getProjectById(id) {
    const result = await db.select().from(projects).where(eq(projects.id, id));
    if (!result[0]) return null;

    const project = result[0];

    // Get categories for the project
    const projectCats = await db
      .select({
        id: categories.id,
        name: categories.name,
        description: categories.description,
      })
      .from(projectCategories)
      .innerJoin(categories, eq(projectCategories.categoryId, categories.id))
      .where(eq(projectCategories.projectId, project.id));

    // Handle both camelCase (from Drizzle) and snake_case (from raw queries)
    const techStackData = project.techStack || project.tech_stack || [];
    const techStack = Array.isArray(techStackData)
      ? techStackData.filter((t) => t && typeof t === "string" && t.trim())
      : [];

    // Map fields to ensure consistent camelCase output
    return {
      id: project.id,
      title: project.title,
      description: project.description,
      imageUrl: project.imageUrl || project.image_url,
      zipUrl: project.zipUrl || project.zip_url,
      techStack: techStack.length > 0 ? techStack : [],
      addons: project.addons || [],
      price: project.price,
      discount: project.discount || "0",
      demoUrl: project.demoUrl || project.demo_url || null,
      customFields: project.customFields || project.custom_fields || null,
      createdAt: project.createdAt || project.created_at,
      categories: projectCats,
    };
  }

  async createProject(projectData) {
    const { categoryIds, ...projectFields } = projectData;

    // Ensure techStack is always an array and filter out empty values
    let techStackArray = [];
    if (projectFields.techStack) {
      techStackArray = Array.isArray(projectFields.techStack)
        ? projectFields.techStack.filter(
          (t) => t && typeof t === "string" && t.trim(),
        )
        : typeof projectFields.techStack === "string" &&
          projectFields.techStack.trim()
          ? [projectFields.techStack.trim()]
          : [];
    }

    // Map fields to schema field names (camelCase) - Drizzle will map to snake_case columns
    const projectValues = {
      title: projectFields.title,
      description: projectFields.description,
      imageUrl: projectFields.imageUrl || projectFields.image_url,
      zipUrl: projectFields.zipUrl || projectFields.zip_url,
      techStack: techStackArray.length > 0 ? techStackArray : ["Other"], // Default to ['Other'] if empty
      addons: projectFields.addons || [],
      price:
        typeof projectFields.price === "string"
          ? projectFields.price
          : (projectFields.price || "0").toString(),
      discount: projectFields.discount
        ? typeof projectFields.discount === "string"
          ? projectFields.discount
          : projectFields.discount.toString()
        : "0",
      demoUrl: projectFields.demoUrl || projectFields.demo_url || null,
      customFields:
        projectFields.customFields || projectFields.custom_fields || null,
    };

    // Insert project
    let result;
    try {
      result = await db.insert(projects).values(projectValues).returning();
    } catch (error) {
      console.error("Error inserting project:", error);
      console.error("Project values:", JSON.stringify(projectValues, null, 2));
      throw error;
    }
    const project = result[0];

    // Insert category relationships
    if (categoryIds && Array.isArray(categoryIds) && categoryIds.length > 0) {
      await db.insert(projectCategories).values(
        categoryIds.map((categoryId) => ({
          projectId: project.id,
          categoryId: categoryId,
        })),
      );
    }

    return await this.getProjectById(project.id);
  }

  async updateProject(id, projectData) {
    const { categoryIds, ...projectFields } = projectData;

    // Ensure techStack is always an array and filter out empty values
    if (projectFields.techStack !== undefined) {
      projectFields.techStack = Array.isArray(projectFields.techStack)
        ? projectFields.techStack.filter(
          (t) => t && typeof t === "string" && t.trim(),
        )
        : typeof projectFields.techStack === "string" &&
          projectFields.techStack.trim()
          ? [projectFields.techStack.trim()]
          : [];

      // If techStack is empty after filtering, don't update it (keep existing)
      if (projectFields.techStack.length === 0) {
        delete projectFields.techStack;
      }
    }

    // Ensure price and discount are strings for decimal type if provided
    const updateValues = { ...projectFields };
    if (updateValues.price !== undefined) {
      updateValues.price =
        typeof updateValues.price === "string"
          ? updateValues.price
          : updateValues.price.toString();
    }
    if (updateValues.discount !== undefined) {
      updateValues.discount =
        typeof updateValues.discount === "string"
          ? updateValues.discount
          : updateValues.discount.toString();
    }

    // Update project
    const result = await db
      .update(projects)
      .set(updateValues)
      .where(eq(projects.id, id))
      .returning();

    if (!result[0]) return null;

    // Update category relationships if provided
    if (categoryIds !== undefined) {
      // Delete existing relationships
      await db
        .delete(projectCategories)
        .where(eq(projectCategories.projectId, id));

      // Insert new relationships
      if (Array.isArray(categoryIds) && categoryIds.length > 0) {
        await db.insert(projectCategories).values(
          categoryIds.map((categoryId) => ({
            projectId: id,
            categoryId: categoryId,
          })),
        );
      }
    }

    return await this.getProjectById(id);
  }

  async deleteProject(id) {
    // 1. Remove from carts
    await db.delete(cart).where(eq(cart.projectId, id));

    // 2. Remove related reviews
    await db.delete(reviews).where(eq(reviews.projectId, id));

    // 3. Remove from project categories
    await db.delete(projectCategories).where(eq(projectCategories.projectId, id));

    // 4. Detach from orders (keep the order, but set projectId to null)
    // This preserves order history even if the project is deleted
    await db.update(orders)
      .set({ projectId: null })
      .where(eq(orders.projectId, id));

    // 5. Finally delete the project
    return await db.delete(projects).where(eq(projects.id, id));
  }

  // Category methods
  async getAllCategories() {
    const allCategories = await db
      .select()
      .from(categories)
      .orderBy(desc(categories.priority), asc(categories.name));

    // Organize categories with their subcategories
    const categoriesMap = new Map();
    const rootCategories = [];

    // First pass: create map of all categories
    allCategories.forEach((cat) => {
      const category = {
        id: cat.id,
        name: cat.name,
        description: cat.description,
        priority: cat.priority || 0,
        parentId: cat.parentId || cat.parent_id || null,
        customFields: cat.customFields || cat.custom_fields,
        createdAt: cat.createdAt || cat.created_at,
        subcategories: [],
      };
      categoriesMap.set(cat.id, category);
    });

    // Second pass: organize into hierarchy
    categoriesMap.forEach((category) => {
      if (category.parentId) {
        const parent = categoriesMap.get(category.parentId);
        if (parent) {
          parent.subcategories.push(category);
        } else {
          // Parent not found, treat as root
          rootCategories.push(category);
        }
      } else {
        rootCategories.push(category);
      }
    });

    // Sort subcategories by priority
    categoriesMap.forEach((category) => {
      category.subcategories.sort((a, b) => {
        const priorityA = a.priority || 0;
        const priorityB = b.priority || 0;
        if (priorityA !== priorityB) {
          return priorityB - priorityA;
        }
        return (a.name || "").localeCompare(b.name || "");
      });
    });

    // Return root categories with nested subcategories
    return rootCategories;
  }

  async getCategoryById(id) {
    const result = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id));
    return result[0];
  }

  async getCategoryByName(name) {
    const result = await db
      .select()
      .from(categories)
      .where(eq(categories.name, name));
    return result[0];
  }

  async createCategory(categoryData) {
    const result = await db.insert(categories).values(categoryData).returning();
    return result[0];
  }

  async updateCategory(id, categoryData) {
    const result = await db
      .update(categories)
      .set(categoryData)
      .where(eq(categories.id, id))
      .returning();
    return result[0];
  }

  async deleteCategory(id) {
    // Delete will cascade to projectCategories due to foreign key
    return await db.delete(categories).where(eq(categories.id, id));
  }

  // Get all unique tech stacks from projects
  async getAllTechStacks() {
    try {
      const allProjects = await db
        .select({ techStack: projects.techStack })
        .from(projects);

      // Collect all tech stacks from all projects
      const allTechStacks = new Set();
      allProjects.forEach((project) => {
        const techStackData = project.techStack || project.tech_stack || [];
        if (Array.isArray(techStackData)) {
          techStackData.forEach((tech) => {
            if (tech && typeof tech === "string" && tech.trim()) {
              allTechStacks.add(tech.trim());
            }
          });
        }
      });

      // Convert to sorted array
      return Array.from(allTechStacks).sort();
    } catch (error) {
      console.error("Error getting tech stacks:", error);
      return [];
    }
  }

  // Order methods
  async createOrder(orderData) {
    try {
      const downloadToken = nanoid(32);
      const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now

      // Ensure amount is a string for decimal type
      // Map field names to match Drizzle schema (camelCase)
      const orderValues = {
        userName: orderData.userName,
        email: orderData.email,
        phone: orderData.phone,
        projectId: orderData.projectId,
        items: orderData.items || [],
        amount:
          typeof orderData.amount === "string"
            ? orderData.amount
            : orderData.amount.toString(),
        razorpayOrderId: orderData.razorpayOrderId || null,
        downloadToken,
        tokenExpiry,
        status: "pending",
      };

      // Only include selectedAddons if it's provided and the column exists
      // Try to add selectedAddons, but if column doesn't exist, continue without it
      const selectedAddons = Array.isArray(orderData.selectedAddons)
        ? orderData.selectedAddons
        : [];
      if (selectedAddons.length > 0 || orderData.selectedAddons !== undefined) {
        orderValues.selectedAddons = selectedAddons;
      }

      const result = await db.insert(orders).values(orderValues).returning();

      return result[0];
    } catch (error) {
      console.error("Error creating order:", error);
      console.error("Order data:", orderData);
      console.error("Error details:", {
        code: error.code,
        message: error.message,
        detail: error.detail,
        position: error.position,
        hint: error.hint,
      });

      // If it's a column error (42703 = undefined column), try without selectedAddons
      if (error.code === "42703") {
        console.log(
          "⚠️  Column error detected. Attempting to create order without selectedAddons...",
        );

        // Remove selectedAddons and try again
        const { selectedAddons, ...orderValuesWithoutAddons } = orderValues;

        try {
          const result = await db
            .insert(orders)
            .values(orderValuesWithoutAddons)
            .returning();

          console.log("✅ Order created successfully without selectedAddons");
          return result[0];
        } catch (retryError) {
          console.error("❌ Retry also failed:", retryError);
          throw retryError;
        }
      }

      throw error;
    }
  }

  async getOrderById(id) {
    const result = await db.select().from(orders).where(eq(orders.id, id));
    return result[0];
  }

  async getOrderByRazorpayOrderId(razorpayOrderId) {
    const result = await db
      .select()
      .from(orders)
      .where(eq(orders.razorpayOrderId, razorpayOrderId));
    return result[0];
  }

  async updateOrder(id, orderData) {
    try {
      console.log("Updating order:", id, "with data:", orderData);

      const result = await db
        .update(orders)
        .set(orderData)
        .where(eq(orders.id, id))
        .returning();

      console.log("Order updated successfully:", result[0]);
      return result[0];
    } catch (error) {
      console.error("Error updating order:", error);
      console.error("Order ID:", id);
      console.error("Order data:", orderData);
      console.error("Error details:", {
        code: error.code,
        message: error.message,
        detail: error.detail,
      });
      throw error;
    }
  }

  async getOrderByDownloadToken(token) {
    try {
      const result = await db
        .select()
        .from(orders)
        .where(eq(orders.downloadToken, token))
        .limit(1);

      if (!result[0]) {
        return null;
      }

      const order = result[0];

      // Check if token is expired
      if (order.tokenExpiry && new Date(order.tokenExpiry) < new Date()) {
        console.warn("Download token expired for order:", order.id);
        return null;
      }

      return order;
    } catch (error) {
      console.error("Error fetching order by download token:", error);
      throw error;
    }
  }

  async getAllOrders() {
    try {
      const result = await db
        .select()
        .from(orders)
        .orderBy(desc(orders.createdAt));
      console.log(`Retrieved ${result.length} orders from database`);
      return result;
    } catch (error) {
      console.error("Error fetching all orders:", error);
      throw error;
    }
  }

  // Review methods
  async createReview(reviewData) {
    const result = await db
      .insert(reviews)
      .values({
        ...reviewData,
        status: "pending",
      })
      .returning();
    return result[0];
  }

  async getReviewById(id) {
    const result = await db.select().from(reviews).where(eq(reviews.id, id));
    return result[0];
  }

  async getReviewByOrderId(orderId) {
    const result = await db
      .select()
      .from(reviews)
      .where(eq(reviews.orderId, orderId))
      .limit(1);
    return result[0] || null;
  }

  async getReviewsByProjectId(projectId) {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.projectId, projectId))
      .orderBy(desc(reviews.createdAt));
  }

  async getAllReviews() {
    return await db.select().from(reviews).orderBy(desc(reviews.createdAt));
  }

  async updateReview(id, reviewData) {
    const result = await db
      .update(reviews)
      .set(reviewData)
      .where(eq(reviews.id, id))
      .returning();
    return result[0];
  }

  async deleteReview(id) {
    return await db.delete(reviews).where(eq(reviews.id, id));
  }

  // Units methods
  async getAllUnits() {
    return await db.select().from(units).orderBy(asc(units.name));
  }

  async getUnitById(id) {
    const result = await db.select().from(units).where(eq(units.id, id));
    return result[0];
  }

  async getUnitByName(name) {
    const result = await db.select().from(units).where(eq(units.name, name));
    return result[0];
  }

  async createUnit(unitData) {
    const result = await db.insert(units).values(unitData).returning();
    return result[0];
  }

  async updateUnit(id, unitData) {
    const result = await db
      .update(units)
      .set(unitData)
      .where(eq(units.id, id))
      .returning();
    return result[0];
  }

  async deleteUnit(id) {
    return await db.delete(units).where(eq(units.id, id));
  }

  // Site Settings methods
  async getSiteSettings() {
    const result = await db.select().from(siteSettings).limit(1);
    // If no settings exist, return defaults
    if (!result || result.length === 0) {
      return {
        siteName: "Cockroach Paste Store",
        logoUrl: null,
        faviconUrl: null,
        primaryColor: "#000000",
        secondaryColor: "#ffffff",
        description: "Premium cockroach paste products for your home",
        contactEmail: null,
        contactPhone: null,
        socialLinks: {},
      };
    }
    return result[0];
  }

  async updateSiteSettings(settingsData) {
    // Check if settings exist
    const existing = await db.select().from(siteSettings).limit(1);

    if (existing && existing.length > 0) {
      // Update existing settings
      const result = await db
        .update(siteSettings)
        .set({ ...settingsData, updatedAt: new Date() })
        .where(eq(siteSettings.id, existing[0].id))
        .returning();
      return result[0];
    } else {
      // Create new settings
      const result = await db
        .insert(siteSettings)
        .values(settingsData)
        .returning();
      return result[0];
    }
  }

  // ==================== CUSTOMER METHODS ====================

  async getCustomerByEmail(email) {
    const result = await db
      .select()
      .from(customers)
      .where(eq(customers.email, email));
    return result[0];
  }

  async getCustomerByPhone(phone) {
    const result = await db
      .select()
      .from(customers)
      .where(eq(customers.phone, phone));
    return result[0];
  }

  async getCustomerByGoogleId(googleId) {
    const result = await db
      .select()
      .from(customers)
      .where(eq(customers.googleId, googleId));
    return result[0];
  }

  async createCustomer(customerData) {
    const result = await db.insert(customers).values(customerData).returning();
    return result[0];
  }

  async updateCustomer(id, customerData) {
    const result = await db
      .update(customers)
      .set(customerData)
      .where(eq(customers.id, id))
      .returning();
    return result[0];
  }

  async updateCustomerLastLogin(id) {
    await db
      .update(customers)
      .set({ lastLoginAt: new Date() })
      .where(eq(customers.id, id));
  }

  // ==================== CUSTOMER ADDRESS METHODS ====================

  async getCustomerAddresses(customerId) {
    return await db
      .select()
      .from(customerAddresses)
      .where(eq(customerAddresses.customerId, customerId))
      .orderBy(
        desc(customerAddresses.isDefault),
        desc(customerAddresses.createdAt),
      );
  }

  async getAddressById(id) {
    const result = await db
      .select()
      .from(customerAddresses)
      .where(eq(customerAddresses.id, id));
    return result[0];
  }

  async createAddress(addressData) {
    // If this is set as default, unset all other default addresses for this customer
    if (addressData.isDefault === 1) {
      await db
        .update(customerAddresses)
        .set({ isDefault: 0 })
        .where(eq(customerAddresses.customerId, addressData.customerId));
    }

    const result = await db
      .insert(customerAddresses)
      .values(addressData)
      .returning();
    return result[0];
  }

  async updateAddress(id, addressData) {
    // If this is set as default, unset all other default addresses for this customer
    if (addressData.isDefault === 1) {
      const address = await this.getAddressById(id);
      if (address) {
        await db
          .update(customerAddresses)
          .set({ isDefault: 0 })
          .where(eq(customerAddresses.customerId, address.customerId));
      }
    }

    const result = await db
      .update(customerAddresses)
      .set({ ...addressData, updatedAt: new Date() })
      .where(eq(customerAddresses.id, id))
      .returning();
    return result[0];
  }

  async deleteAddress(id) {
    await db.delete(customerAddresses).where(eq(customerAddresses.id, id));
  }

  // ==================== CART METHODS ====================

  async getCart(customerId) {
    const cartItems = await db
      .select()
      .from(cart)
      .where(eq(cart.customerId, customerId))
      .orderBy(desc(cart.createdAt));

    // Fetch project details for each cart item
    const cartWithProducts = await Promise.all(
      cartItems.map(async (item) => {
        const project = await this.getProjectById(item.projectId);
        return {
          ...item,
          project,
        };
      }),
    );

    return cartWithProducts;
  }

  async getCartItemById(id) {
    const result = await db.select().from(cart).where(eq(cart.id, id));
    return result[0];
  }

  async addToCart(cartData) {
    // Check if item already exists in cart
    const existing = await db
      .select()
      .from(cart)
      .where(
        and(
          eq(cart.customerId, cartData.customerId),
          eq(cart.projectId, cartData.projectId),
          sql`${cart.quantityOption}::text = ${JSON.stringify(cartData.quantityOption)}::text`,
        ),
      );

    if (existing.length > 0) {
      // Update quantity
      const newQuantity = existing[0].quantity + (cartData.quantity || 1);
      return await this.updateCartItem(existing[0].id, {
        quantity: newQuantity,
        updatedAt: new Date(),
      });
    }

    // Add new item
    const result = await db.insert(cart).values(cartData).returning();
    return result[0];
  }

  async updateCartItem(id, cartData) {
    const result = await db
      .update(cart)
      .set({ ...cartData, updatedAt: new Date() })
      .where(eq(cart.id, id))
      .returning();
    return result[0];
  }

  async deleteCartItem(id) {
    await db.delete(cart).where(eq(cart.id, id));
  }

  async clearCart(customerId) {
    await db.delete(cart).where(eq(cart.customerId, customerId));
  }

  async getCartCount(customerId) {
    const result = await db
      .select({ count: sql`count(*)` })
      .from(cart)
      .where(eq(cart.customerId, customerId));
    return parseInt(result[0]?.count || 0);
  }

  // ==================== CUSTOMER SESSION METHODS ====================

  async createSession(sessionData) {
    const result = await db
      .insert(customerSessions)
      .values(sessionData)
      .returning();
    return result[0];
  }

  async getSessionByToken(token) {
    const result = await db
      .select()
      .from(customerSessions)
      .where(eq(customerSessions.token, token));
    return result[0];
  }

  async deleteSession(token) {
    await db.delete(customerSessions).where(eq(customerSessions.token, token));
  }

  async deleteExpiredSessions() {
    await db
      .delete(customerSessions)
      .where(lte(customerSessions.expiresAt, new Date()));
  }

  // ==================== OTP METHODS ====================

  async createOTP(otpData) {
    const result = await db
      .insert(otpVerifications)
      .values(otpData)
      .returning();
    return result[0];
  }

  async getOTP(identifier, otp) {
    const result = await db
      .select()
      .from(otpVerifications)
      .where(
        and(
          eq(otpVerifications.identifier, identifier),
          eq(otpVerifications.otp, otp),
          eq(otpVerifications.verified, 0),
          gte(otpVerifications.expiresAt, new Date()),
        ),
      );
    return result[0];
  }

  async markOTPAsVerified(id) {
    await db
      .update(otpVerifications)
      .set({ verified: 1 })
      .where(eq(otpVerifications.id, id));
  }

  async deleteExpiredOTPs() {
    await db
      .delete(otpVerifications)
      .where(lte(otpVerifications.expiresAt, new Date()));
  }
}

export const storage = new DbStorage();
