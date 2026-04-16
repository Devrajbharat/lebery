# Testing Guide for Library Management System

## Testing the Application

### Manual Testing

#### 1. Authentication Tests

**Student Signup:**
```
Email: student@test.com
Password: password123
Role: Student
```

**Teacher Signup:**
```
Email: teacher@test.com
Password: password123
Role: Teacher
```

**Login Test:**
- Try logging in with wrong credentials (should fail)
- Try logging in with correct credentials (should redirect to dashboard)
- Verify token is stored in localStorage

#### 2. Student Dashboard Tests

- [ ] Dashboard loads with correct data
- [ ] Issued books are displayed
- [ ] Fine amount is calculated correctly
- [ ] Pending requests count is accurate
- [ ] Recent borrow history shows correctly

#### 3. Book Management Tests

**Search Tests:**
- Search by title
- Search by author
- Filter by category
- Pagination works correctly

**Issue Request Tests:**
- [ ] Can request available book
- [ ] Cannot request unavailable book (shows reservation button)
- [ ] Cannot request same book twice
- [ ] Request appears in pending requests

**Return Request Tests:**
- [ ] Can request return for issued book
- [ ] Return request appears with status pending
- [ ] Cannot return already returned book

#### 4. Teacher Dashboard Tests

- [ ] Dashboard shows correct statistics
- [ ] Overdue books are listed
- [ ] Pending requests are shown
- [ ] Unpaid fines total is accurate

#### 5. Request Management Tests

**Approve Issue Request:**
- [ ] Book availability decreases
- [ ] IssuedBook record is created
- [ ] Student receives notification
- [ ] Request status changes to approved

**Reject Issue Request:**
- [ ] Can enter rejection reason
- [ ] Request status changes to rejected
- [ ] Student receives notification
- [ ] Book availability remains unchanged

**Confirm Return:**
- [ ] Book availability increases
- [ ] IssuedBook status changes to returned
- [ ] Fine is calculated if overdue
- [ ] Student receives confirmation notification

#### 6. Fine Management Tests

**Automatic Fine Calculation:**
- [ ] Fine is calculated as ₹10/day after due date
- [ ] Fine appears on student dashboard
- [ ] Fine appears in teacher's fine management

**Manual Fine Update:**
- [ ] Teacher can modify fine amount
- [ ] Fine is updated immediately

**Mark Fine as Paid:**
- [ ] Teacher can mark fine as paid
- [ ] Fine no longer appears in unpaid fines
- [ ] Paid date is recorded

#### 7. Notification Tests

- [ ] Notifications appear in real-time
- [ ] Unread count is accurate
- [ ] Can mark as read
- [ ] Can mark all as read
- [ ] Different notification types are handled correctly

#### 8. Dark Mode Test

- [ ] Toggle dark mode works
- [ ] Theme persists after page reload
- [ ] All components render correctly in dark mode

#### 9. Responsive Design Tests

**Mobile (320px):**
- [ ] Navigation works (hamburger menu)
- [ ] Content is readable
- [ ] Buttons are clickable
- [ ] Forms work correctly

**Tablet (768px):**
- [ ] Layout is optimal
- [ ] Two-column layouts work
- [ ] Navigation shows correctly

**Desktop (1920px):**
- [ ] Full feature set is visible
- [ ] Tables display correctly
- [ ] Sidebar navigation visible

### API Testing with Curl

```bash
# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@test.com",
    "password": "password123",
    "role": "student"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@test.com",
    "password": "password123"
  }'

# Get Books
curl http://localhost:5000/api/books

# Create Book (requires teacher token)
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "title": "Sample Book",
    "author": "Sample Author",
    "isbn": "1234567890",
    "categoryId": "<category_id>",
    "quantity": 5,
    "description": "Sample book"
  }'
```

### Automated Testing Checklist

**Unit Tests Should Cover:**
- [ ] Auth controller functions
- [ ] Fine calculation utility
- [ ] JWT token generation
- [ ] Password hashing/comparison
- [ ] Input validation schemas

**Integration Tests Should Cover:**
- [ ] Complete authentication flow
- [ ] Book issue and return flow
- [ ] Fine calculation and updates
- [ ] Notification delivery
- [ ] Database operations

**End-to-End Tests Should Cover:**
- [ ] Student signup to book issue flow
- [ ] Teacher approval to student notification
- [ ] Fine payment workflow
- [ ] Complete user journey

### Performance Testing

**Load Testing:**
```bash
# Using Apache Bench
ab -n 1000 -c 100 http://localhost:5000/api/health

# Using autocannon
autocannon -c 100 -d 30 http://localhost:5000/api/books
```

**Database Query Performance:**
```javascript
// Monitor MongoDB queries
db.setProfilingLevel(1)
db.system.profile.find().pretty()
```

### Test Scenarios

#### Scenario 1: Complete Happy Path

1. Student signs up
2. Student logs in
3. Student browses books
4. Student requests to issue a book
5. Teacher approves the request
6. Student receives notification
7. Student checks dashboard (book is now issued)
8. After due date, student returns the book
9. Teacher confirms return
10. Fine is calculated if overdue
11. Student views fine and pays it

#### Scenario 2: Error Handling

1. Student tries to request same book twice
2. Student tries to return non-existent book
3. Teacher tries to approve already approved request
4. Invalid credentials login attempt
5. Token expiration handling

#### Scenario 3: Concurrent Operations

1. Multiple students requesting same book
2. Teacher approving multiple requests simultaneously
3. Parallel student signups
4. Concurrent file uploads

### Regression Testing Checklist

After each update, verify:
- [ ] Login still works
- [ ] Dashboard loads correctly
- [ ] Book search functions properly
- [ ] All notifications deliver
- [ ] Fine calculation is accurate
- [ ] Dark mode works
- [ ] Mobile responsive design intact
- [ ] All API endpoints responding
- [ ] Database queries performant
- [ ] No console errors

### Sample Test Data

**Categories:**
1. Fiction
2. Science
3. History
4. Technology
5. Biography

**Books:**
1. "The Great Gatsby" - F. Scott Fitzgerald
2. "A Brief History of Time" - Stephen Hawking
3. "The Code Breaker" - Walter Isaacson
4. "Clean Code" - Robert C. Martin
5. "The Origin of Species" - Charles Darwin

**Users:**
1. Student accounts (various)
2. Teacher/Admin accounts (various)

## Continuous Monitoring

After deployment, continuously monitor:
- Application errors (Sentry)
- Performance metrics (New Relic)
- Database performance (MongoDB Atlas)
- API response times
- User behavior (Mixpanel/Analytics)
- Uptime (UptimeRobot)

---

Complete testing ensures a robust and reliable application!
