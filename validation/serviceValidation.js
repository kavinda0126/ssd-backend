const { body, param } = require('express-validator');

/**
 * Validation rules for service records
 */
const serviceRecordRules = [
  body('vnumber')
    .trim()
    .notEmpty()
    .withMessage('Vehicle number is required')
    .matches(/^[A-Z0-9\-\s]+$/i)
    .withMessage('Vehicle number contains invalid characters')
    .isLength({ max: 20 })
    .withMessage('Vehicle number too long'),
    
  body('startDate')
    .isISO8601()
    .withMessage('Invalid start date format')
    .custom((value) => {
      const date = new Date(value);
      const now = new Date();
      if (date > now) {
        throw new Error('Start date cannot be in the future');
      }
      return true;
    }),
    
  body('EndDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid end date format')
    .custom((value, { req }) => {
      if (value && req.body.startDate) {
        const startDate = new Date(req.body.startDate);
        const endDate = new Date(value);
        if (endDate < startDate) {
          throw new Error('End date cannot be before start date');
        }
      }
      return true;
    }),
    
  body('inumber')
    .optional()
    .trim()
    .matches(/^[A-Z0-9\-]+$/i)
    .withMessage('Invoice number contains invalid characters')
    .isLength({ max: 50 })
    .withMessage('Invoice number too long'),
    
  body('otherDetails')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Other details too long')
    .custom((value) => {
      // Remove potential script tags and dangerous content
      const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
      if (dangerous.test(value)) {
        throw new Error('Other details contain potentially dangerous content');
      }
      return true;
    })
];

/**
 * Validation rules for quotations
 */
const quotationRules = [
  body('vnumber')
    .trim()
    .notEmpty()
    .withMessage('Vehicle number is required')
    .matches(/^[A-Z0-9\-\s]+$/i)
    .withMessage('Vehicle number contains invalid characters')
    .isLength({ max: 20 })
    .withMessage('Vehicle number too long'),
    
  body('startDate')
    .isISO8601()
    .withMessage('Invalid start date format'),
    
  body('services')
    .isArray()
    .withMessage('Services must be an array')
    .custom((services) => {
      if (services.length === 0) {
        throw new Error('At least one service is required');
      }
      
      services.forEach((service, index) => {
        if (!service.name || typeof service.name !== 'string') {
          throw new Error(`Service ${index + 1} must have a valid name`);
        }
        if (!service.price || isNaN(parseFloat(service.price))) {
          throw new Error(`Service ${index + 1} must have a valid price`);
        }
        if (parseFloat(service.price) < 0) {
          throw new Error(`Service ${index + 1} price cannot be negative`);
        }
      });
      
      return true;
    }),
    
  body('borrowingItems')
    .optional()
    .isArray()
    .withMessage('Borrowing items must be an array')
    .custom((items) => {
      if (items && items.length > 0) {
        items.forEach((item, index) => {
          if (!item.name || typeof item.name !== 'string') {
            throw new Error(`Borrowing item ${index + 1} must have a valid name`);
          }
          if (item.price && isNaN(parseFloat(item.price))) {
            throw new Error(`Borrowing item ${index + 1} must have a valid price`);
          }
        });
      }
      return true;
    })
];

/**
 * Validation rules for service reports
 */
const serviceReportRules = [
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
    
  body('serviceType')
    .trim()
    .notEmpty()
    .withMessage('Service type is required')
    .isIn(['Periodical', 'Mechanical', 'Accidental', 'Other'])
    .withMessage('Invalid service type'),
    
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description too long')
    .custom((value) => {
      const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
      if (dangerous.test(value)) {
        throw new Error('Description contains potentially dangerous content');
      }
      return true;
    }),
    
  body('serviceDoneTechnicianId')
    .optional()
    .isMongoId()
    .withMessage('Invalid technician ID'),
    
  body('testDoneTechnicianId')
    .optional()
    .isMongoId()
    .withMessage('Invalid test technician ID')
];

/**
 * Validation rules for job scheduling
 */
const jobScheduleRules = [
  body('date')
    .isISO8601()
    .withMessage('Invalid date format')
    .custom((value) => {
      const date = new Date(value);
      const now = new Date();
      now.setHours(0, 0, 0, 0); // Reset time to start of day
      if (date < now) {
        throw new Error('Job date cannot be in the past');
      }
      return true;
    }),
    
  body('task')
    .trim()
    .notEmpty()
    .withMessage('Task description is required')
    .isLength({ max: 500 })
    .withMessage('Task description too long')
    .custom((value) => {
      const dangerous = /<script|javascript:|vbscript:|onload|onerror|onclick/gi;
      if (dangerous.test(value)) {
        throw new Error('Task description contains potentially dangerous content');
      }
      return true;
    }),
    
  body('technician')
    .trim()
    .notEmpty()
    .withMessage('Technician is required')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Technician name contains invalid characters')
    .isLength({ max: 100 })
    .withMessage('Technician name too long')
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
  serviceRecordRules,
  quotationRules,
  serviceReportRules,
  jobScheduleRules,
  mongoIdParamRules
};