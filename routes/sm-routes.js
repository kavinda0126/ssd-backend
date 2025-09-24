const RecordController = require("../controllers/sm/record-controller");
const quotationController = require("../controllers/sm/quotationController");
const reportController = require("../controllers/sm/reportController");
const job =require("../controllers/sm/jobscheduleController");
const { handleValidationErrors } = require("../middleware/inputValidation");
const { validateUploadedFile, handleUploadError, cleanupTempFiles } = require("../middleware/secureFileUpload");
const { 
  serviceRecordRules, 
  quotationRules, 
  serviceReportRules, 
  jobScheduleRules,
  mongoIdParamRules 
} = require("../validation/serviceValidation");
const router = require("express").Router();

router.get("/records", RecordController.getRecords);

router.get("/record/:id", mongoIdParamRules, handleValidationErrors, RecordController.getRecordById);

router.post("/records", cleanupTempFiles, validateUploadedFile, serviceRecordRules, handleValidationErrors, RecordController.createRecord);

router.delete("/archive-record/:id", mongoIdParamRules, handleValidationErrors, RecordController.deleteRecordById);

router.patch("/update-record/:id", cleanupTempFiles, validateUploadedFile, mongoIdParamRules, serviceRecordRules, handleValidationErrors, RecordController.updateRecordById);

// Route to create a new quotation
router.post("/quotations", quotationRules, handleValidationErrors, quotationController.createQuotation);

// Route to get all quotations
router.get("/quotations", quotationController.getAllQuotations);

// DELETE /api/sm/quotations/:id
router.delete("/quotations/:id", mongoIdParamRules, handleValidationErrors, quotationController.deleteQuotation);

// POST /api/submit-report
router.post("/reports", serviceReportRules, handleValidationErrors, reportController.submitReport);

// GET: /api/sm/reports
router.get("/reports", reportController.getAllReports);

router.get("/reports/:id", reportController.getReportById);

//job schedule
router.post("/assign-job", job.assignedJob);

router.get("/jobs", job.getAllJobs);

// Route to get count of service reports
router.get('/count', reportController.getCountOfServiceReports);

// Route to get count of all records
router.get("/records/count", RecordController.getRecordCount);

// Route to get count of all quotations
router.get("/quotations/count", quotationController.getQuotationCount);



// File upload error handler
router.use(handleUploadError);

module.exports = router;