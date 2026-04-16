# 🚀 Quick Start Guide

## Complete Library Management System - All-In-One Setup

### ⏱️ 5-Minute Setup

#### Step 1: MongoDB Setup (2 min)
- **Option A - Cloud (Recommended):** Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
  - Create a free cluster
  - Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/library_management`

- **Option B - Local:** Install MongoDB and run `mongod`

#### Step 2: Backend Start (1.5 min)

```bash
cd server
npm install
cp .env.example .env

# Edit .env and add your MongoDB URI
# MONGODB_URI=your_mongodb_connection_string

npm run dev
# Server running on http://localhost:5000 ✅
```

#### Step 3: Frontend Start (1.5 min)

```bash
cd client
npm install
cp .env.example .env

npm start
# Opens http://localhost:3000 ✅
```

### 📝 Default Test Accounts

**Teacher/Admin Login:**
```
Email: teacher@example.com
Password: teacher123
```

**Student Login:**
```
Email: student@example.com
Password: student123
```

Create new accounts via the signup page for testing.

---

## 📋 What's Included

### Backend Features ✅
- ✅ JWT Authentication with role-based access
- ✅ 7 MongoDB Mongoose Models (User, Book, Category, IssuedBook, Request, Notification, Fine)
- ✅ 7 Controllers with business logic
- ✅ 7 Route files (Auth, Books, Categories, Requests, Notifications, Fines, Dashboard)
- ✅ Authentication and validation middleware
- ✅ Comprehensive error handling
- ✅ Auto fine calculation (₹10/day)
- ✅ Request management system (approve/reject)
- ✅ Real-time notification system

### Frontend Features ✅
- ✅ Full authentication system
- ✅ Student Dashboard with stats and issued books
- ✅ Teacher Dashboard with analytics
- ✅ Book listing with live search and filtering
- ✅ Book detail and issue/reservation system
- ✅ Request management interface
- ✅ Fine tracking and payment
- ✅ Borrow history with pagination
- ✅ Category management
- ✅ Student management
- ✅ Reports with CSV export
- ✅ Real-time notifications
- ✅ Dark mode toggle
- ✅ Fully responsive design
- ✅ Modern UI with Tailwind CSS

---

## 📁 Project Structure Summary

```
lebery/
├── server/                    # Express.js backend
│   ├── config/               # Database configuration
│   ├── models/               # MongoDB schemas
│   ├── controllers/          # Business logic
│   ├── routes/               # API endpoints
│   ├── middleware/           # Auth, validation
│   ├── utils/                # Helper functions
│   └── server.js             # Entry point
│
├── client/                   # React.js frontend
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API integration
│   │   ├── context/         # Global state (Auth, Theme)
│   │   ├── hooks/           # Custom hooks
│   │   └── App.js           # Main app with routing
│   └── tailwind.config.js   # Tailwind configuration
│
├── README.md                 # Full documentation
├── DEPLOYMENT.md             # Production deployment guide
└── TESTING.md                # Testing guidelines
```

---

## 🔧 API Overview

### Key Endpoints

**Authentication:**
- `POST /api/auth/signup` - Register
- `POST /api/auth/login` - Login

**Books:**
- `GET /api/books` - List books
- `GET /api/books/popular` - Popular books
- `POST /api/books` - Create (teacher only)

**Requests:**
- `POST /api/requests/issue` - Request book
- `PATCH /api/requests/:id/approve` - Approve (teacher)
- `PATCH /api/requests/:id/confirm-return` - Confirm return (teacher)

**Dashboard:**
- `GET /api/dashboard/student` - Student stats
- `GET /api/dashboard/teacher` - Teacher stats

**Reports:**
- `GET /api/dashboard/teacher/overdue-report` - Overdue books
- `GET /api/dashboard/teacher/issued-books-report` - Issued books

See complete API documentation in [README.md](README.md)

---

## 🎯 Key Features Explained

### For Students
1. **Search & Browse** - Find books by title, author, category
2. **Issue Books** - Request books, automatic approval system
3. **Reserve** - Reserve unavailable books for later
4. **Track Fines** - View pending fines, track payment status
5. **History** - Complete borrow history with dates
6. **Notifications** - Real-time updates on requests and fines

### For Teachers/Admin
1. **Dashboard** - Complete library analytics
2. **Book Management** - Add, edit, delete books
3. **Request Handling** - Approve/reject student requests
4. **Fine Management** - Auto-calculated and manual fines
5. **Reports** - Overdue and issued books reports
6. **Student Management** - View all students and their activity

---

## 🔐 Security Features

✅ Password hashing (bcryptjs)
✅ JWT tokens (7-day expiry)
✅ Role-based access control
✅ Protected API routes
✅ Input validation
✅ CORS enabled

---

## 📦 Tech Stack Summary

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- Joi Validation

**Frontend:**
- React.js with Hooks
- React Router v6
- Tailwind CSS
- Axios API client

---

## 🚀 Deployment Options

**Frontend:**
- Vercel (recommended for React)
- Netlify
- AWS S3 + CloudFront

**Backend:**
- Heroku
- AWS EC2
- DigitalOcean
- Railway

**Database:**
- MongoDB Atlas (cloud)
- Self-hosted MongoDB

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

---

## 📊 Database Models

| Model | Purpose |
|-------|---------|
| **User** | Student & Teacher accounts (role-based) |
| **Book** | Book catalog with quantity tracking |
| **Category** | Book categorization |
| **IssuedBook** | Track issued books with due dates |
| **Request** | Issue/Return/Reservation requests |
| **Notification** | User notifications |
| **Fine** | Track student fines |

---

## 🛠️ Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
lsof -i :5000

# Kill process and restart
npm run dev
```

### Frontend API calls failing
- Verify backend is running on port 5000
- Check `.env` file has correct API_URL
- Check network tab in DevTools

### MongoDB connection error
- Verify MongoDB is running
- Check connection string in `.env`
- Ensure firewall allows connections

### Port conflicts
```bash
# Backend: change PORT in .env
# Frontend: set PORT=3001 before npm start
PORT=3001 npm start
```

---

## 📚 Additional Resources

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

---

## 🎓 Learning Outcomes

By using this project, you'll learn:

✅ Full-stack web development
✅ RESTful API design
✅ JWT authentication
✅ React hooks & context API
✅ MongoDB & Mongoose
✅ Responsive UI design
✅ Production deployment
✅ Error handling & validation

---

## 📞 Support

For issues or questions:
1. Check [README.md](README.md) for detailed documentation
2. Review [TESTING.md](TESTING.md) for testing guidelines
3. See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment help

---

## ✨ What to Customize

1. **Styling** - Colors, fonts in `tailwind.config.js`
2. **Fine Amount** - Change `FINE_PER_DAY` in `.env`
3. **Issue Duration** - Change `MAX_ISSUE_DAYS` in `.env`
4. **UI** - Modify components in `src/components`
5. **API** - Extend controllers for more features

---

## 🎉 You're All Set!

Your complete Library Management System is ready to use. Start the servers and begin managing your library!

**Command Reference:**
```bash
# Start backend
cd server && npm run dev

# Start frontend (new terminal)
cd client && npm start

# Access the app
http://localhost:3000
```

Enjoy! 📚✨
