const User = require('../models/User');
const Book = require('../models/Book');
const IssuedBook = require('../models/IssuedBook');
const Request = require('../models/Request');
const Fine = require('../models/Fine');
const { calculateFine } = require('../utils/fineCalculation');

// Get student dashboard data
const getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Issued books
    const issuedBooks = await IssuedBook.find({
      student: studentId,
      status: { $in: ['issued', 'overdue'] },
    })
      .populate('book')
      .sort({ dueDate: 1 });

    // Calculate fine for each issued book
    const booksWithFine = issuedBooks.map(issue => ({
      ...issue.toObject(),
      fine: calculateFine(issue.dueDate),
    }));

    // Pending fines
    const unpaidFines = await Fine.find({
      student: studentId,
      isPaid: false,
    });

    const totalFine = unpaidFines.reduce((sum, fine) => sum + fine.amount, 0);

    // Borrow history
    const borrowHistory = await IssuedBook.find({
      student: studentId,
      status: 'returned',
    })
      .populate('book')
      .sort({ returnedDate: -1 })
      .limit(5);

    // Pending requests count
    const pendingRequests = await Request.countDocuments({
      student: studentId,
      status: 'pending',
    });

    res.json({
      issuedBooks: booksWithFine,
      borrowHistory,
      totalFine,
      pendingRequests,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get borrow history
const getBorrowHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const total = await IssuedBook.countDocuments({
      student: req.user.id,
      status: 'returned',
    });

    const history = await IssuedBook.find({
      student: req.user.id,
      status: 'returned',
    })
      .populate('book')
      .sort({ returnedDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      history,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get teacher dashboard data
const getTeacherDashboard = async (req, res) => {
  try {
    // Total stats
    const totalBooks = await Book.countDocuments({ isActive: true });
    const totalStudents = await User.countDocuments({ role: 'student', isActive: true });
    const issuedBooksCount = await IssuedBook.countDocuments({
      status: { $in: ['issued', 'overdue'] },
    });

    // Overdue books
    const overdueBooks = await IssuedBook.find({
      status: { $in: ['issued', 'overdue'] },
    })
      .populate('student book')
      .sort({ dueDate: 1 })
      .limit(10);

    // Calculate fines
    const overdueWithFines = overdueBooks.map(issue => ({
      ...issue.toObject(),
      fine: calculateFine(issue.dueDate),
    }));

    // Recent requests
    const recentRequests = await Request.find()
      .populate('student book')
      .sort({ createdAt: -1 })
      .limit(5);

    // Pending issue requests count
    const pendingIssueRequests = await Request.countDocuments({
      type: 'issue',
      status: 'pending',
    });

    // Unpaid fines total
    const unpaidFines = await Fine.find({ isPaid: false });
    const totalUnpaidFines = unpaidFines.reduce((sum, fine) => sum + fine.amount, 0);

    res.json({
      totalBooks,
      totalStudents,
      issuedBooksCount,
      overdueBooks: overdueWithFines,
      recentRequests,
      pendingIssueRequests,
      totalUnpaidFines,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get overdue books report
const getOverdueReport = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const total = await IssuedBook.countDocuments({
      status: { $in: ['issued', 'overdue'] },
    });

    const overdueBooks = await IssuedBook.find({
      status: { $in: ['issued', 'overdue'] },
    })
      .populate('student book')
      .sort({ dueDate: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const booksWithFines = overdueBooks.map(issue => ({
      ...issue.toObject(),
      fine: calculateFine(issue.dueDate),
    }));

    res.json({
      overdueBooks: booksWithFines,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get issued books report
const getIssuedBooksReport = async (req, res) => {
  try {
    const { page = 1, limit = 10, studentId } = req.query;
    const skip = (page - 1) * limit;

    let query = { status: { $in: ['issued', 'overdue'] } };
    if (studentId) query.student = studentId;

    const total = await IssuedBook.countDocuments(query);

    const issuedBooks = await IssuedBook.find(query)
      .populate('student book')
      .sort({ issuedDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const booksWithFines = issuedBooks.map(issue => ({
      ...issue.toObject(),
      fine: calculateFine(issue.dueDate),
    }));

    res.json({
      issuedBooks: booksWithFines,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStudentDashboard,
  getBorrowHistory,
  getTeacherDashboard,
  getOverdueReport,
  getIssuedBooksReport,
};
