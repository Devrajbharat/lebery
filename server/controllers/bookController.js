const Book = require('../models/Book');
const Category = require('../models/Category');
const { getSampleBooks } = require('../utils/sampleBookImport');

const getUploadedFile = (req, fieldName) => {
  if (!req.files || !req.files[fieldName] || req.files[fieldName].length === 0) {
    return null;
  }

  return req.files[fieldName][0];
};

const buildFileUrl = (req, fieldName, folderName) => {
  const file = getUploadedFile(req, fieldName);
  if (!file) {
    return null;
  }

  return `${req.protocol}://${req.get('host')}/uploads/${folderName}/${file.filename}`;
};

const normalizeBookPayload = (req) => {
  const payload = req.validatedData || req.body || {};
  const uploadedCover = buildFileUrl(req, 'coverImageFile', 'book-covers');
  const uploadedPdf = buildFileUrl(req, 'pdfFile', 'book-files');

  return {
    ...payload,
    title: payload.title?.trim(),
    author: payload.author?.trim(),
    isbn: payload.isbn?.trim(),
    description: payload.description?.trim() || '',
    content: payload.content?.trim() || '',
    readLink: payload.readLink?.trim() || null,
    pdfFile: uploadedPdf || payload.pdfFile?.trim() || null,
    coverImage: uploadedCover || payload.coverImage?.trim() || null,
  };
};

const ensureCategories = async (categoryNames) => {
  const uniqueNames = [...new Set(categoryNames.filter(Boolean))];
  const existing = await Category.find({ name: { $in: uniqueNames } });
  const categoryMap = new Map(existing.map((category) => [category.name, category]));

  const missingNames = uniqueNames.filter((name) => !categoryMap.has(name));

  if (missingNames.length > 0) {
    const created = await Category.insertMany(
      missingNames.map((name) => ({
        name,
        description: `${name} collection for the library catalog.`,
      }))
    );

    created.forEach((category) => categoryMap.set(category.name, category));
  }

  return categoryMap;
};

// Get all books with search
const getAllBooks = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (category) {
      query.category = category;
    }

    const safePage = parseInt(page, 10);
    const safeLimit = parseInt(limit, 10);
    const skip = (safePage - 1) * safeLimit;

    const books = await Book.find(query)
      .populate('category')
      .skip(skip)
      .limit(safeLimit)
      .sort({ createdAt: -1 });

    const total = await Book.countDocuments(query);

    res.json({
      books,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        pages: Math.ceil(total / safeLimit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPopularBooks = async (_req, res) => {
  try {
    const books = await Book.find({ isActive: true })
      .populate('category')
      .sort({ issuedCount: -1, createdAt: -1 })
      .limit(12);

    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRecentBooks = async (_req, res) => {
  try {
    const books = await Book.find({ isActive: true })
      .populate('category')
      .sort({ createdAt: -1 })
      .limit(12);

    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('category');
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBook = async (req, res) => {
  try {
    const { title, author, isbn, categoryId, quantity, description, content, readLink, pdfFile, coverImage } =
      normalizeBookPayload(req);

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({ message: 'Book with this ISBN already exists' });
    }

    const book = new Book({
      title,
      author,
      isbn,
      category: categoryId,
      quantity,
      availableQuantity: quantity,
      description,
      content,
      readLink,
      pdfFile,
      coverImage,
    });

    await book.save();
    await book.populate('category');

    res.status(201).json({
      message: 'Book created successfully',
      book,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = normalizeBookPayload(req);

    if (updates.categoryId) {
      const category = await Category.findById(updates.categoryId);
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      updates.category = updates.categoryId;
      delete updates.categoryId;
    }

    if (!updates.coverImage) {
      delete updates.coverImage;
    }
    if (!updates.readLink) {
      delete updates.readLink;
    }
    if (!updates.pdfFile) {
      delete updates.pdfFile;
    }

    const book = await Book.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate('category');

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({
      message: 'Book updated successfully',
      book,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const importSampleBooks = async (req, res) => {
  try {
    const requestedLimit = Math.min(Math.max(parseInt(req.body?.limit || '100', 10), 1), 100);
    const sampleBooks = await getSampleBooks(requestedLimit);
    const categories = await ensureCategories(sampleBooks.map((book) => book.categoryName));
    const existingBooks = await Book.find({
      isbn: { $in: sampleBooks.map((book) => book.isbn) },
    });
    const existingMap = new Map(existingBooks.map((book) => [book.isbn, book]));
    const existingSet = new Set(existingBooks.map((book) => book.isbn));

    const booksToRefresh = sampleBooks.filter((book) => existingSet.has(book.isbn));
    await Promise.all(
      booksToRefresh.map(async (sample) => {
        const existing = existingMap.get(sample.isbn);
        if (!existing) return;

        existing.description = existing.description || sample.description;
        existing.content = existing.content || sample.content;
        existing.readLink = existing.readLink || sample.readLink;
        existing.coverImage = existing.coverImage || sample.coverImage;
        if (!existing.category && categories.get(sample.categoryName)) {
          existing.category = categories.get(sample.categoryName)._id;
        }
        await existing.save();
      })
    );

    const booksToInsert = sampleBooks
      .filter((book) => !existingSet.has(book.isbn))
      .map((book) => ({
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        category: categories.get(book.categoryName)._id,
        quantity: book.quantity,
        availableQuantity: book.quantity,
        description: book.description,
        content: book.content,
        readLink: book.readLink,
        pdfFile: book.pdfFile,
        coverImage: book.coverImage,
      }));

    let insertedCount = 0;
    if (booksToInsert.length > 0) {
      await Book.insertMany(booksToInsert, { ordered: false });
      insertedCount = booksToInsert.length;
    }

    const totalBooks = await Book.countDocuments({ isActive: true });

    res.json({
      message:
        insertedCount > 0
          ? `${insertedCount} sample books imported successfully`
          : 'Sample books already exist',
      insertedCount,
      totalBooks,
      source: sampleBooks[0]?.sourceLabel || 'Sample Library Collection',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllBooks,
  getPopularBooks,
  getRecentBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  importSampleBooks,
};
