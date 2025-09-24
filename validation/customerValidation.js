const { body } = require('express-validator');

/**
 * Validation rules for customer registration
 */
const customerRegistrationRules = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required')
    .isLength({ max: 100 })
    .withMessage('Email too long'),
    
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number and one special character'),
    
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name must contain only letters, spaces, hyphens and apostrophes'),
    
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Last name must contain only letters, spaces, hyphens and apostrophes'),
    
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Invalid phone number format')
    .isLength({ max: 20 })
    .withMessage('Phone number too long'),
    
  body('address')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address too long'),
    
  body('nic')
    .optional()
    .trim()
    .matches(/^([0-9]{9}[vVxX]|[0-9]{12})$/)
    .withMessage('Invalid NIC format'),
    
  body('birthDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid birth date format'),
    
  body('gender')
    .optional()
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Invalid gender value')
];

/**
 * Validation rules for customer login
 */
const customerLoginRules = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required')
    .isLength({ max: 100 })
    .withMessage('Email too long'),
    
  body('password')
    .isLength({ min: 1, max: 128 })
    .withMessage('Password is required')
    .notEmpty()
    .withMessage('Password cannot be empty')
];

/**
 * Validation rules for customer profile update
 */
const customerUpdateRules = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name must contain only letters, spaces, hyphens and apostrophes'),
    
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Last name must contain only letters, spaces, hyphens and apostrophes'),
    
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Invalid phone number format')
    .isLength({ max: 20 })
    .withMessage('Phone number too long'),
    
  body('address')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address too long'),
    
  body('nic')
    .optional()
    .trim()
    .matches(/^([0-9]{9}[vVxX]|[0-9]{12})$/)
    .withMessage('Invalid NIC format'),
    
  body('birthDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid birth date format'),
    
  body('gender')
    .optional()
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Invalid gender value')
];

/**
 * Validation rules for password reset
 */
const passwordResetRules = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required')
    .isLength({ max: 100 })
    .withMessage('Email too long')
];

/**
 * Validation rules for password change
 */
const passwordChangeRules = [
  body('currentPassword')
    .isLength({ min: 1, max: 128 })
    .withMessage('Current password is required'),
    
  body('newPassword')
    .isLength({ min: 8, max: 128 })
    .withMessage('New password must be between 8 and 128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, one number and one special character'),
    
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match new password');
      }
      return true;
    })
];

module.exports = {
  customerRegistrationRules,
  customerLoginRules,
  customerUpdateRules,
  passwordResetRules,
  passwordChangeRules
};