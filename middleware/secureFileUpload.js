const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

/**
 * File type validation based on MIME type and file signature
 */
const validateFileType = (file) => {
  const allowedMimeTypes = {
    'image/jpeg': [0xFF, 0xD8, 0xFF],
    'image/png': [0x89, 0x50, 0x4E, 0x47],
    'image/jpg': [0xFF, 0xD8, 0xFF],
    'application/pdf': [0x25, 0x50, 0x44, 0x46]
  };

  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.pdf'];
  const fileExtension = path.extname(file.originalname).toLowerCase();
  
  // Check file extension
  if (!allowedExtensions.includes(fileExtension)) {
    return false;
  }

  // Check MIME type
  if (!allowedMimeTypes[file.mimetype]) {
    return false;
  }

  // Check file signature (magic bytes) if buffer is available
  if (file.buffer && file.buffer.length > 0) {
    const signature = allowedMimeTypes[file.mimetype];
    for (let i = 0; i < signature.length; i++) {
      if (file.buffer[i] !== signature[i]) {
        return false;
      }
    }
  }

  return true;
};

/**
 * Scans file content for potentially malicious patterns
 */
const scanFileContent = (buffer) => {
  const maliciousPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /vbscript:/gi,
    /onload\s*=/gi,
    /onerror\s*=/gi,
    /onclick\s*=/gi,
    /<%[\s\S]*?%>/g, // Server-side scripts
    /<\?php[\s\S]*?\?>/g, // PHP scripts
    /eval\s*\(/gi,
    /document\.write/gi,
    /window\.location/gi
  ];

  const content = buffer.toString('utf8');
  
  for (const pattern of maliciousPatterns) {
    if (pattern.test(content)) {
      return false;
    }
  }

  return true;
};

/**
 * File filter function for multer
 */
const fileFilter = (req, file, cb) => {
  try {
    // Validate file type
    if (!validateFileType(file)) {
      return cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'), false);
    }

    // Check file size (additional check beyond multer limits)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size && file.size > maxSize) {
      return cb(new Error('File too large. Maximum size is 5MB.'), false);
    }

    cb(null, true);
  } catch (error) {
    cb(new Error('File validation failed'), false);
  }
};

/**
 * Memory storage configuration for multer
 */
const storage = multer.memoryStorage();

/**
 * Multer configuration with security settings
 */
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 10, // Maximum 10 files per request
    fields: 20, // Maximum 20 non-file fields
    fieldNameSize: 100, // Maximum field name size
    fieldSize: 1024 * 1024 // Maximum field value size (1MB)
  }
});

/**
 * Generates a secure filename to prevent directory traversal
 */
const generateSecureFilename = (originalname) => {
  // Remove any path information
  const basename = path.basename(originalname);
  const extension = path.extname(basename).toLowerCase();
  
  // Generate random filename
  const randomName = crypto.randomBytes(16).toString('hex');
  const timestamp = Date.now();
  
  return `${timestamp}_${randomName}${extension}`;
};

/**
 * Validates uploaded file after multer processing
 */
const validateUploadedFile = (req, res, next) => {
  if (!req.files && !req.file) {
    return next();
  }

  const files = req.files ? Object.values(req.files).flat() : [req.file];
  
  for (const file of files) {
    if (!file) continue;

    // Additional file type validation
    if (!validateFileType(file)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file type detected'
      });
    }

    // Scan file content for malicious patterns
    if (file.buffer && !scanFileContent(file.buffer)) {
      return res.status(400).json({
        success: false,
        message: 'File contains potentially malicious content'
      });
    }

    // Generate secure filename
    file.secureFilename = generateSecureFilename(file.originalname);
  }

  next();
};

/**
 * File upload error handler
 */
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    let message = 'File upload error';
    
    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'File too large. Maximum size is 5MB.';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Too many files. Maximum 10 files allowed.';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected file field.';
        break;
      case 'LIMIT_FIELD_COUNT':
        message = 'Too many fields in request.';
        break;
      case 'LIMIT_FIELD_KEY':
        message = 'Field name too long.';
        break;
      case 'LIMIT_FIELD_VALUE':
        message = 'Field value too long.';
        break;
    }

    return res.status(400).json({
      success: false,
      message: message
    });
  }

  if (error.message.includes('Invalid file type') || 
      error.message.includes('File validation failed') ||
      error.message.includes('malicious content')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  next(error);
};

/**
 * Cleans up temporary files on error
 */
const cleanupTempFiles = (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(data) {
    // Clean up any temporary files if request failed
    if (res.statusCode >= 400 && req.files) {
      const files = Object.values(req.files).flat();
      files.forEach(file => {
        if (file.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    
    return originalSend.call(this, data);
  };
  
  next();
};

module.exports = {
  upload,
  generateSecureFilename,
  validateUploadedFile,
  handleUploadError,
  cleanupTempFiles,
  validateFileType,
  scanFileContent
};