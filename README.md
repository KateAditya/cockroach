# ProjectMart

ProjectMart is a digital marketplace for selling software projects, templates, and code snippets. It allows users to browse, purchase, and download digital products.

## Features

- Browse and search projects by category, price, and tech stack
- Secure payment processing with Razorpay
- Email delivery of download links
- Admin dashboard for managing projects and orders
- Google Drive integration for project storage

## Tech Stack

- **Frontend**: React, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT
- **Payment**: Razorpay
- **Email**: Nodemailer

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- Razorpay account for payment processing
- Email account for sending download links

### Installation

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Create a `.env` file in the root directory with the following variables (see `.env.example` for reference):
   ```
   DATABASE_URL=postgres://username:password@localhost:5432/projectmart
   JWT_SECRET=your_jwt_secret_key
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   EMAIL_SERVICE=gmail
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_email_app_password
   FRONTEND_URL=http://localhost:5173
   PORT=3000
   ```
4. Initialize the database:
   ```
   npx drizzle-kit push
   ```

### Running the Application

1. Start the backend server:
   ```
   npm run server
   ```
2. In a separate terminal, start the frontend development server:
   ```
   npm run dev
   ```
3. Access the application at `http://localhost:5173`

### Admin Access

To access the admin dashboard:
1. Navigate to `/admin/login`
2. Use the default admin credentials:
   - Username: admin
   - Password: admin123

## Development

### Project Structure

- `/server` - Backend Express.js server
- `/src` - Frontend React application
- `/shared` - Shared code between frontend and backend
- `/public` - Static assets

### Scripts

- `npm run dev` - Start the frontend development server
- `npm run server` - Start the backend server
- `npm run build` - Build the frontend for production
- `npm run start` - Start the production server

## License

This project is licensed under the MIT License.