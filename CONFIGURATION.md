# Project Configuration Reference

## Backend Configuration (.env)

### Database
```env
MONGODB_URI=mongodb://localhost:27017/library_management
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/library_management
```

### Server
```env
PORT=5000                    # Server port
NODE_ENV=development         # development | production
```

### Authentication
```env
JWT_SECRET=your_secret_key_here              # Use strong random string in production
JWT_EXPIRE=7d                                # Token expiration time
```

### Fine Settings
```env
FINE_PER_DAY=10              # Fine amount in rupees per day
MAX_ISSUE_DAYS=14            # Days allowed to keep a book
```

### Example Complete .env
```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/library_management

# Authentication
JWT_SECRET=your_super_secret_jwt_key_2024_change_this_in_production
JWT_EXPIRE=7d

# Business Logic
FINE_PER_DAY=10
MAX_ISSUE_DAYS=14
```

---

## Frontend Configuration (.env)

### API
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Example Complete .env
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Feature Configuration

### Fine Calculation
Located in: `server/utils/fineCalculation.js`

```javascript
// Fine calculation logic
const calculateFine = (dueDate) => {
  const today = new Date();
  const fine = new Date(dueDate);
  
  if (today <= fine) return 0;
  
  const diffTime = Math.abs(today - fine);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // Fine = number of days * FINE_PER_DAY
  return diffDays * parseInt(process.env.FINE_PER_DAY || 10);
};
```

**Customization:**
- Change `FINE_PER_DAY` in .env to adjust fine amount
- Modify calculation logic for different fine structures (e.g., daily vs monthly)

### Issue Duration
```javascript
// Get due date function
const getDueDate = () => {
  const date = new Date();
  // Add MAX_ISSUE_DAYS days from today
  date.setDate(date.getDate() + parseInt(process.env.MAX_ISSUE_DAYS || 14));
  return date;
};
```

**Customization:**
- Change `MAX_ISSUE_DAYS` in .env to adjust lending period
- Modify logic to set different durations for different user types

---

## Database Configuration

### MongoDB Collections

```javascript
// Users Collection
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'student' | 'teacher',
  enrollmentNumber: String (optional),
  phone: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}

// Books Collection
{
  _id: ObjectId,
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

// IssuedBooks Collection
{
  _id: ObjectId,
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

// Requests Collection
{
  _id: ObjectId,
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

// Fines Collection
{
  _id: ObjectId,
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

// Notifications Collection
{
  _id: ObjectId,
  user: ObjectId (ref: User),
  title: String,
  message: String,
  type: 'due-reminder' | 'approval' | 'rejection' | 'fine' | 'return-confirmed',
  relatedBook: ObjectId (ref: Book),
  relatedIssue: ObjectId (ref: IssuedBook),
  isRead: Boolean,
  createdAt: Date,
  updatedAt: Date
}

// Categories Collection
{
  _id: ObjectId,
  name: String (unique),
  description: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Indexes for Performance

```javascript
// Create indexes for better query performance
db.books.createIndex({ title: "text", author: "text", description: "text" });
db.issuedbooks.createIndex({ student: 1, status: 1 });
db.issuedbooks.createIndex({ dueDate: 1 });
db.fines.createIndex({ student: 1, isPaid: 1 });
db.requests.createIndex({ student: 1, status: 1 });
db.notifications.createIndex({ user: 1, isRead: 1 });
```

---

## API Response Format

### Success Response (200)
```json
{
  "message": "Success message",
  "data": { /* response data */ },
  "token": "JWT token if applicable"
}
```

### Single Item Response
```json
{
  "book": { /* book object */ }
}
```

### List Response with Pagination
```json
{
  "books": [ /* array of books */ ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```

### Error Response (400/500)
```json
{
  "message": "Error message",
  "details": [ /* validation errors */ ]
}
```

---

## Authentication Flow

### Token Generation
```javascript
// JWT payload
{
  id: user._id,
  email: user.email,
  role: user.role
}

// Token expires in: JWT_EXPIRE (default: 7d)
```

### Token Usage
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Role-Based Access

| Endpoint | Public | Student | Teacher |
|----------|--------|---------|---------|
| `GET /books` | ✅ | ✅ | ✅ |
| `POST /books` | ❌ | ❌ | ✅ |
| `PUT /books/:id` | ❌ | ❌ | ✅ |
| `POST /requests/issue` | ❌ | ✅ | ❌ |
| `PATCH /requests/approve` | ❌ | ❌ | ✅ |
| `GET /students` | ❌ | ❌ | ✅ |

---

## Frontend Component Configuration

### Theme Configuration (Tailwind)

Located in: `client/tailwind.config.js`

```javascript
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: 'class',  // Enable dark mode
  theme: {
    extend: {
      // Add custom colors, fonts, etc.
    },
  },
  plugins: [],
}
```

### Dark Mode Implementation

```javascript
// Toggle theme
const { isDark, toggleTheme } = useTheme();

// In HTML
<html class={isDark ? 'dark' : ''}>

// In CSS classNames
className={`${isDark ? 'bg-gray-800' : 'bg-white'}`}
```

---

## API Pagination

### Query Parameters
```
?page=1&limit=10
```

### Response
```json
{
  "data": [ /* items */ ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```

---

## Validation Rules

Located in: `server/middleware/validation.js`

### Signup Validation
```javascript
{
  name: required, min 3 characters
  email: required, valid email format
  password: required, min 6 characters
  role: required, 'student' or 'teacher'
}
```

### Book Creation Validation
```javascript
{
  title: required, min 2 characters
  author: required
  isbn: required, unique
  categoryId: required, valid ObjectId
  quantity: required, min 1
  description: optional
}
```

### Fine Update Validation
```javascript
{
  amount: required, min 0
}
```

---

## Email/Messaging Configuration (Optional)

For future email notifications, add:

```env
# SMTP Configuration (for email notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=noreply@library.com
```

---

## Rate Limiting Configuration (Optional)

To prevent abuse, add rate limiting:

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/auth/login', limiter);
app.use('/api/auth/signup', limiter);
```

---

## Caching Configuration (Optional)

To improve performance:

```env
# Redis Configuration (for caching)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

---

## Production Checklist

- [ ] Change JWT_SECRET to strong random string
- [ ] Set NODE_ENV=production
- [ ] Update MONGODB_URI to production database
- [ ] Set up SSL/HTTPS
- [ ] Enable CORS only for frontend domain
- [ ] Set up error logging (Sentry)
- [ ] Enable database backups
- [ ] Set up monitoring
- [ ] Add rate limiting
- [ ] Enable GZIP compression
- [ ] Set up CDN for static assets
- [ ] Configure environment-specific settings

---

## Configuration by Environment

### Development
```env
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/library_management
JWT_SECRET=dev_secret_key
```

### Staging
```env
NODE_ENV=staging
MONGODB_URI=mongodb+srv://staging_user:password@staging-cluster.mongodb.net/library
JWT_SECRET=staging_secret_key
```

### Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://prod_user:strong_password@prod-cluster.mongodb.net/library
JWT_SECRET=production_secret_key_very_long_and_random
```

---

**Note:** All sensitive credentials should be stored in environment variables and never committed to version control.
