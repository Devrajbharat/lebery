const calculateFine = (dueDate) => {
  const today = new Date();
  const fine = new Date(dueDate);

  if (today <= fine) {
    return 0;
  }

  const diffTime = Math.abs(today - fine);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays * parseInt(process.env.FINE_PER_DAY || 10);
};

const getDueDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + parseInt(process.env.MAX_ISSUE_DAYS || 14));
  return date;
};

module.exports = { calculateFine, getDueDate };
