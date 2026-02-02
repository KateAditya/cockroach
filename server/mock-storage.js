// Mock storage implementation for development
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";

// Mock data
const mockUsers = [
  {
    id: "1",
    username: "admin",
    password: "$2b$10$w2/qX04VR5rMNlhITok1JOEzB7I8PZLYN3kFHNwNB46eDLAcnSMQK", // admin123
    role: "admin",
  }
];

const mockProjects = [
  {
    id: "1",
    title: "E-commerce Platform",
    description: "A complete e-commerce solution with product management, cart, and checkout.",
    price: 199.99,
    categoryId: "1",
    techStack: ["React", "Node.js", "MongoDB"],
    features: ["User authentication", "Product management", "Shopping cart", "Payment integration"],
    demoUrl: "https://demo-ecommerce.example.com",
    thumbnailUrl: "https://placehold.co/600x400?text=E-commerce",
    previewImages: ["https://placehold.co/600x400?text=Preview1", "https://placehold.co/600x400?text=Preview2"],
    downloadUrl: "https://example.com/download/ecommerce.zip",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Portfolio Template",
    description: "Professional portfolio template for developers and designers.",
    price: 49.99,
    categoryId: "2",
    techStack: ["HTML", "CSS", "JavaScript"],
    features: ["Responsive design", "Project showcase", "Contact form", "Blog section"],
    demoUrl: "https://demo-portfolio.example.com",
    thumbnailUrl: "https://placehold.co/600x400?text=Portfolio",
    previewImages: ["https://placehold.co/600x400?text=Preview1", "https://placehold.co/600x400?text=Preview2"],
    downloadUrl: "https://example.com/download/portfolio.zip",
    createdAt: new Date().toISOString(),
  }
];

const mockCategories = [
  {
    id: "1",
    name: "Web Applications",
    description: "Complete web applications with frontend and backend",
    icon: "globe",
  },
  {
    id: "2",
    name: "Templates",
    description: "Ready-to-use templates for various purposes",
    icon: "layout",
  },
  {
    id: "3",
    name: "Components",
    description: "Reusable UI components for web development",
    icon: "box",
  }
];

const mockOrders = [];

// Helper function to generate download token
const generateDownloadToken = () => nanoid(32);

class MockStorage {
  // User methods
  async getUserById(id) {
    return mockUsers.find(user => user.id === id);
  }

  async getUserByUsername(username) {
    return mockUsers.find(user => user.username === username);
  }

  async createUser(userData) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const newUser = {
      id: nanoid(),
      username: userData.username,
      password: hashedPassword,
      role: userData.role || "admin",
    };
    mockUsers.push(newUser);
    return newUser;
  }

  // Project methods
  async getAllProjects(filters = {}) {
    let filteredProjects = [...mockProjects];
    
    if (filters.categoryId) {
      filteredProjects = filteredProjects.filter(p => p.categoryId === filters.categoryId);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredProjects = filteredProjects.filter(p => 
        p.title.toLowerCase().includes(searchLower) || 
        p.description.toLowerCase().includes(searchLower)
      );
    }
    
    if (filters.minPrice) {
      filteredProjects = filteredProjects.filter(p => p.price >= Number(filters.minPrice));
    }
    
    if (filters.maxPrice) {
      filteredProjects = filteredProjects.filter(p => p.price <= Number(filters.maxPrice));
    }
    
    if (filters.techStack && filters.techStack.length > 0) {
      filteredProjects = filteredProjects.filter(p => 
        filters.techStack.some(tech => p.techStack.includes(tech))
      );
    }
    
    return filteredProjects;
  }

  async getProjectById(id) {
    return mockProjects.find(project => project.id === id);
  }

  async createProject(projectData) {
    const newProject = {
      id: nanoid(),
      ...projectData,
      createdAt: new Date().toISOString()
    };
    mockProjects.push(newProject);
    return newProject;
  }

  async updateProject(id, projectData) {
    const index = mockProjects.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    mockProjects[index] = { ...mockProjects[index], ...projectData };
    return mockProjects[index];
  }

  async deleteProject(id) {
    const index = mockProjects.findIndex(p => p.id === id);
    if (index === -1) return false;
    
    mockProjects.splice(index, 1);
    return true;
  }

  // Category methods
  async getAllCategories() {
    return mockCategories;
  }

  async getCategoryById(id) {
    return mockCategories.find(category => category.id === id);
  }

  async createCategory(categoryData) {
    const newCategory = {
      id: nanoid(),
      ...categoryData
    };
    mockCategories.push(newCategory);
    return newCategory;
  }

  async updateCategory(id, categoryData) {
    const index = mockCategories.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    mockCategories[index] = { ...mockCategories[index], ...categoryData };
    return mockCategories[index];
  }

  async deleteCategory(id) {
    const index = mockCategories.findIndex(c => c.id === id);
    if (index === -1) return false;
    
    mockCategories.splice(index, 1);
    return true;
  }

  // Order methods
  async createOrder(orderData) {
    const downloadToken = generateDownloadToken();
    const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

    const newOrder = {
      id: nanoid(),
      ...orderData,
      downloadToken,
      tokenExpiry,
      createdAt: new Date().toISOString()
    };
    mockOrders.push(newOrder);
    return newOrder;
  }

  async getOrderById(id) {
    return mockOrders.find(order => order.id === id);
  }

  async getOrderByRazorpayOrderId(razorpayOrderId) {
    return mockOrders.find(order => order.razorpayOrderId === razorpayOrderId);
  }

  async getOrderByDownloadToken(token) {
    const now = new Date();
    return mockOrders.find(order => 
      order.downloadToken === token && 
      new Date(order.tokenExpiry) > now
    );
  }

  async getOrdersByUserId(userId) {
    return mockOrders.filter(order => order.userId === userId);
  }

  async getAllOrders() {
    return mockOrders;
  }

  async updateOrder(id, orderData) {
    const index = mockOrders.findIndex(o => o.id === id);
    if (index === -1) return null;
    
    mockOrders[index] = { ...mockOrders[index], ...orderData };
    return mockOrders[index];
  }

  // Dashboard stats
  async getDashboardStats() {
    return {
      totalProjects: mockProjects.length,
      totalCategories: mockCategories.length,
      totalOrders: mockOrders.length,
      totalRevenue: mockOrders.reduce((sum, order) => sum + order.amount, 0),
      recentOrders: mockOrders.slice(-5),
      recentProjects: mockProjects.slice(-5)
    };
  }
}

export const storage = new MockStorage();