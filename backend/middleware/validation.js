const { body, validationResult } = require('express-validator');

/**
 * Validation middleware
 * Checks for validation errors
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }
  next();
};

/**
 * User registration validation rules
 */
const registerValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['patient', 'doctor', 'admin'])
    .withMessage('Invalid role')
];

/**
 * Login validation rules
 */
const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

/**
 * Patient registration validation
 */
const patientValidation = [
  body('age').isInt({ min: 0, max: 150 }).withMessage('Valid age is required'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Valid gender is required'),
  body('symptoms').isArray().withMessage('Symptoms must be an array'),
  body('painLevel').isInt({ min: 1, max: 10 }).withMessage('Pain level must be 1-10')
];

/**
 * Queue join validation
 */
const queueJoinValidation = [
  body('symptoms').isArray().withMessage('Symptoms must be an array'),
  body('painLevel').isInt({ min: 1, max: 10 }).withMessage('Pain level must be 1-10')
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  patientValidation,
  queueJoinValidation
};