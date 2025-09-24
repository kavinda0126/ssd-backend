const { body, param } = require('express-validator');

/**
 * Validation rules for mobile mechanical service requests
 */
const mobileServiceRules = [
  body('cusName')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Customer name contains invalid characters')
    .isLength({ max: 100 })
    .withMessage('Customer name too long'),
    
  body('cusEmail')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email format')
    .isLength({ max: 100 })
    .withMessage('Email too long'),
    
  body('vehicleNo')
    .trim()
    .notEmpty()
    .withMessage('Vehicle number is required')
    .matches(/^[A-Z0-9\-\s]+$/i)
    .withMessage('Vehicle number contains invalid characters')
    .isLength({ max: 20 })
    .withMessage('Vehicle number too long'),
    
  body('reqDate')
    .isISO8601()
    .withMessage('Invalid request date format')
    .custom((value) => {
      const reqDate = new Date(value);
      const now = new Date();
      now.setHours(0, 0, 0, 0); // Reset time to start of day
      if (reqDate < now) {
        throw new Error('Request date cannot be in the past');
      }
      return true;
    }),
    
  body('reqTime')
    .trim()
    .notEmpty()
    .withMessage('Request time is required')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid time format (HH:MM)'),
    
  body('reqLocation')
    .trim()
    .notEmpty()
    .withMessage('Request location is required')
    .isLength({ max: 200 })
    .withMessage('Location too long')
    .custom((value) => {
      const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
      if (dangerous.test(value)) {
        throw new Error('Location contains potentially dangerous content');
      }
      return true;
    }),
    
  body('issue')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Issue description too long')
    .custom((value) => {
      if (value) {
        const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
        if (dangerous.test(value)) {
          throw new Error('Issue description contains potentially dangerous content');
        }
      }
      return true;
    }),
    
  body('contactNo')
    .trim()
    .notEmpty()
    .withMessage('Contact number is required')
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Invalid contact number format')
    .isLength({ max: 20 })
    .withMessage('Contact number too long'),
    
  body('additionalInfo')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Additional information too long')
    .custom((value) => {
      if (value) {
        const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
        if (dangerous.test(value)) {
          throw new Error('Additional information contains potentially dangerous content');
        }
      }
      return true;
    })
];

/**
 * Validation rules for emergency breakdown requests
 */
const breakdownRequestRules = [
  body('cusName')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Customer name contains invalid characters')
    .isLength({ max: 100 })
    .withMessage('Customer name too long'),
    
  body('cusEmail')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email format')
    .isLength({ max: 100 })
    .withMessage('Email too long'),
    
  body('vehicleNo')
    .trim()
    .notEmpty()
    .withMessage('Vehicle number is required')
    .matches(/^[A-Z0-9\-\s]+$/i)
    .withMessage('Vehicle number contains invalid characters')
    .isLength({ max: 20 })
    .withMessage('Vehicle number too long'),
    
  body('reqLocation')
    .trim()
    .notEmpty()
    .withMessage('Breakdown location is required')
    .isLength({ max: 200 })
    .withMessage('Location too long')
    .custom((value) => {
      const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
      if (dangerous.test(value)) {
        throw new Error('Location contains potentially dangerous content');
      }
      return true;
    }),
    
  body('issue')
    .trim()
    .notEmpty()
    .withMessage('Issue description is required')
    .isLength({ max: 1000 })
    .withMessage('Issue description too long')
    .custom((value) => {
      const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
      if (dangerous.test(value)) {
        throw new Error('Issue description contains potentially dangerous content');
      }
      return true;
    }),
    
  body('contactNo')
    .trim()
    .notEmpty()
    .withMessage('Contact number is required')
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Invalid contact number format')
    .isLength({ max: 20 })
    .withMessage('Contact number too long'),
    
  body('urgency')
    .optional()
    .isIn(['Low', 'Medium', 'High', 'Critical'])
    .withMessage('Invalid urgency level'),
    
  body('estimatedArrival')
    .optional()
    .isISO8601()
    .withMessage('Invalid estimated arrival time format')
];

/**
 * Validation rules for vehicle carrier requests
 */
const carrierRequestRules = [
  body('cusName')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Customer name contains invalid characters')
    .isLength({ max: 100 })
    .withMessage('Customer name too long'),
    
  body('cusEmail')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email format')
    .isLength({ max: 100 })
    .withMessage('Email too long'),
    
  body('vehicleNo')
    .trim()
    .notEmpty()
    .withMessage('Vehicle number is required')
    .matches(/^[A-Z0-9\-\s]+$/i)
    .withMessage('Vehicle number contains invalid characters')
    .isLength({ max: 20 })
    .withMessage('Vehicle number too long'),
    
  body('reqDate')
    .isISO8601()
    .withMessage('Invalid request date format')
    .custom((value) => {
      const reqDate = new Date(value);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      if (reqDate < now) {
        throw new Error('Request date cannot be in the past');
      }
      return true;
    }),
    
  body('reqTime')
    .trim()
    .notEmpty()
    .withMessage('Request time is required')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid time format (HH:MM)'),
    
  body('reqLocation')
    .trim()
    .notEmpty()
    .withMessage('Pickup location is required')
    .isLength({ max: 200 })
    .withMessage('Location too long')
    .custom((value) => {
      const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
      if (dangerous.test(value)) {
        throw new Error('Location contains potentially dangerous content');
      }
      return true;
    }),
    
  body('destination')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Destination too long')
    .custom((value) => {
      if (value) {
        const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
        if (dangerous.test(value)) {
          throw new Error('Destination contains potentially dangerous content');
        }
      }
      return true;
    }),
    
  body('contactNo')
    .trim()
    .notEmpty()
    .withMessage('Contact number is required')
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Invalid contact number format')
    .isLength({ max: 20 })
    .withMessage('Contact number too long'),
    
  body('additionalInfo')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Additional information too long')
    .custom((value) => {
      if (value) {
        const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
        if (dangerous.test(value)) {
          throw new Error('Additional information contains potentially dangerous content');
        }
      }
      return true;
    }),
    
  body('vehicleType')
    .optional()
    .isIn(['Car', 'Van', 'Truck', 'Motorcycle', 'Bus', 'Other'])
    .withMessage('Invalid vehicle type'),
    
  body('carrierType')
    .optional()
    .isIn(['Flatbed', 'Enclosed', 'Open', 'Specialized'])
    .withMessage('Invalid carrier type')
];

/**
 * Validation rules for technician assignment
 */
const technicianAssignmentRules = [
  body('technician')
    .trim()
    .notEmpty()
    .withMessage('Technician name is required')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Technician name contains invalid characters')
    .isLength({ max: 100 })
    .withMessage('Technician name too long'),
    
  body('assignedDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid assigned date format'),
    
  body('estimatedCompletion')
    .optional()
    .isISO8601()
    .withMessage('Invalid estimated completion date format')
    .custom((value, { req }) => {
      if (value && req.body.assignedDate) {
        const assignedDate = new Date(req.body.assignedDate);
        const completionDate = new Date(value);
        if (completionDate < assignedDate) {
          throw new Error('Estimated completion date cannot be before assigned date');
        }
      }
      return true;
    }),
    
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes too long')
    .custom((value) => {
      if (value) {
        const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
        if (dangerous.test(value)) {
          throw new Error('Notes contain potentially dangerous content');
        }
      }
      return true;
    })
];

/**
 * Validation rules for MongoDB ObjectId parameters
 */
const mongoIdParamRules = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format')
];

module.exports = {
  mobileServiceRules,
  breakdownRequestRules,
  carrierRequestRules,
  technicianAssignmentRules,
  mongoIdParamRules
};