const ConsultationService = require('../../services/consultationService');
const { BusinessError, AuthorizationError } = require('../../middleware/secureErrorHandler');
const { logBusinessOperation } = require('../../utils/auditLogger');
const multer = require("multer");
const path = require("path");
const { initializeApp } = require("firebase/app");
const { getStorage, ref, getDownloadURL, uploadBytesResumable } = require("firebase/storage");
const { deleteObject } = require("firebase/storage");
const { firebaseConfig } = require("../../config/firebase-config");

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const fb_storage = getStorage(firebaseApp);

// Secure file upload configuration
const fb_upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { 
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 1 // Only one file per consultation
  },
  fileFilter: (req, file, cb) => {
    // Only allow specific file types
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'), false);
    }
  }
}).single("files");

class SecureConsultationController {
  // Create consultation with secure file handling
  static async createConsultation(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      // Handle file upload securely
      fb_upload(req, res, async function (err) {
        try {
          if (err instanceof multer.MulterError) {
            throw new BusinessError(`File upload error: ${err.message}`);
          } else if (err) {
            throw new BusinessError(`File upload error: ${err.message}`);
          }

          let fileUrl = null;
          
          // Handle file upload if present
          if (req.file) {
            const dateTime = new Date().toISOString().replace(/[:.]/g, '-');
            const sanitizedFileName = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
            const storageRef = ref(fb_storage, `/CAM/consultations/${userId}/${sanitizedFileName}_${dateTime}${path.extname(req.file.originalname)}`);

            const metadata = {
              contentType: req.file.mimetype,
              customMetadata: {
                uploadedBy: userId,
                uploadedAt: new Date().toISOString()
              }
            };

            const snapshot = await uploadBytesResumable(storageRef, req.file.buffer, metadata);
            fileUrl = await getDownloadURL(snapshot.ref);
          }

          // Prepare consultation data
          const consultationData = {
            name: req.body.name,
            vehicleType: req.body.vehicleType,
            component: req.body.component,
            issue: req.body.issue,
            files: fileUrl ? [fileUrl] : []
          };

          // Create consultation through service layer
          const consultation = await ConsultationService.createConsultation(
            consultationData, 
            userId, 
            userRole
          );

          res.status(201).json({
            success: true,
            message: 'Consultation created successfully',
            data: consultation
          });
        } catch (error) {
          next(error);
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all consultations with proper authorization
  static async getConsultation(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      const filters = {
        status: req.query.status,
        priority: req.query.priority,
        category: req.query.category,
        vehicleType: req.query.vehicleType,
        dateFrom: req.query.dateFrom,
        dateTo: req.query.dateTo,
        limit: parseInt(req.query.limit) || 50,
        offset: parseInt(req.query.offset) || 0
      };

      const consultations = await ConsultationService.getAllConsultations(
        userId, 
        userRole, 
        filters
      );

      // Process file URLs for response
      const consultationData = await Promise.all(consultations.map(async (consultation) => {
        const fileUrls = [];
        if (consultation.files && consultation.files.length > 0) {
          for (const fileRef of consultation.files) {
            try {
              if (fileRef.startsWith('http')) {
                // Already a URL
                fileUrls.push(fileRef);
              } else {
                // Firebase storage reference
                const downloadUrl = await getDownloadURL(ref(fb_storage, fileRef));
                fileUrls.push(downloadUrl);
              }
            } catch (error) {
              console.error('Error getting file URL:', error);
              // Skip broken file references
            }
          }
        }
        
        return {
          ...consultation,
          fileUrls: fileUrls.length > 0 ? fileUrls : []
        };
      }));

      res.status(200).json({
        success: true,
        data: consultationData,
        count: consultationData.length
      });
    } catch (error) {
      next(error);
    }
  }

  // Get consultations by user ID
  static async getConsultationById(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      const targetUserId = req.params.userId;
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      // Only allow users to see their own consultations unless they're admin/staff
      if (userRole === 'customer' && userId !== targetUserId) {
        throw new AuthorizationError('Access denied to other user consultations');
      }

      const consultations = await ConsultationService.getAllConsultations(
        targetUserId, 
        userRole
      );

      // Process file URLs
      const consultationData = await Promise.all(consultations.map(async (consultation) => {
        const fileUrls = [];
        if (consultation.files && consultation.files.length > 0) {
          for (const fileRef of consultation.files) {
            try {
              if (fileRef.startsWith('http')) {
                fileUrls.push(fileRef);
              } else {
                const downloadUrl = await getDownloadURL(ref(fb_storage, fileRef));
                fileUrls.push(downloadUrl);
              }
            } catch (error) {
              console.error('Error getting file URL:', error);
            }
          }
        }
        
        return {
          ...consultation,
          fileUrls: fileUrls.length > 0 ? fileUrls : []
        };
      }));

      res.status(200).json({
        success: true,
        data: consultationData
      });
    } catch (error) {
      next(error);
    }
  }

  // Get consultation by consultation ID
  static async getConsultationByconsultId(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      const consultationId = req.params.consultId;
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      if (!consultationId) {
        throw new BusinessError('Consultation ID is required');
      }

      const consultation = await ConsultationService.getConsultationById(
        consultationId, 
        userId, 
        userRole
      );

      // Process file URLs
      let fileUrls = [];
      if (consultation.files && consultation.files.length > 0) {
        for (const fileRef of consultation.files) {
          try {
            if (fileRef.startsWith('http')) {
              fileUrls.push(fileRef);
            } else {
              const downloadUrl = await getDownloadURL(ref(fb_storage, fileRef));
              fileUrls.push(downloadUrl);
            }
          } catch (error) {
            console.error('Error getting file URL:', error);
          }
        }
      }

      const consultationData = {
        ...consultation,
        fileUrls: fileUrls.length > 0 ? fileUrls : []
      };

      res.status(200).json({
        success: true,
        data: consultationData
      });
    } catch (error) {
      next(error);
    }
  }

  // Update consultation solution (staff only)
  static async updateConsultationSolution(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      const consultationId = req.params.consultId;
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      if (userRole !== 'admin' && userRole !== 'staff') {
        throw new AuthorizationError('Only staff can update solutions');
      }

      const { solution } = req.body;
      
      if (!solution || solution.trim().length === 0) {
        throw new BusinessError('Solution cannot be empty');
      }

      const updateData = {
        solution: solution.trim(),
        status: 'resolved'
      };

      const updatedConsultation = await ConsultationService.updateConsultation(
        consultationId,
        updateData,
        userId,
        userRole
      );

      res.status(200).json({
        success: true,
        message: 'Solution updated successfully',
        data: updatedConsultation
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete solution (staff only)
  static async deleteSolution(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      const consultationId = req.params.consultId;
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      if (userRole !== 'admin' && userRole !== 'staff') {
        throw new AuthorizationError('Only staff can delete solutions');
      }

      const updateData = {
        solution: null,
        status: 'pending'
      };

      const updatedConsultation = await ConsultationService.updateConsultation(
        consultationId,
        updateData,
        userId,
        userRole
      );

      res.status(200).json({
        success: true,
        message: 'Solution deleted successfully',
        data: updatedConsultation
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete consultation with secure file cleanup
  static async deleteConsultationByConsultId(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      const consultationId = req.params.consultId;
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      // Get consultation first to access file references
      const consultation = await ConsultationService.getConsultationById(
        consultationId,
        userId,
        userRole
      );

      // Delete associated files from Firebase Storage
      if (consultation.files && consultation.files.length > 0) {
        for (const fileRef of consultation.files) {
          try {
            if (!fileRef.startsWith('http')) {
              // It's a storage reference, delete it
              const storageRef = ref(fb_storage, fileRef);
              await deleteObject(storageRef);
            }
          } catch (error) {
            console.error('Error deleting file:', error);
            // Continue with consultation deletion even if file deletion fails
          }
        }
      }

      // Delete consultation through service layer
      const result = await ConsultationService.deleteConsultation(
        consultationId,
        userId,
        userRole
      );

      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }

  // Update new solution (staff only)
  static async updateNewSolution(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      const consultationId = req.params.consultId;
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      if (userRole !== 'admin' && userRole !== 'staff') {
        throw new AuthorizationError('Only staff can update solutions');
      }

      const { newsolution } = req.body;
      
      if (!newsolution || newsolution.trim().length === 0) {
        throw new BusinessError('New solution cannot be empty');
      }

      const updateData = {
        solution: newsolution.trim(),
        status: 'resolved'
      };

      const updatedConsultation = await ConsultationService.updateConsultation(
        consultationId,
        updateData,
        userId,
        userRole
      );

      res.status(200).json({
        success: true,
        message: 'New solution updated successfully',
        data: updatedConsultation
      });
    } catch (error) {
      next(error);
    }
  }

  // Update consultation status (staff only)
  static async updateConsultationStatus(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      const consultationId = req.params.consultId;
      const { status } = req.body;
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      const updatedConsultation = await ConsultationService.updateConsultationStatus(
        consultationId,
        status,
        userId,
        userRole
      );

      res.status(200).json({
        success: true,
        message: 'Consultation status updated successfully',
        data: updatedConsultation
      });
    } catch (error) {
      next(error);
    }
  }

  // Get consultation statistics (admin/staff only)
  static async getConsultationStats(req, res, next) {
    try {
      const userId = req.userData?.userId;
      const userRole = req.userData?.role || 'customer';
      
      if (!userId) {
        throw new AuthorizationError('Authentication required');
      }

      if (userRole !== 'admin' && userRole !== 'staff') {
        throw new AuthorizationError('Only staff can view statistics');
      }

      const dateRange = {
        from: req.query.dateFrom,
        to: req.query.dateTo
      };

      const targetUserId = userRole === 'admin' ? null : userId;
      const stats = await ConsultationService.getConsultationStats(targetUserId, dateRange);

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = SecureConsultationController;