const jwt = require('jsonwebtoken');

const generateToken = (userData) => {
  return jwt.sign(
    {
      id: userData._id,
      email: userData.email,
      role: userData.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

module.exports = { generateToken };
