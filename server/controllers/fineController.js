const Fine = require('../models/Fine');

// Get student fines
const getStudentFines = async (req, res) => {
  try {
    const fines = await Fine.find({ student: req.user.id })
      .populate('issuedBook')
      .sort({ createdAt: -1 });

    const totalFine = fines.reduce((sum, fine) => {
      return sum + (fine.isPaid ? 0 : fine.amount);
    }, 0);

    res.json({ fines, totalFine });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all fines (teacher only)
const getAllFines = async (req, res) => {
  try {
    const { studentId, isPaid } = req.query;
    let query = {};

    if (studentId) query.student = studentId;
    if (isPaid !== undefined) query.isPaid = isPaid === 'true';

    const fines = await Fine.find(query)
      .populate('student issuedBook')
      .sort({ createdAt: -1 });

    res.json(fines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update fine (teacher only)
const updateFine = async (req, res) => {
  try {
    const { fineId } = req.params;
    const { amount } = req.validatedData;

    const fine = await Fine.findByIdAndUpdate(
      fineId,
      { amount },
      { new: true }
    ).populate('student issuedBook');

    if (!fine) {
      return res.status(404).json({ message: 'Fine not found' });
    }

    res.json({
      message: 'Fine updated successfully',
      fine,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark fine as paid (teacher only)
const markFinePaid = async (req, res) => {
  try {
    const { fineId } = req.params;

    const fine = await Fine.findByIdAndUpdate(
      fineId,
      { isPaid: true, paidDate: new Date() },
      { new: true }
    ).populate('student issuedBook');

    if (!fine) {
      return res.status(404).json({ message: 'Fine not found' });
    }

    res.json({
      message: 'Fine marked as paid',
      fine,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStudentFines, getAllFines, updateFine, markFinePaid };
