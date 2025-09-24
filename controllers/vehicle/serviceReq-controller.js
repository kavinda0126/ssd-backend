const { initializeApp } = require("firebase/app");
const {
  getStorage,
  ref,
  getDownloadURL,
  uploadBytesResumable,
  deleteObject,
} = require("firebase/storage");
const multer = require("multer");
const { firebaseConfig } = require("../../config/firebase-config");
const ServiceRequestModel = require("../../models/vehicle/serviceRequestModel");
const HttpError = require("../../models/http-error");
const path = require("path");

// Initialize a firebase application
const firebaseApp = initializeApp(firebaseConfig);

// Initialize Cloud Storage and get a reference to the service
const storage = getStorage(firebaseApp);

// Setting up multer as a middleware to grab file uploads
const upload = multer({ storage: multer.memoryStorage() }).single("report"); // Specify the file field name

const logger = require("../../logger");
// Create a new service request
exports.createServiceReq = async (req, res) => {
  logger.info('[createServiceReq] Request received', { body: req.body, ip: req.ip });
  try {
    upload(req, res, async function (err) {
      if (err instanceof multer.MulterError) {
        logger.error('[createServiceReq] File upload error', { error: err.message, ip: req.ip });
        return res.status(400).json({ error: err.message });
      } else if (err) {
        logger.error('[createServiceReq] File upload error', { error: err.message, ip: req.ip });
        return res.status(500).json({ error: err.message });
      }
      const serviceReqData = req.body;
      const reportFile = req.file;
      const dateTime = giveCurrentDateTime();
      const storageRef = ref(
        storage,
        `supervisor/${dateTime}_${reportFile.originalname}`
      );
      const metadata = {
        contentType: reportFile.mimetype,
      };
      const snapshot = await uploadBytesResumable(
        storageRef,
        reportFile.buffer,
        metadata
      );
      const reportFilePath = await getDownloadURL(snapshot.ref);
      const newServiceReq = new ServiceRequestModel({
        ...serviceReqData,
        report: reportFilePath,
      });
      try {
        await newServiceReq.save();
        logger.info('[createServiceReq] Service request created', { id: newServiceReq._id, ip: req.ip });
        res.status(201).json({ serviceReq: newServiceReq, reportFilePath });
      } catch (error) {
        if (error.name === 'ValidationError') {
          const errors = Object.values(error.errors).map(e => e.message);
          logger.warn('[createServiceReq] Validation error', { errors, ip: req.ip });
          return res.status(400).json({ errors });
        }
        logger.error('[createServiceReq] Error saving service request', { error, ip: req.ip });
        res.status(500).json({ error: "Failed to save service request" });
      }
    });
  } catch (error) {
    logger.error('[createServiceReq] Error saving service request', { error, ip: req.ip });
    res.status(500).json({ error: "Failed to save service request" });
  }
};

exports.createServiceReqfromApp = async (req, res) => {
  logger.info('[createServiceReqfromApp] Request received', { body: req.body, ip: req.ip });
  const vehicleNo = req.body.vehicleNo;
  const date = req.body.date;
  const name = req.body.name;
  const issue = req.body.issue;
  const quotation = req.body.issue;
  const request = req.body.request;
  const newServiceReqp = ServiceRequestModel({
    vehicleNo,
    date,
    name,
    issue,
    quotation,
    request,
  });
  try {
    await newServiceReqp.save();
    logger.info('[createServiceReqfromApp] Service request added', { id: newServiceReqp._id, ip: req.ip });
    res.status(200).json({ message: "Service request added" });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      logger.warn('[createServiceReqfromApp] Validation error', { errors, ip: req.ip });
      return res.status(400).json({ errors });
    }
    logger.error('[createServiceReqfromApp] Error saving service request', { error, ip: req.ip });
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Retrieve all service requests
exports.getServiceReqs = async (req, res) => {
  logger.info('[getServiceReqs] Fetching all service requests', { ip: req.ip });
  try {
    const serviceReqs = await ServiceRequestModel.find();
    const serviceReqData = serviceReqs.map((serviceReq) => ({
      ...serviceReq.toObject({ getters: true }),
      reportUrl: serviceReq.report ? serviceReq.report : null,
    }));
    res.status(200).json({ serviceReqs: serviceReqData });
  } catch (error) {
    logger.error('[getServiceReqs] Error fetching service requests', { error, ip: req.ip });
    res.status(500).json({ error: "Failed to fetch service requests" });
  }
};

// Retrieve a service request by ID
exports.getServiceReqById = async (req, res) => {
  logger.info('[getServiceReqById] Fetching service request by id', { id: req.params.id, ip: req.ip });
  try {
    const serviceReq = await ServiceRequestModel.findById(req.params.id);
    if (!serviceReq) {
      logger.warn('[getServiceReqById] Service request not found', { id: req.params.id, ip: req.ip });
      throw new HttpError("Service Request not found", 404);
    }
    res.status(200).json(serviceReq);
  } catch (error) {
    logger.error('[getServiceReqById] Error fetching service request', { error, id: req.params.id, ip: req.ip });
    res.status(error.code || 500).json({ error: error.message });
  }
};

// Update a service request
exports.updateServiceReq = async (req, res) => {
  logger.info('[updateServiceReq] Update service request', { id: req.params.id, body: req.body, ip: req.ip });
  try {
    const { id } = req.params;
    const updatedServiceReqData = req.body;
    const updatedServiceReq = await ServiceRequestModel.findByIdAndUpdate(
      id,
      updatedServiceReqData,
      { new: true, runValidators: true }
    );
    if (!updatedServiceReq) {
      logger.warn('[updateServiceReq] Service request not found', { id, ip: req.ip });
      return res.status(404).json({ error: "Service Request not found" });
    }
    logger.info('[updateServiceReq] Service request updated', { id, ip: req.ip });
    res.json(updatedServiceReq);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      logger.warn('[updateServiceReq] Validation error', { errors, id: req.params.id, ip: req.ip });
      return res.status(400).json({ errors });
    }
    logger.error('[updateServiceReq] Error updating service request', { error, id: req.params.id, ip: req.ip });
    res.status(500).json({ error: "Failed to update service request" });
  }
};

// Delete a service request
exports.deleteServiceReq = async (req, res) => {
  logger.info('[deleteServiceReq] Delete service request', { id: req.params.id, ip: req.ip });
  try {
    const { id } = req.params;
    const deletedServiceReq = await ServiceRequestModel.findByIdAndDelete(id);
    if (!deletedServiceReq) {
      logger.warn('[deleteServiceReq] Service request not found', { id, ip: req.ip });
      return res.status(404).json({ error: "Service Request not found" });
    }
    const reportFilePath = deletedServiceReq.report;
    if (reportFilePath) {
      const storageRef = ref(storage, reportFilePath);
      await deleteObject(storageRef);
    }
    logger.info('[deleteServiceReq] Service request deleted', { id, ip: req.ip });
    res.json({ message: "Service Request deleted successfully" });
  } catch (error) {
    logger.error('[deleteServiceReq] Error deleting service request', { error, id: req.params.id, ip: req.ip });
    res.status(500).json({ error: "Failed to delete service request" });
  }
};

// Function to get current date and time
const giveCurrentDateTime = () => {
  const today = new Date();
  const date =
    today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate();
  const time =
    today.getHours() + "-" + today.getMinutes() + "-" + today.getSeconds();
  const dateTime = date + "_" + time;
  return dateTime;
};
