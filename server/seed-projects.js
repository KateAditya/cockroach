import dotenv from "dotenv";
import { storage } from "./storage.js";

dotenv.config();

// Sample projects data with addons
const sampleProjects = [
  {
    title: "E-Commerce Platform - React & Node.js",
    description: "A complete full-stack e-commerce solution with product management, shopping cart, payment integration, and admin dashboard. Built with React, Node.js, Express, and MongoDB. Features include user authentication, product search, order management, and real-time inventory tracking.",
    imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1A2B3C4D5E6F7G8H9I0J/view?usp=sharing",
    techStack: ["React", "Node.js", "Express", "MongoDB", "JWT", "Stripe"],
    price: "299.99",
    discount: "10",
    addons: [
      {
        name: "Admin Dashboard Extension",
        price: "49.99",
        fileUrl: "https://drive.google.com/file/d/1B2C3D4E5F6G7H8I9J0K/view?usp=sharing",
        description: "Advanced admin dashboard with analytics, user management, and reporting features."
      },
      {
        name: "Mobile App (React Native)",
        price: "99.99",
        fileUrl: "https://drive.google.com/file/d/1C2D3E4F5G6H7I8J9K0L/view?usp=sharing",
        description: "Complete React Native mobile app for iOS and Android with push notifications."
      },
      {
        name: "Payment Gateway Integration",
        price: "39.99",
        fileUrl: "https://drive.google.com/file/d/1D2E3F4G5H6I7J8K9L0M/view?usp=sharing",
        description: "Additional payment gateways: PayPal, Razorpay, and cryptocurrency support."
      },
      {
        name: "Advanced Analytics",
        price: "59.99",
        fileUrl: "https://drive.google.com/file/d/1E2F3G4H5I6J7K8L9M0N/view?usp=sharing",
        description: "Comprehensive analytics dashboard with sales reports, customer insights, and revenue tracking."
      }
    ],
    categoryIds: []
  },
  {
    title: "Social Media Dashboard - Vue.js",
    description: "Modern social media management dashboard built with Vue.js 3, TypeScript, and Vite. Manage multiple social accounts, schedule posts, track engagement metrics, and analyze performance. Includes dark mode, responsive design, and real-time updates.",
    imageUrl: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1F2G3H4I5J6K7L8M9N0O/view?usp=sharing",
    techStack: ["Vue.js", "TypeScript", "Vite", "Pinia", "Tailwind CSS"],
    price: "199.99",
    discount: "15",
    addons: [
      {
        name: "Instagram API Integration",
        price: "29.99",
        fileUrl: "https://drive.google.com/file/d/1G2H3I4J5K6L7M8N9O0P/view?usp=sharing",
        description: "Full Instagram API integration for posting, stories, and insights."
      },
      {
        name: "AI Content Generator",
        price: "79.99",
        fileUrl: "https://drive.google.com/file/d/1H2I3J4K5L6M7N8O9P0Q/view?usp=sharing",
        description: "AI-powered content generation for posts, captions, and hashtags using GPT integration."
      },
      {
        name: "Team Collaboration Tools",
        price: "49.99",
        fileUrl: "https://drive.google.com/file/d/1I2J3K4L5M6N7O8P9Q0R/view?usp=sharing",
        description: "Team workspace with role-based permissions, comments, and approval workflows."
      }
    ],
    categoryIds: []
  },
  {
    title: "Task Management System - Angular",
    description: "Enterprise-grade task and project management system built with Angular 17, RxJS, and NgRx. Features include Kanban boards, Gantt charts, time tracking, team collaboration, file sharing, and comprehensive reporting. Perfect for teams and agencies.",
    imageUrl: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1J2K3L4M5N6O7P8Q9R0S/view?usp=sharing",
    techStack: ["Angular", "TypeScript", "RxJS", "NgRx", "Material UI", "Firebase"],
    price: "249.99",
    discount: "5",
    addons: [
      {
        name: "Time Tracking Module",
        price: "34.99",
        fileUrl: "https://drive.google.com/file/d/1K2L3M4N5O6P7Q8R9S0T/view?usp=sharing",
        description: "Advanced time tracking with timesheets, billable hours, and client invoicing."
      },
      {
        name: "Gantt Chart Pro",
        price: "44.99",
        fileUrl: "https://drive.google.com/file/d/1L2M3N4O5P6Q7R8S9T0U/view?usp=sharing",
        description: "Interactive Gantt charts with dependencies, milestones, and resource allocation."
      }
    ],
    categoryIds: []
  },
  {
    title: "Blog Platform - Next.js & Prisma",
    description: "Modern, SEO-optimized blog platform built with Next.js 14, Prisma ORM, and PostgreSQL. Features include markdown support, syntax highlighting, comment system, newsletter integration, RSS feeds, and full admin panel. Perfect for content creators and developers.",
    imageUrl: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1M2N3O4P5Q6R7S8T9U0V/view?usp=sharing",
    techStack: ["Next.js", "React", "Prisma", "PostgreSQL", "TypeScript", "Tailwind CSS"],
    price: "179.99",
    discount: "20",
    addons: [
      {
        name: "Email Newsletter System",
        price: "39.99",
        fileUrl: "https://drive.google.com/file/d/1N2O3P4Q5R6S7T8U9V0W/view?usp=sharing",
        description: "Complete newsletter system with subscriber management and email templates."
      },
      {
        name: "Advanced SEO Tools",
        price: "29.99",
        fileUrl: "https://drive.google.com/file/d/1O2P3Q4R5S6T7U8V9W0X/view?usp=sharing",
        description: "SEO optimization tools including sitemap generator, meta tag manager, and analytics."
      },
      {
        name: "Multi-language Support",
        price: "54.99",
        fileUrl: "https://drive.google.com/file/d/1P2Q3R4S5T6U7V8W9X0Y/view?usp=sharing",
        description: "i18n support for multiple languages with translation management system."
      },
      {
        name: "Premium Themes Pack",
        price: "69.99",
        fileUrl: "https://drive.google.com/file/d/1Q2R3S4T5U6V7W8X9Y0Z/view?usp=sharing",
        description: "Collection of 10 premium blog themes with customizable layouts and color schemes."
      },
      {
        name: "Analytics Dashboard",
        price: "44.99",
        fileUrl: "https://drive.google.com/file/d/1R2S3T4U5V6W7X8Y9Z0A/view?usp=sharing",
        description: "Advanced analytics dashboard with visitor tracking, popular posts, and engagement metrics."
      }
    ],
    categoryIds: []
  },
  {
    title: "Real Estate Listing Platform",
    description: "Complete real estate listing platform with property search, map integration, virtual tours, and agent management. Built with React, Node.js, and MongoDB. Features include advanced filters, saved searches, property comparisons, and lead management system.",
    imageUrl: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1S2T3U4V5W6X7Y8Z9A0B/view?usp=sharing",
    techStack: ["React", "Node.js", "MongoDB", "Google Maps API", "Stripe"],
    price: "349.99",
    discount: "0",
    addons: [
      {
        name: "Virtual Tour Integration",
        price: "89.99",
        fileUrl: "https://drive.google.com/file/d/1T2U3V4W5X6Y7Z8A9B0C/view?usp=sharing",
        description: "360-degree virtual tour integration with Matterport and 3D walkthrough support."
      },
      {
        name: "CRM for Agents",
        price: "79.99",
        fileUrl: "https://drive.google.com/file/d/1U2V3W4X5Y6Z7A8B9C0D/view?usp=sharing",
        description: "Customer relationship management system for real estate agents with lead tracking."
      },
      {
        name: "Mortgage Calculator",
        price: "24.99",
        fileUrl: "https://drive.google.com/file/d/1V2W3X4Y5Z6A7B8C9D0E/view?usp=sharing",
        description: "Advanced mortgage calculator with amortization schedules and payment comparisons."
      }
    ],
    categoryIds: []
  },
  {
    title: "Food Delivery App - Full Stack",
    description: "Complete food delivery application with restaurant management, order tracking, payment processing, and delivery driver app. Built with React Native for mobile, React for web admin, and Node.js backend. Includes real-time order tracking and push notifications.",
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1W2X3Y4Z5A6B7C8D9E0F/view?usp=sharing",
    techStack: ["React Native", "React", "Node.js", "MongoDB", "Socket.io", "Firebase"],
    price: "399.99",
    discount: "12",
    addons: [
      {
        name: "Driver App (iOS & Android)",
        price: "99.99",
        fileUrl: "https://drive.google.com/file/d/1X2Y3Z4A5B6C7D8E9F0G/view?usp=sharing",
        description: "Complete delivery driver mobile app with GPS tracking and route optimization."
      },
      {
        name: "Restaurant POS Integration",
        price: "149.99",
        fileUrl: "https://drive.google.com/file/d/1Y2Z3A4B5C6D7E8F9G0H/view?usp=sharing",
        description: "Point of sale system integration for restaurant order management and inventory."
      },
      {
        name: "Loyalty Program System",
        price: "49.99",
        fileUrl: "https://drive.google.com/file/d/1Z2A3B4C5D6E7F8G9H0I/view?usp=sharing",
        description: "Customer loyalty program with points, rewards, and referral system."
      },
      {
        name: "Multi-restaurant Marketplace",
        price: "199.99",
        fileUrl: "https://drive.google.com/file/d/1A2B3C4D5E6F7G8H9I0J/view?usp=sharing",
        description: "Marketplace mode supporting multiple restaurants with commission management."
      }
    ],
    categoryIds: []
  },
  {
    title: "Learning Management System (LMS)",
    description: "Comprehensive learning management system for online courses, quizzes, and certifications. Built with Laravel and Vue.js. Features include video streaming, progress tracking, certificates, discussion forums, and payment integration for course sales.",
    imageUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1B2C3D4E5F6G7H8I9J0K/view?usp=sharing",
    techStack: ["Laravel", "Vue.js", "MySQL", "Vimeo API", "Stripe"],
    price: "279.99",
    discount: "8",
    addons: [
      {
        name: "Live Class Integration",
        price: "69.99",
        fileUrl: "https://drive.google.com/file/d/1C2D3E4F5G6H7I8J9K0L/view?usp=sharing",
        description: "Live video classes with Zoom and Google Meet integration for real-time teaching."
      },
      {
        name: "Certificate Generator",
        price: "34.99",
        fileUrl: "https://drive.google.com/file/d/1D2E3F4G5H6I7J8K9L0M/view?usp=sharing",
        description: "Automated certificate generation with custom templates and digital signatures."
      },
      {
        name: "Gamification System",
        price: "59.99",
        fileUrl: "https://drive.google.com/file/d/1E2F3G4H5I6J7K8L9M0N/view?usp=sharing",
        description: "Gamification features including badges, leaderboards, and achievement system."
      }
    ],
    categoryIds: []
  },
  {
    title: "Hospital Management System",
    description: "Complete hospital management system with patient records, appointment scheduling, billing, pharmacy management, and staff management. Built with PHP, MySQL, and Bootstrap. Includes modules for doctors, nurses, receptionists, and administrators.",
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1F2G3H4I5J6K7L8M9N0O/view?usp=sharing",
    techStack: ["PHP", "MySQL", "Bootstrap", "jQuery", "Chart.js"],
    price: "449.99",
    discount: "0",
    addons: [
      {
        name: "Telemedicine Module",
        price: "129.99",
        fileUrl: "https://drive.google.com/file/d/1G2H3I4J5K6L7M8N9O0P/view?usp=sharing",
        description: "Video consultation system for remote patient consultations and telemedicine."
      },
      {
        name: "Lab Management System",
        price: "89.99",
        fileUrl: "https://drive.google.com/file/d/1H2I3J4K5L6M7N8O9P0Q/view?usp=sharing",
        description: "Laboratory management with test ordering, results tracking, and report generation."
      },
      {
        name: "Pharmacy Inventory",
        price: "64.99",
        fileUrl: "https://drive.google.com/file/d/1I2J3K4L5M6N7O8P9Q0R/view?usp=sharing",
        description: "Complete pharmacy inventory management with stock alerts and expiry tracking."
      },
      {
        name: "Billing & Insurance",
        price: "99.99",
        fileUrl: "https://drive.google.com/file/d/1J2K3L4M5N6O7P8Q9R0S/view?usp=sharing",
        description: "Advanced billing system with insurance claim processing and payment tracking."
      },
      {
        name: "Mobile App for Patients",
        price: "149.99",
        fileUrl: "https://drive.google.com/file/d/1K2L3M4N5O6P7Q8R9S0T/view?usp=sharing",
        description: "Patient mobile app for appointment booking, prescription viewing, and bill payment."
      },
      {
        name: "Analytics & Reporting",
        price: "79.99",
        fileUrl: "https://drive.google.com/file/d/1L2M3N4O5P6Q7R8S9T0U/view?usp=sharing",
        description: "Comprehensive analytics dashboard with hospital performance metrics and reports."
      }
    ],
    categoryIds: []
  },
  {
    title: "Fitness Tracking App",
    description: "Complete fitness and workout tracking application with exercise library, workout plans, progress tracking, and social features. Built with Flutter for cross-platform mobile and Node.js backend. Includes calorie tracking, step counter, and nutrition logging.",
    imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1M2N3O4P5Q6R7S8T9U0V/view?usp=sharing",
    techStack: ["Flutter", "Dart", "Node.js", "MongoDB", "Firebase", "HealthKit"],
    price: "229.99",
    discount: "15",
    addons: [
      {
        name: "Wearable Device Integration",
        price: "49.99",
        fileUrl: "https://drive.google.com/file/d/1N2O3P4Q5R6S7T8U9V0W/view?usp=sharing",
        description: "Integration with Fitbit, Apple Watch, Garmin, and other wearable fitness devices."
      },
      {
        name: "Personal Trainer Features",
        price: "79.99",
        fileUrl: "https://drive.google.com/file/d/1O2P3Q4R5S6T7U8V9W0X/view?usp=sharing",
        description: "Personal trainer module with client management and custom workout plan creation."
      },
      {
        name: "Nutrition Database",
        price: "34.99",
        fileUrl: "https://drive.google.com/file/d/1P2Q3R4S5T6U7V8W9X0Y/view?usp=sharing",
        description: "Comprehensive nutrition database with barcode scanner and meal planning tools."
      }
    ],
    categoryIds: []
  },
  {
    title: "Cryptocurrency Trading Dashboard",
    description: "Advanced cryptocurrency trading dashboard with real-time price tracking, portfolio management, trading signals, and exchange integration. Built with React, TypeScript, and WebSocket for real-time updates. Supports multiple exchanges including Binance, Coinbase, and Kraken.",
    imageUrl: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=600&fit=crop",
    zipUrl: "https://drive.google.com/file/d/1Q2R3S4T5U6V7W8X9Y0Z/view?usp=sharing",
    techStack: ["React", "TypeScript", "Node.js", "WebSocket", "Chart.js", "PostgreSQL"],
    price: "319.99",
    discount: "10",
    addons: [
      {
        name: "Trading Bot Integration",
        price: "149.99",
        fileUrl: "https://drive.google.com/file/d/1R2S3T4U5V6W7X8Y9Z0A/view?usp=sharing",
        description: "Automated trading bot with strategy builder and backtesting capabilities."
      },
      {
        name: "Advanced Charting Tools",
        price: "59.99",
        fileUrl: "https://drive.google.com/file/d/1S2T3U4V5W6X7Y8Z9A0B/view?usp=sharing",
        description: "Professional trading charts with technical indicators and drawing tools."
      },
      {
        name: "Portfolio Analytics Pro",
        price: "44.99",
        fileUrl: "https://drive.google.com/file/d/1T2U3V4W5X6Y7Z8A9B0C/view?usp=sharing",
        description: "Advanced portfolio analytics with P&L tracking, tax reporting, and performance metrics."
      },
      {
        name: "Mobile Trading App",
        price: "99.99",
        fileUrl: "https://drive.google.com/file/d/1U2V3W4X5Y6Z7A8B9C0D/view?usp=sharing",
        description: "Native mobile app for iOS and Android with push notifications and quick trading."
      }
    ],
    categoryIds: []
  }
];

async function seedProjects() {
  try {
    console.log("🌱 Starting to seed projects...\n");

    for (let i = 0; i < sampleProjects.length; i++) {
      const project = sampleProjects[i];
      console.log(`Creating project ${i + 1}/10: ${project.title}`);
      
      try {
        const createdProject = await storage.createProject(project);
        console.log(`✅ Created: ${createdProject.title} (ID: ${createdProject.id})`);
        console.log(`   - Price: $${project.price} (Discount: ${project.discount}%)`);
        console.log(`   - Tech Stack: ${project.techStack.join(", ")}`);
        console.log(`   - Addons: ${project.addons.length}`);
        console.log("");
      } catch (error) {
        console.error(`❌ Error creating project "${project.title}":`, error.message);
        if (error.code === '23505') {
          console.log(`   ⚠️  Project might already exist, skipping...`);
        }
        console.log("");
      }
    }

    console.log("✨ Seeding completed!");
    console.log(`📊 Total projects processed: ${sampleProjects.length}`);
    
    // Get all projects to verify
    const allProjects = await storage.getAllProjects();
    console.log(`\n📦 Total projects in database: ${allProjects.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Fatal error during seeding:", error);
    process.exit(1);
  }
}

// Run the seeding
seedProjects();

