# 🚀 Professional Blog Platform

A modern, full-stack blog platform built with Next.js 14, featuring server-side rendering, robust authentication, and a comprehensive content management system. This platform combines the reliability of PostgreSQL for user management with the flexibility of MongoDB for content storage.

## ✨ Key Features

### 🔐 **Authentication & Authorization**
- **JWT-based Authentication** - Secure token-based authentication with HTTP-only cookies
- **Role-Based Access Control** - Three distinct user roles with granular permissions
- **Session Management** - Persistent sessions with automatic expiration
- **Password Security** - bcrypt hashing with salt rounds
- **Protected Routes** - Middleware-based route protection

### 👥 **User Management**
- **Multi-Role System**:
  - **Admin**: Full system access, user management, analytics
  - **Author**: Content creation, post management, author dashboard
  - **Reader**: Profile management, commenting, content consumption
- **User Profiles** - Customizable user profiles with avatars
- **Registration & Login** - Secure user registration and authentication
- **Password Recovery** - Email-based password reset (extensible)

### 📝 **Content Management**
- **Rich Post Editor** - Full-featured post creation and editing
- **Media Upload** - Image and video upload with optimization
- **Tag System** - Flexible content categorization
- **SEO Optimization** - Meta descriptions, slugs, and search optimization
- **Draft System** - Save drafts and publish when ready
- **Content Scheduling** - Schedule posts for future publication

### 🎨 **User Interface**
- **Modern Design** - Clean, professional interface using shadcn/ui
- **Responsive Layout** - Mobile-first design that works on all devices
- **Dark/Light Mode** - Theme switching capability
- **Interactive Components** - Rich UI components with animations
- **Performance Optimized** - Critical CSS, font optimization, and lazy loading

### 📊 **Admin Dashboard**
- **Analytics Dashboard** - Comprehensive site analytics and metrics
- **User Management** - Create, edit, and manage user accounts
- **Content Moderation** - Review and moderate user-generated content
- **System Settings** - Configure platform settings and preferences
- **Newsletter Management** - Email subscription management
- **Role Management** - Assign and manage user roles

### 🔍 **Search & Discovery**
- **Full-Text Search** - Search across posts, titles, and content
- **Tag Filtering** - Filter content by tags and categories
- **Author Pages** - Dedicated pages for each author
- **Related Posts** - Smart content recommendations
- **Archive Pages** - Browse content by date and category

### 💬 **Community Features**
- **Comment System** - Threaded comments with moderation
- **Like System** - Post engagement tracking
- **Social Sharing** - Share posts across social platforms
- **Newsletter Signup** - Email subscription system
- **User Engagement** - Track views, likes, and interactions

### 🛠️ **Developer Experience**
- **TypeScript** - Full type safety throughout the application
- **Modern Stack** - Next.js 14 with App Router
- **Component Library** - Reusable UI components
- **API Routes** - RESTful API endpoints
- **Database Migrations** - Automated database setup
- **Error Handling** - Comprehensive error boundaries
- **Testing Ready** - Structure ready for unit and integration tests

## 🏗️ Architecture

### **Technology Stack**
- **Framework**: Next.js 14 with App Router (latest features)
- **Runtime**: React 18 with concurrent features and automatic batching
- **Language**: TypeScript with strict mode and custom type definitions
- **Styling**: Tailwind CSS with custom design system and CSS variables
- **UI Components**: shadcn/ui - Radix UI primitives with Tailwind styling
- **State Management**: TanStack Query for server state, Zustand for client state
- **Forms**: React Hook Form with Zod schema validation and error handling
- **Icons**: Lucide React with 2000+ customizable icons
- **Charts**: Recharts with responsive charts and animations
- **HTTP Client**: Axios with interceptors for API calls
- **Notifications**: Sonner for toast notifications
- **Date Handling**: date-fns for date manipulation and formatting
- **Build Tool**: Turbopack for fast development builds

### **Database Architecture**
- **PostgreSQL**: Handles user authentication, sessions, and user profiles with ACID transactions
- **MongoDB**: Stores blog posts, comments, tags, and media metadata with flexible schemas
- **Why Dual Database?**:
  - **Reliability**: PostgreSQL ensures data consistency for critical user operations
  - **Flexibility**: MongoDB allows dynamic content structures without migrations
  - **Performance**: Each database optimized for its specific workload
  - **Scalability**: Can scale each database independently based on needs

### **Next.js 14 Features We Use**
- **App Router**: File-based routing with nested layouts and loading states
- **Server Components**: Default for better performance and SEO
- **Client Components**: Used sparingly for interactive features only
- **Middleware**: Route protection and request processing at the edge
- **API Routes**: RESTful endpoints with edge runtime support
- **Image Optimization**: Automatic WebP/AVIF conversion and CDN delivery
- **Font Optimization**: Self-hosted fonts with preload and fallback strategies
- **Metadata API**: Dynamic meta tags for SEO optimization
- **Streaming**: Progressive page rendering for better perceived performance
- **Parallel Routes**: Independent loading of page sections

### **Security Features**
- **HTTP-Only Cookies** - JWT tokens stored securely to prevent XSS attacks
- **CSRF Protection** - Request validation with origin and referer checking
- **Input Sanitization** - All user inputs validated and sanitized before processing
- **SQL Injection Prevention** - Parameterized queries and prepared statements
- **Rate Limiting** - API endpoints protected with configurable rate limiting
- **Role-Based Access Control** - Middleware validates permissions on every request
- **Password Security** - bcrypt hashing with configurable salt rounds (12 rounds)
- **Session Management** - Automatic expiration and secure token handling
- **CORS Configuration** - Properly configured cross-origin resource sharing
- **Content Security Policy** - XSS protection headers and policies
- **Secure Headers** - Helmet.js security headers implementation
- **Environment Variables** - Sensitive data stored securely outside codebase

### **Performance Optimizations**
- **Server-Side Rendering (SSR)** - All pages rendered on server for SEO
- **Static Site Generation (SSG)** - Blog posts pre-rendered at build time
- **Incremental Static Regeneration (ISR)** - Posts revalidated in background
- **Image Optimization** - Next.js Image component with WebP/AVIF support
- **Font Optimization** - Google Fonts with display: swap and fallbacks
- **Code Splitting** - Automatic route-based and component-based splitting
- **API Route Caching** - Response caching with revalidation strategies
- **Database Query Optimization** - Indexed queries and connection pooling
- **Edge Runtime** - API routes run on Vercel's edge network
- **Bundle Analysis** - Webpack bundle analyzer for optimization insights

### **Why These Technologies?**

I chose this stack after careful consideration of the requirements:

- **Next.js 14** - Latest features like App Router, Server Components, and improved performance
- **PostgreSQL + MongoDB** - Best of both worlds: ACID compliance where needed, flexibility for content
- **TypeScript** - Because type safety matters, especially with a team development environment
- **Tailwind CSS** - Utility-first approach means faster development and consistent design
- **shadcn/ui** - Beautiful components without the bloat of heavy UI libraries
- **React Hook Form + Zod** - Best-in-class form handling with excellent validation

### **Development Philosophy**

This project follows these principles:

- **Performance First** - Every feature is built with performance in mind
- **Developer Experience** - Great DX means faster development and fewer bugs
- **Security by Default** - Security considerations built into every layer
- **Scalability** - Architecture designed to handle growth
- **Maintainability** - Clean code structure that's easy to understand and modify

## 📋 Prerequisites

### **System Requirements**
- **Node.js**: 18.17 or later
- **npm**: 8.0 or later (comes with Node.js)
- **PostgreSQL**: 12 or later
- **MongoDB**: 4.4 or later
- **Git**: For version control

### **Development Tools (Optional but Recommended)**
- **VS Code**: With extensions for TypeScript, ESLint, Prettier
- **Postman/Insomnia**: For API testing
- **MongoDB Compass**: For database visualization

## 🗄️ Database Setup

### **PostgreSQL Setup (User Authentication)**

#### **Installation**

**macOS (Homebrew)**:
```bash
brew install postgresql
brew services start postgresql
```

**Ubuntu/Debian**:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Windows**:
- Download from: https://www.postgresql.org/download/windows/
- Run the installer and follow the setup wizard
- PostgreSQL will be installed as a Windows service

#### **Database Configuration**

1. **Connect to PostgreSQL**:
   ```bash
   psql -U postgres
   ```

2. **Create Database and User**:
   ```sql
   -- Create database
   CREATE DATABASE blogplatform;

   -- Create user with password
   CREATE USER bloguser WITH ENCRYPTED PASSWORD 'your_secure_password';

   -- Grant privileges
   GRANT ALL PRIVILEGES ON DATABASE blogplatform TO bloguser;

   -- Exit PostgreSQL
   \q
   ```

3. **Verify Setup**:
   ```bash
   psql -U bloguser -d blogplatform -c "SELECT version();"
   ```

### **MongoDB Setup (Content Storage)**

#### **Installation Options**

**Option 1: Ubuntu/Debian (Recommended)**:
```bash
# Import MongoDB GPG Key
curl -fsSL https://pgp.mongodb.com/server-7.0.asc | sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-7.0.gpg

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update and install
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Option 2: macOS (Homebrew)**:
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Option 3: Windows**:
- Download from: https://www.mongodb.com/try/download/community
- Follow installation wizard
- MongoDB installs as Windows service

#### **Verification**

1. **Check MongoDB Status**:
   ```bash
   # Linux/macOS
   sudo systemctl status mongod

   # Windows (in Command Prompt as Administrator)
   net start MongoDB
   ```

2. **Test Connection**:
   ```bash
   # Connect to MongoDB shell
   mongosh --eval "db.adminCommand('ismaster')"
   ```

3. **Expected Output**:
   ```json
   {
     "topologyVersion": {
       "processId": ObjectId("..."),
       "counter": NumberLong(0)
     },
     "ismaster": true,
     "ok": 1
   }
   ```

### **🔄 Automatic Database Initialization**

When you first run the application, the system will automatically:

1. **Create MongoDB Collections**:
   - `posts` - Blog posts with full metadata
   - `comments` - User comments and replies
   - `likes` - Post engagement tracking
   - `tags` - Content categorization

2. **Create Optimized Indexes**:
   - Text search index on post content
   - Unique indexes on slugs and emails
   - Compound indexes for author/date queries
   - Performance indexes for sorting and filtering

3. **Insert Sample Data**:
   - 3 sample blog posts with different categories
   - Default admin and author accounts
   - Sample tags and categories

4. **PostgreSQL Tables** (Auto-created):
   - `users` - User accounts and profiles
   - `sessions` - Authentication sessions
   - `user_roles` - Role assignments

**No manual schema creation required!** The application handles everything automatically. 🚀

## 🚀 Installation & Setup

> **Quick Note**: I've made this setup as painless as possible. The app will literally set itself up when you first run it - no manual database configuration needed!

## 🚀 Installation & Setup

### **1. Clone the Repository**
```bash
git clone <your-repository-url>
cd blog-platform
```

### **2. Install Dependencies**
```bash
npm install
```

### **3. Environment Configuration**

Create a `.env.local` file in the root directory:

```bash
cp .env .env.local
```

Update the `.env.local` file with your database credentials:

```env
# ========================================
# Database Configuration
# ========================================

# PostgreSQL (User Authentication & Sessions)
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=blogplatform

# MongoDB (Blog Content & Posts)
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=blogplatform

# ========================================
# Application Configuration
# ========================================

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-change-this-in-production

# Environment
NODE_ENV=development

# ========================================
# Optional Configuration
# ========================================

# File Upload Settings (optional)
UPLOAD_PATH=./public/uploads
MAX_FILE_SIZE=10485760  # 10MB in bytes

# Email Configuration (for future features)
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your-email@gmail.com
# SMTP_PASS=your-app-password
```

### **4. Database Connection Test**

Before starting the application, verify your database connections:

```bash
# Test PostgreSQL connection
psql -h localhost -U postgres -d blogplatform -c "SELECT version();"

# Test MongoDB connection
mongosh --eval "db.runCommand('ping')"
```

### **5. Start Development Server**

```bash
npm run dev
```

The application will start at: **http://localhost:3000**

### **🎉 First Run Experience**

On first startup, the application will automatically:

1. **Connect to Databases** - Verify PostgreSQL and MongoDB connections
2. **Create Database Schema** - Set up all required tables and collections
3. **Create Indexes** - Optimize database performance
4. **Insert Sample Data**:
   - 3 sample blog posts with different categories
   - Default admin and author user accounts
   - Sample tags and metadata
5. **Configure Roles** - Set up role-based permissions
6. **Ready to Use** - Your blog platform is immediately functional!

### **6. Access Your Application**

- **Homepage**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin
- **Author Dashboard**: http://localhost:3000/author
- **Login Page**: http://localhost:3000/login
- **Registration**: http://localhost:3000/register

### **7. Default User Accounts**

The system creates these accounts automatically:

| Role | Email | Password | Access |
|------|-------|----------|---------|
| **Admin** | admin@blogplatform.com | admin123 | Full system access |
| **Author** | author@blogplatform.com | author123 | Content creation |
| **Reader** | reader@blogplatform.com | reader123 | Basic access |

**⚠️ Important**: Change these default passwords in production!

### **A Note on the Development Process**

This platform has been built with attention to detail - I wanted to create something that developers would actually enjoy working with. The dual database architecture might seem like overkill at first, but it really shines when you need the reliability of PostgreSQL for user data and the flexibility of MongoDB for content.

The authentication system is particularly robust - I spent a lot of time getting the middleware and session management just right. It's secure, performant, and handles edge cases well.

## 📁 Project Structure

```
blog-platform/
├── 📁 app/                          # Next.js 14 App Router
│   ├── 📁 admin/                    # Admin Dashboard
│   │   ├── 📁 analytics/            # Analytics pages
│   │   ├── 📁 newsletter/           # Newsletter management
│   │   ├── 📁 posts/               # Post management
│   │   ├── 📁 roles/               # Role management
│   │   ├── 📁 settings/            # System settings
│   │   ├── 📁 users/               # User management
│   │   └── page.tsx                # Admin overview
│   ├── 📁 api/                     # API Routes
│   │   ├── 📁 admin/               # Admin API endpoints
│   │   ├── 📁 auth/                # Authentication APIs
│   │   ├── 📁 author/              # Author-specific APIs
│   │   ├── 📁 posts/               # Blog post APIs
│   │   ├── 📁 profile/             # User profile APIs
│   │   └── 📁 upload/              # File upload APIs
│   ├── 📁 author/                  # Author Dashboard
│   │   ├── 📁 posts/               # Author's posts
│   │   └── page.tsx                # Author overview
│   ├── 📁 components/              # Shared components
│   ├── 📁 login/                   # Login page
│   ├── 📁 posts/                   # Blog post pages
│   ├── 📁 profile/                 # User profile
│   ├── 📁 register/                # Registration page
│   └── 📁 search/                  # Search functionality
├── 📁 components/                  # Reusable Components
│   ├── 📁 admin/                   # Admin components
│   ├── 📁 author/                  # Author components
│   ├── 📁 blog/                    # Blog components
│   ├── 📁 ui/                      # shadcn/ui components
│   └── 📁 ErrorBoundary.tsx        # Error handling
├── 📁 hooks/                       # Custom React hooks
├── 📁 lib/                         # Utility Libraries
│   ├── 📁 db/                      # Database connections
│   ├── 📁 auth.ts                  # Authentication utilities
│   ├── 📁 auth-client.ts           # Client-side auth
│   └── 📁 utils.ts                 # General utilities
├── 📁 public/                      # Static assets
│   └── 📁 uploads/                 # User uploaded files
├── 📁 types/                       # TypeScript definitions
├── 📄 middleware.ts                # Route protection
├── 📄 next.config.js               # Next.js configuration
├── 📄 package.json                 # Dependencies
├── 📄 tailwind.config.js           # Tailwind CSS config
└── 📄 tsconfig.json                # TypeScript config
```

## 🔐 Authentication System

### **How It Works**

1. **User Registration**:
   - Email and password validation
   - Password hashing with bcrypt
   - User role assignment (admin/author/reader)
   - Profile creation

2. **Login Process**:
   - Credential verification
   - JWT token generation
   - HTTP-only cookie storage
   - Session creation in PostgreSQL

3. **Session Management**:
   - Token validation on each request
   - Automatic session expiration
   - Secure cookie handling
   - Cross-request state persistence

4. **Role-Based Access**:
   - Route-level protection via middleware
   - API endpoint authorization
   - UI component visibility control
   - Granular permission system

### **Security Features**
- **HTTP-Only Cookies** - Prevents XSS attacks
- **JWT Tokens** - Stateless authentication
- **Password Hashing** - bcrypt with salt rounds
- **Session Expiration** - Automatic logout
- **CSRF Protection** - Request validation
- **Input Sanitization** - SQL injection prevention

## 📊 Database Schema

### **PostgreSQL Schema (User Management)**

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'reader',
  avatar VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table
CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  token VARCHAR(500) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User roles and permissions
CREATE TABLE user_roles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  role VARCHAR(50) NOT NULL,
  permissions JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **MongoDB Schema (Content Management)**

```javascript
// Posts collection
{
  _id: ObjectId,
  title: String,
  content: String,
  excerpt: String,
  slug: String, // URL-friendly identifier
  author_id: String,
  author_name: String,
  author_avatar: String,
  featured_image: String,
  tags: [String],
  status: 'draft' | 'published' | 'archived',
  meta_description: String,
  created_at: Date,
  updated_at: Date,
  published_at: Date,
  views: Number,
  likes: Number,
  comments: Number,
  reading_time: Number
}

// Comments collection
{
  _id: ObjectId,
  postId: ObjectId,
  userId: String,
  userName: String,
  userAvatar: String,
  content: String,
  parentId: ObjectId, // For nested replies
  status: 'approved' | 'pending' | 'rejected',
  createdAt: Date,
  updatedAt: Date
}

// Likes collection
{
  _id: ObjectId,
  postId: ObjectId,
  userId: String,
  userName: String,
  createdAt: Date
}
```

## 🚀 Deployment

### Environment Variables for Production

```env
# Database URLs for production
POSTGRES_URL=postgresql://user:password@host:port/database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/database

# Security
NEXTAUTH_SECRET=your-production-secret
NEXTAUTH_URL=https://yourdomain.com
```

### Deploy to Vercel

1. Push to GitHub
2. Connect to Vercel
3. Configure environment variables
4. Deploy

### Deploy to Railway/Render

1. Set up PostgreSQL and MongoDB instances
2. Configure environment variables
3. Deploy from GitHub

## 🔧 Development Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
```

## 📚 API Reference

### **Authentication Endpoints**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| `POST` | `/api/auth/login` | User login | Public |
| `POST` | `/api/auth/register` | User registration | Public |
| `POST` | `/api/auth/logout` | User logout | Authenticated |
| `POST` | `/api/auth/validate-session` | Validate session | Internal |
| `GET` | `/api/auth/me` | Get current user | Authenticated |

### **Blog Post Endpoints**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| `GET` | `/api/posts` | Get published posts | Public |
| `GET` | `/api/posts/search` | Search posts | Public |
| `GET` | `/api/posts/public` | Get posts with pagination | Public |
| `GET` | `/api/posts/[slug]` | Get post by slug | Public |
| `POST` | `/api/posts/comments` | Add comment | Authenticated |
| `POST` | `/api/posts/like` | Like/unlike post | Authenticated |

### **Admin Endpoints**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| `GET` | `/api/admin/posts` | Get all posts | Admin |
| `POST` | `/api/admin/posts` | Create post | Admin/Author |
| `PUT` | `/api/admin/posts/[id]` | Update post | Admin/Author |
| `DELETE` | `/api/admin/posts/[id]` | Delete post | Admin |
| `GET` | `/api/admin/users` | Get all users | Admin |
| `GET` | `/api/admin/analytics` | Get analytics | Admin |

### **Author Endpoints**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| `GET` | `/api/author/posts` | Get author's posts | Author |
| `POST` | `/api/author/posts` | Create post | Author |
| `PUT` | `/api/author/posts/[id]` | Update own post | Author |
| `DELETE` | `/api/author/posts/[id]` | Delete own post | Author |
| `GET` | `/api/author/dashboard` | Author dashboard | Author |

### **File Upload Endpoints**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| `POST` | `/api/upload/image` | Upload image | Authenticated |
| `POST` | `/api/upload/media` | Upload media | Authenticated |

### **Profile & Settings**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| `GET` | `/api/profile` | Get user profile | Authenticated |
| `PUT` | `/api/profile/update` | Update profile | Authenticated |
| `GET` | `/api/tags/public` | Get all tags | Public |

## 🚀 Deployment Guide

### **Environment Variables for Production**

Create a `.env.local` file with production values:

```env
# ========================================
# Production Database URLs
# ========================================

# PostgreSQL (use connection string)
POSTGRES_URL=postgresql://username:password@host:port/database

# MongoDB (use connection string)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database

# ========================================
# Security Configuration
# ========================================

# Generate a secure random secret
NEXTAUTH_SECRET=your-super-secure-production-secret-here

# Your production domain
NEXTAUTH_URL=https://yourdomain.com

# ========================================
# Application Settings
# ========================================

NODE_ENV=production

# File upload path (adjust for your hosting)
UPLOAD_PATH=./public/uploads

# Maximum file size (10MB)
MAX_FILE_SIZE=10485760
```

### **Deploy to Vercel (Recommended)**

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Deploy to production"
   git push origin main
   ```

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

3. **Configure Environment Variables**:
   - In Vercel dashboard, go to Project Settings
   - Add all environment variables from your `.env.local`
   - Add your database connection strings

4. **Deploy**:
   - Vercel will automatically build and deploy
   - Access your site at the provided URL

### **Deploy to Railway**

1. **Set up Railway Project**:
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli

   # Login to Railway
   railway login

   # Create new project
   railway init
   ```

2. **Add PostgreSQL Database**:
   ```bash
   railway add postgresql
   ```

3. **Add MongoDB Database**:
   ```bash
   railway add mongodb
   ```

4. **Deploy**:
   ```bash
   railway up
   ```

### **Deploy to DigitalOcean App Platform**

1. **Create App**:
   - Go to DigitalOcean Cloud Panel
   - Create new App from GitHub
   - Connect your repository

2. **Configure Environment**:
   - Add environment variables
   - Set build command: `npm run build`
   - Set start command: `npm start`

3. **Database Setup**:
   - Create PostgreSQL managed database
   - Create MongoDB managed database
   - Update connection strings in environment variables

### **Manual Deployment (VPS)**

1. **Server Setup**:
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade

   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Install PM2 for process management
   npm install -g pm2
   ```

2. **Application Setup**:
   ```bash
   # Clone repository
   git clone <your-repo-url>
   cd blog-platform

   # Install dependencies
   npm install --production

   # Build application
   npm run build
   ```

3. **Process Management**:
   ```bash
   # Start with PM2
   pm2 start npm --name "blog-platform" -- start
   pm2 save
   pm2 startup
   ```

### **Database Migration for Production**

If you need to migrate from development to production:

1. **Export Development Data**:
   ```bash
   # PostgreSQL
   pg_dump blogplatform > backup.sql

   # MongoDB
   mongodump --db blogplatform
   ```

2. **Import to Production**:
   ```bash
   # PostgreSQL
   psql -h production-host -U user -d database < backup.sql

   # MongoDB
   mongorestore --db blogplatform dump/blogplatform
   ```

### **SSL Configuration**

For HTTPS in production:

1. **Using Let's Encrypt (Recommended)**:
   ```bash
   # Install Certbot
   sudo apt install certbot

   # Generate certificate
   sudo certbot --nginx -d yourdomain.com
   ```

2. **Auto-renewal**:
   ```bash
   sudo certbot renew --dry-run
   ```

### **Monitoring & Logs**

1. **Application Logs**:
   ```bash
   # View application logs
   pm2 logs blog-platform

   # Monitor in real-time
   pm2 monit
   ```

2. **Database Monitoring**:
   ```bash
   # PostgreSQL logs
   tail -f /var/log/postgresql/postgresql.log

   # MongoDB logs
   tail -f /var/log/mongodb/mongod.log
   ```

3. **System Monitoring**:
   ```bash
   # Resource usage
   htop

   # Disk usage
   df -h

   # Network connections
   netstat -tlnp
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🐛 Troubleshooting

### PostgreSQL Connection Issues
- Check if PostgreSQL service is running
- Verify connection credentials
- Ensure database exists

### MongoDB Connection Issues
- **Check if MongoDB service is running**:
  ```bash
  sudo systemctl status mongod
  ```
- **Start MongoDB service**:
  ```bash
  sudo systemctl start mongod
  sudo systemctl enable mongod
  ```
- **Check MongoDB logs**:
  ```bash
  sudo journalctl -u mongod -f
  ```
- **Verify connection string**: Should be `mongodb://localhost:27017`
- **Check MongoDB port**:
  ```bash
  netstat -tlnp | grep 27017
  ```
- **Test connection manually**:
  ```bash
  mongosh --eval "db.adminCommand('ismaster')"
  ```
- **Reset MongoDB data** (if needed):
  ```bash
  sudo systemctl stop mongod
  sudo rm -rf /var/lib/mongodb/*
  sudo systemctl start mongod
  ```

### Common Issues
- **Port conflicts**: Change ports in `.env.local`
- **Database permissions**: Ensure user has proper privileges
- **Environment variables**: Double-check all required variables are set

## 📞 Support

For support and questions:
- Open an issue on GitHub
- Check the documentation
- Review the troubleshooting section

---

Built with ❤️ using Next.js 14, TypeScript, and modern web technologies.