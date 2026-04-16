const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: error.details.map(d => d.message) 
      });
    }

    req.validatedData = value;
    next();
  };
};

const schemas = {
  signup: Joi.object({
    name: Joi.string().trim().required().min(3),
    email: Joi.string().trim().lowercase().email().required(),
    password: Joi.string().required().min(6),
    role: Joi.string().valid('student', 'teacher').required(),
  }),

  login: Joi.object({
    email: Joi.string().trim().lowercase().email().required(),
    password: Joi.string().required(),
  }),

  createBook: Joi.object({
    title: Joi.string().trim().required().min(2),
    author: Joi.string().trim().required(),
    isbn: Joi.string().trim().required(),
    categoryId: Joi.string().required(),
    quantity: Joi.number().required().min(1),
    description: Joi.string().allow(''),
    coverImage: Joi.string().uri().allow('', null),
    content: Joi.string().allow(''),
    readLink: Joi.string().uri().allow('', null),
    pdfFile: Joi.any(),
  }),

  updateBook: Joi.object({
    title: Joi.string().trim().min(2),
    author: Joi.string().trim(),
    isbn: Joi.string().trim(),
    categoryId: Joi.string(),
    quantity: Joi.number().min(0),
    description: Joi.string().allow(''),
    coverImage: Joi.string().uri().allow('', null),
    content: Joi.string().allow(''),
    readLink: Joi.string().uri().allow('', null),
    pdfFile: Joi.any(),
  }).min(1),

  createCategory: Joi.object({
    name: Joi.string().required().min(2),
    description: Joi.string().allow(''),
  }),

  issueRequest: Joi.object({
    bookId: Joi.string().required(),
  }),

  updateFine: Joi.object({
    amount: Joi.number().required().min(0),
  }),
};

module.exports = { validateRequest, schemas };
