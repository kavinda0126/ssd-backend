const { body, param } = require('express-validator');

/**
 * Validation rules for vehicle data
 */
const vehicleRules = [
  body('vehicleNumber')
    .trim()
    .notEmpty()
    .withMessage('Vehicle number is required')
    .matches(/^[A-Z0-9\-\s]+$/i)
    .withMessage('Vehicle number contains invalid characters')
    .isLength({ max: 20 })
    .withMessage('Vehicle number too long'),
    
  body('make')
    .optional()
    .trim()
    .matches(/^[a-zA-Z0-9\s\-]+$/)
    .withMessage('Vehicle make contains invalid characters')
    .isLength({ max: 50 })
    .withMessage('Vehicle make too long'),
    
  body('model')
    .optional()
    .trim()
    .matches(/^[a-zA-Z0-9\s\-]+$/)
    .withMessage('Vehicle model contains invalid characters')
    .isLength({ max: 50 })
    .withMessage('Vehicle model too long'),
    
  body('year')
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() + 1 })
    .withMessage('Invalid vehicle year'),
    
  body('color')
    .optional()
    .trim()
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Vehicle color contains invalid characters')
    .isLength({ max: 30 })
    .withMessage('Vehicle color too long'),
    
  body('engineNumber')
    .optional()
    .trim()
    .matches(/^[A-Z0-9\-]+$/i)
    .withMessage('Engine number contains invalid characters')
    .isLength({ max: 50 })
    .withMessage('Engine number too long'),
    
  body('chassisNumber')
    .optional()
    .trim()
    .matches(/^[A-Z0-9\-]+$/i)
    .withMessage('Chassis number contains invalid characters')
    .isLength({ max: 50 })
    .withMessage('Chassis number too long'),
    
  body('ownerName')
    .optional()
    .trim()
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Owner name contains invalid characters')
    .isLength({ max: 100 })
    .withMessage('Owner name too long'),
    
  body('ownerContact')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Invalid contact number format')
    .isLength({ max: 20 })
    .withMessage('Contact number too long'),
    
  body('ownerEmail')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email format')
    .isLength({ max: 100 })
    .withMessage('Email too long'),
    
  body('registrationDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid registration date format'),
    
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes too long')
    .custom((value) => {
      const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
      if (dangerous.test(value)) {
        throw new Error('Notes contain potentially dangerous content');
      }
      return true;
    })
];

/**
 * Validation rules for service requests
 */
const serviceRequestRules = [
  body('vehicleNo')
    .trim()
    .notEmpty()
    .withMessage('Vehicle number is required')
    .matches(/^[A-Z0-9\-\s]+$/i)
    .withMessage('Vehicle number contains invalid characters')
    .isLength({ max: 20 })
    .withMessage('Vehicle number too long'),
    
  body('customerName')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Customer name contains invalid characters')
    .isLength({ max: 100 })
    .withMessage('Customer name too long'),
    
  body('customerEmail')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email format')
    .isLength({ max: 100 })
    .withMessage('Email too long'),
    
  body('customerPhone')
    .trim()
    .notEmpty()
    .withMessage('Customer phone is required')
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Invalid phone number format')
    .isLength({ max: 20 })
    .withMessage('Phone number too long'),
    
  body('serviceType')
    .trim()
    .notEmpty()
    .withMessage('Service type is required')
    .isIn(['Periodical', 'Mechanical', 'Accidental', 'Emergency', 'Other'])
    .withMessage('Invalid service type'),
    
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Service description is required')
    .isLength({ max: 1000 })
    .withMessage('Description too long')
    .custom((value) => {
      const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
      if (dangerous.test(value)) {
        throw new Error('Description contains potentially dangerous content');
      }
      return true;
    }),
    
  body('requestDate')
    .isISO8601()
    .withMessage('Invalid request date format'),
    
  body('preferredDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid preferred date format')
    .custom((value) => {
      if (value) {
        const preferredDate = new Date(value);
        const now = new Date();
        if (preferredDate < now) {
          throw new Error('Preferred date cannot be in the past');
        }
      }
      return true;
    }),
    
  body('urgency')
    .optional()
    .isIn(['Low', 'Medium', 'High', 'Critical'])
    .withMessage('Invalid urgency level'),
    
  body('estimatedCost')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Estimated cost must be a positive number'),
    
  body('status')
    .optional()
    .isIn(['Pending', 'Approved', 'In Progress', 'Completed', 'Cancelled'])
    .withMessage('Invalid status')
];

/**
 * Validation rules for vehicle inspection
 */
const vehicleInspectionRules = [
  body('vehicleId')
    .isMongoId()
    .withMessage('Invalid vehicle ID'),
    
  body('inspectorName')
    .trim()
    .notEmpty()
    .withMessage('Inspector name is required')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Inspector name contains invalid characters')
    .isLength({ max: 100 })
    .withMessage('Inspector name too long'),
    
  body('inspectionDate')
    .isISO8601()
    .withMessage('Invalid inspection date format'),
    
  body('mileage')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Mileage must be a positive integer'),
    
  body('condition')
    .trim()
    .notEmpty()
    .withMessage('Vehicle condition is required')
    .isIn(['Excellent', 'Good', 'Fair', 'Poor', 'Critical'])
    .withMessage('Invalid condition value'),
    
  body('issues')
    .optional()
    .isArray()
    .withMessage('Issues must be an array')
    .custom((issues) => {
      if (issues && issues.length > 0) {
        issues.forEach((issue, index) => {
          if (typeof issue !== 'string' || issue.trim().length === 0) {
            throw new Error(`Issue ${index + 1} must be a non-empty string`);
          }
          if (issue.length > 200) {
            throw new Error(`Issue ${index + 1} is too long`);
          }
          const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
          if (dangerous.test(issue)) {
            throw new Error(`Issue ${index + 1} contains potentially dangerous content`);
          }
        });
      }
      return true;
    }),
    
  body('recommendations')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Recommendations too long')
    .custom((value) => {
      if (value) {
        const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
        if (dangerous.test(value)) {
          throw new Error('Recommendations contain potentially dangerous content');
        }
      }
      return true;
    }),
    
  body('nextInspectionDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid next inspection date format')
    .custom((value) => {
      if (value) {
        const nextDate = new Date(value);
        const now = new Date();
        if (nextDate <= now) {
          throw new Error('Next inspection date must be in the future');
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
  vehicleRules,
  serviceRequestRules,
  vehicleInspectionRules,
  mongoIdParamRules
};