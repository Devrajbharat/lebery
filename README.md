# 📚 Library Management System

A complete, production-ready web application for managing library operations with separate dashboards for students and teachers (admins).

## Features

### 👨‍🎓 Student Features
- ✅ Secure signup and login with JWT authentication
- ✅ Dashboard with issued books, due dates, and fine status
- ✅ Live book search (by title, author, category)
- ✅ Submit book issue/return requests
- ✅ Book reservation system
- ✅ Complete borrow history
- ✅ Real-time notifications
  - Due date reminders
  - Request approval/rejection alerts
  - Fine notifications
- ✅ Fine tracking and payment status

### 👨‍🏫 Teacher/Admin Features
- ✅ Secure admin login
- ✅ Comprehensive dashboard with:
  - Total books and availability
  - Issued books count
  - Overdue books list
  - Total students
  - Unpaid fines amount
  - Pending requests
- ✅ Complete book management:
  - Add, edit, delete books
  - Upload book cover images
  - Manage categories
  - Update quantity
- ✅ Request management:
  - Approve/reject issue requests
  - Confirm returns
- ✅ Student management:
  - View all students
  - Track issued books per student
- ✅ Fine management:
  - Auto fine calculation (₹10/day after due date)
  - Manual fine adjustment
  - Mark fines as paid
- ✅ Advanced reports:
  - Overdue books report
  - Issued books report
  - CSV export functionality

### ✨ Extra Features
- 🌙 Dark mode toggle
- 📱 Fully responsive design (mobile + desktop)
- 🎨 Modern, clean UI with Tailwind CSS
- 🔍 Live search and filtering
- ⚡ Real-time notifications
- 📊 Comprehensive reporting system

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Other**: CORS, bcryptjs, dotenv

### Frontend
- **Library**: React.js with Hooks
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **State Management**: React Context API

## Project Structure

```
lebery/
├── server/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Book.js
│   │   ├── Category.js
│   │   ├── IssuedBook.js
│   │   ├── Request.js
│   │   ├── Notification.js
│   │   └── Fine.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookController.js
│   │   ├── categoryController.js
│   │   ├── requestController.js
│   │   ├── notificationController.js
│   │   ├── fineController.js
│   │   └── dashboardController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── requestRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── fineRoutes.js
│   │   └── dashboardRoutes.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   ├── utils/
│   │   ├── jwt.js
│   │   └── fineCalculation.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── client/
    ├── src/
    │   ├── components/
    │   │   ├── Header.js
    │   │   ├── Sidebar.js
    │   │   ├── Layout.js
    │   │   ├── BookCard.js
    │   │   ├── UI.js
    │   │   └── Common.js
    │   ├── pages/
    │   │   ├── Auth.js
    │   │   ├── StudentDashboard.js
    │   │   ├── TeacherDashboard.js
    │   │   ├── Books.js
    │   │   ├── Notifications.js
    │   │   ├── Requests.js
    │   │   ├── Fines.js
    │   │   ├── BorrowHistory.js
    │   │   ├── Categories.js
    │   │   ├── Students.js
    │   │   ├── Reports.js
    │   │   └── NotFound.js
    │   ├── services/
    │   │   └── api.js
    │   ├── context/
    │   │   ├── AuthContext.js
    │   │   └── ThemeContext.js
    │   ├── hooks/
    │   │   └── useRole.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── public/
    │   └── index.html
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    └── .env.example
```

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'student' | 'teacher',
  enrollmentNumber: String,
  phone: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Book
```javascript
{
  title: String,
  author: String,
  isbn: String (unique),
  category: ObjectId (ref: Category),
  description: String,
  quantity: Number,
  availableQuantity: Number,
  coverImage: String,
  issuedCount: Number,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### IssuedBook
```javascript
{
  student: ObjectId (ref: User),
  book: ObjectId (ref: Book),
  issuedDate: Date,
  dueDate: Date,
  returnedDate: Date,
  status: 'issued' | 'returned' | 'overdue',
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Request
```javascript
{
  student: ObjectId (ref: User),
  book: ObjectId (ref: Book),
  type: 'issue' | 'return' | 'reservation',
  status: 'pending' | 'approved' | 'rejected',
  approvedBy: ObjectId (ref: User),
  approvalDate: Date,
  rejectionReason: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Fine
```javascript
{
  student: ObjectId (ref: User),
  issuedBook: ObjectId (ref: IssuedBook),
  amount: Number,
  reason: 'overdue' | 'damage' | 'lost' | 'other',
  isPaid: Boolean,
  paidDate: Date,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. **Navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file**
   ```bash
   cp .env.example .env
   ```

4. **Update .env with your configuration**
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/library_management
   JWT_SECRET=your_super_secret_jwt_key_change_this
   JWT_EXPIRE=7d
   NODE_ENV=development
   FINE_PER_DAY=10
   MAX_ISSUE_DAYS=14
   ```

5. **Start the server**
   ```bash
   npm run dev
   ```
   The server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file**
   ```bash
   cp .env.example .env
   ```

4. **Update .env with your configuration**
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```

5. **Start the development server**
   ```bash
   npm start
   ```
   The client will open on `http://localhost:3000`

## API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `GET /api/auth/students` - Get all students (teacher only)

### Book Endpoints
- `GET /api/books` - Get all books with filters
- `GET /api/books/popular` - Get popular books
- `GET /api/books/recent` - Get recent books
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create book (teacher only)
- `PUT /api/books/:id` - Update book (teacher only)
- `DELETE /api/books/:id` - Delete book (teacher only)

### Category Endpoints
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (teacher only)
- `PUT /api/categories/:id` - Update category (teacher only)
- `DELETE /api/categories/:id` - Delete category (teacher only)

### Request Endpoints
- `POST /api/requests/issue` - Create issue request
- `POST /api/requests/return` - Create return request
- `POST /api/requests/reservation` - Create reservation
- `GET /api/requests/my-requests` - Get student's requests
- `GET /api/requests` - Get all requests (teacher only)
- `PATCH /api/requests/:requestId/approve` - Approve request (teacher only)
- `PATCH /api/requests/:requestId/reject` - Reject request (teacher only)

### Notification Endpoints
- `GET /api/notifications` - Get notifications
- `PATCH /api/notifications/:notificationId/read` - Mark as read
- `PATCH /api/notifications/read-all` - Mark all as read

### Fine Endpoints
- `GET /api/fines/my-fines` - Get student's fines
- `GET /api/fines` - Get all fines (teacher only)
- `PATCH /api/fines/:fineId` - Update fine (teacher only)
- `PATCH /api/fines/:fineId/paid` - Mark fine as paid (teacher only)

### Dashboard Endpoints
- `GET /api/dashboard/student` - Get student dashboard
- `GET /api/dashboard/student/borrow-history` - Get borrow history
- `GET /api/dashboard/teacher` - Get teacher dashboard
- `GET /api/dashboard/teacher/overdue-report` - Get overdue books report
- `GET /api/dashboard/teacher/issued-books-report` - Get issued books report

## Default Login Credentials

### Teacher/Admin Account
```
Email: teacher@example.com
Password: password123
Role: Teacher
```

### Student Account
```
Email: student@example.com
Password: password123
Role: Student
```

*Note: Create new accounts via signup page for real usage*

## Features Explained

### Authentication Flow
1. Users sign up with name, email, password, and role
2. Password is hashed using bcryptjs
3. JWT token is generated on login
4. Token is stored in localStorage
5. Token is sent with every API request via Authorization header

### Book Management
- Teachers can add, edit, and delete books
- Books have categories for better organization
- Available quantity is automatically updated when books are issued/returned
- Book cover images can be uploaded

### Issue & Return Process
1. Student submits issue request
2. Teacher approves or rejects
3. If approved, book is issued and quantity decreases
4. Student submits return request
5. Teacher confirms return
6. Book quantity increases
7. Fine is calculated if overdue

### Fine Calculation
- Automatic fine: ₹10 per day after due date
- Based on difference between actual return date and due date
- Can be manually adjusted by teacher
- Students can view all pending fines
- Teachers can mark fines as paid

### Notification System
- Automatic notifications for request approvals/rejections
- Fine notifications when books are overdue
- Return confirmation notifications
- Real-time unread count in header

## Usage Guide

### For Students
1. Sign up or log in
2. View dashboard with issued books and fines
3. Search and browse books
4. Submit issue requests for available books
5. Make reservations for unavailable books
6. Check borrow history
7. Monitor pending requests and fines
8. Receive notifications

### For Teachers/Admins
1. Log in with teacher account
2. View comprehensive dashboard with stats
3. Manage books - add, edit, delete
4. Manage categories
5. Approve/reject student requests
6. Confirm book returns
7. Manage student information
8. Track and manage fines
9. Generate and export reports

## Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ Protected API routes with middleware
- ✅ Input validation with Joi
- ✅ CORS enabled for frontend
- ✅ HTTP-only cookies (optional enhancement)

## Future Enhancements

- 📧 Email notifications for due dates
- 💳 Online payment integration for fines
- 📚 QR code scanning for quick book check-out
- 🔔 SMS notifications
- 📈 Advanced analytics and statistics
- 🌍 Multi-language support
- 🔐 Two-factor authentication
- 📱 Mobile app (React Native)

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Verify credentials if using password

### API Call Errors
- Check if backend server is running on port 5000
- Verify API_URL in frontend .env
- Check network tab in browser DevTools

### Authentication Issues
- Clear localStorage and refresh
- Check token expiration
- Verify JWT_SECRET matches between requests

### Port Already in Use
```bash
# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

## Performance Tips

- Use pagination for large datasets
- Implement caching for frequently accessed data
- Optimize MongoDB queries with indexes
- Use lazy loading for images
- Minimize bundle size with tree shaking

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or suggestions, please open an issue or contact the development team.

---

**Built with ❤️ for effective library management**
