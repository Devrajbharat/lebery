const Request = require('../models/Request');
const IssuedBook = require('../models/IssuedBook');
const Book = require('../models/Book');
const Notification = require('../models/Notification');
const Fine = require('../models/Fine');
const { getDueDate, calculateFine } = require('../utils/fineCalculation');

// Create issue request (student)
const createIssueRequest = async (req, res) => {
  try {
    const { bookId } = req.validatedData;
    const studentId = req.user.id;

    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book || !book.isActive) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if book is available
    if (book.availableQuantity <= 0) {
      return res.status(400).json({ message: 'Book is not available. You can reserve it.' });
    }

    // Check if already issued
    const existingIssue = await IssuedBook.findOne({
      student: studentId,
      book: bookId,
      status: { $in: ['issued', 'overdue'] },
    });

    if (existingIssue) {
      return res.status(400).json({ message: 'You have already issued this book' });
    }

    // Check for pending request
    const existingRequest = await Request.findOne({
      student: studentId,
      book: bookId,
      type: 'issue',
      status: 'pending',
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You already have a pending request for this book' });
    }

    const request = new Request({
      student: studentId,
      book: bookId,
      type: 'issue',
    });

    await request.save();
    await request.populate('student book');

    res.status(201).json({
      message: 'Issue request submitted successfully',
      request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create return request (student)
const createReturnRequest = async (req, res) => {
  try {
    const { issuedBookId } = req.body;
    const studentId = req.user.id;

    // Check if issued book exists
    const issuedBook = await IssuedBook.findById(issuedBookId);
    if (!issuedBook) {
      return res.status(404).json({ message: 'Issued book record not found' });
    }

    if (issuedBook.student.toString() !== studentId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (issuedBook.status === 'returned') {
      return res.status(400).json({ message: 'Book is already returned' });
    }

    // Check for pending return request
    const existingRequest = await Request.findOne({
      student: studentId,
      type: 'return',
      status: 'pending',
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You already have a pending return request' });
    }

    const request = new Request({
      student: studentId,
      book: issuedBook.book,
      type: 'return',
    });

    await request.save();

    res.status(201).json({
      message: 'Return request submitted successfully',
      request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Direct student return
const studentReturnBook = async (req, res) => {
  try {
    const { issuedBookId } = req.params;
    const studentId = req.user.id;

    const issuedBook = await IssuedBook.findById(issuedBookId).populate('book');
    if (!issuedBook) {
      return res.status(404).json({ message: 'Issued book record not found' });
    }

    if (issuedBook.student.toString() !== studentId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (issuedBook.status === 'returned') {
      return res.status(400).json({ message: 'Book is already returned' });
    }

    const book = await Book.findById(issuedBook.book._id || issuedBook.book);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    issuedBook.returnedDate = new Date();
    issuedBook.status = 'returned';
    await issuedBook.save();

    book.availableQuantity += 1;
    await book.save();

    const fine = calculateFine(issuedBook.dueDate);
    if (fine > 0) {
      const existingFine = await Fine.findOne({ issuedBook: issuedBook._id });
      if (!existingFine) {
        await Fine.create({
          student: studentId,
          issuedBook: issuedBook._id,
          amount: fine,
          reason: 'overdue',
        });
      }
    }

    await Request.create({
      student: studentId,
      book: book._id,
      type: 'return',
      status: 'approved',
      approvalDate: new Date(),
      notes: 'Returned directly by student from reading dashboard.',
    });

    await Notification.create({
      user: studentId,
      title: 'Book Returned',
      message: `You successfully returned "${book.title}".${fine > 0 ? ` Fine amount: ${fine}` : ''}`,
      type: 'return-confirmed',
      relatedBook: book._id,
      relatedIssue: issuedBook._id,
      isRead: false,
    });

    res.json({
      message: 'Book returned successfully',
      fine,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create reservation (student)
const createReservation = async (req, res) => {
  try {
    const { bookId } = req.validatedData;
    const studentId = req.user.id;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if already reserved
    const existingReservation = await Request.findOne({
      student: studentId,
      book: bookId,
      type: 'reservation',
      status: 'pending',
    });

    if (existingReservation) {
      return res.status(400).json({ message: 'You already have a pending reservation' });
    }

    const request = new Request({
      student: studentId,
      book: bookId,
      type: 'reservation',
    });

    await request.save();

    res.status(201).json({
      message: 'Reservation created successfully',
      request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get student requests
const getStudentRequests = async (req, res) => {
  try {
    const requests = await Request.find({ student: req.user.id })
      .populate('book student approvedBy')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all requests (teacher only)
const getAllRequests = async (req, res) => {
  try {
    const { type, status } = req.query;
    let query = {};

    if (type) query.type = type;
    if (status) query.status = status;

    const requests = await Request.find(query)
      .populate('student book approvedBy')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Approve issue request (teacher only)
const approveIssueRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const teacherId = req.user.id;

    const request = await Request.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.type !== 'issue') {
      return res.status(400).json({ message: 'Invalid request type' });
    }

    // Check book availability
    const book = await Book.findById(request.book);
    if (book.availableQuantity <= 0) {
      return res.status(400).json({ message: 'Book is not available' });
    }

    // Create issued book record
    const issuedBook = new IssuedBook({
      student: request.student,
      book: request.book,
      dueDate: getDueDate(),
    });

    await issuedBook.save();

    // Update book quantity
    book.availableQuantity -= 1;
    book.issuedCount += 1;
    await book.save();

    // Update request
    request.status = 'approved';
    request.approvedBy = teacherId;
    request.approvalDate = new Date();
    await request.save();

    // Create notification for student
    const notification = new Notification({
      user: request.student,
      title: 'Book Issued',
      message: `Your issue request for "${book.title}" has been approved and issued.`,
      type: 'approval',
      relatedBook: request.book,
      relatedIssue: issuedBook._id,
    });

    await notification.save();

    res.json({
      message: 'Request approved successfully',
      issuedBook,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reject issue request (teacher only)
const rejectIssueRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { rejectionReason } = req.body;

    const request = await Request.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = 'rejected';
    request.rejectionReason = rejectionReason || '';
    await request.save();

    // Create notification for student
    const book = await Book.findById(request.book);
    const notification = new Notification({
      user: request.student,
      title: 'Request Rejected',
      message: `Your issue request for "${book.title}" has been rejected.`,
      type: 'rejection',
      relatedBook: request.book,
    });

    await notification.save();

    res.json({ message: 'Request rejected successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Confirm return (teacher only)
const confirmReturn = async (req, res) => {
  try {
    const { issuedBookId } = req.params;

    const issuedBook = await IssuedBook.findById(issuedBookId);
    if (!issuedBook) {
      return res.status(404).json({ message: 'Issued book record not found' });
    }

    // Update book quantity
    const book = await Book.findById(issuedBook.book);
    book.availableQuantity += 1;
    await book.save();

    // Update issued book status
    issuedBook.returnedDate = new Date();
    issuedBook.status = 'returned';
    await issuedBook.save();

    // Check for fine
    const fine = calculateFine(issuedBook.dueDate);
    if (fine > 0) {
      const fineRecord = new Fine({
        student: issuedBook.student,
        issuedBook: issuedBookId,
        amount: fine,
        reason: 'overdue',
      });
      await fineRecord.save();
    }

    // Create notification for student
    const notification = new Notification({
      user: issuedBook.student,
      title: 'Return Confirmed',
      message: `Your return of "${book.title}" has been confirmed.${fine > 0 ? ` Fine amount: ${fine}` : ''}`,
      type: 'return-confirmed',
      relatedBook: issuedBook.book,
    });

    await notification.save();

    res.json({
      message: 'Return confirmed successfully',
      fine,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createIssueRequest,
  createReturnRequest,
  studentReturnBook,
  createReservation,
  getStudentRequests,
  getAllRequests,
  approveIssueRequest,
  rejectIssueRequest,
  confirmReturn,
};
