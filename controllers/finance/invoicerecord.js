const inPersonRecordSchema = require("../../models/finance/inpersonrecordModel");
const onlineRecordSchema = require("../../models/finance/onlinerecordModel");
const logger = require('../../config/nodemailer');

const saveInPersonRecord = async (req, res) => {
  const { paymentInvoiceId, name, date, amount, downloadURL } = req.body;
  try {
    const newRecord = new inPersonRecordSchema({
      paymentInvoiceId,
      name,
      date,
      amount,
      downloadURL,
    });
    await newRecord.save();
    logger.info(`In-person record saved. User: ${req.user ? req.user.id : 'unknown'}, Invoice: ${paymentInvoiceId}`);
    res.status(201).json({ message: "Data saved successfully" });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      logger.warn(`In-person record validation error: ${errors.join(', ')}. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(400).json({ errors });
    }
    if (error.code === 11000) {
      logger.warn(`In-person record duplicate key error. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
    }
    logger.error(`Error saving in-person record: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ message: "Internal server error" });
  }
};


const saveOnlineRecord = async (req, res) => {
  const { paymentInvoiceId, name, date, amount, downloadURL } = req.body;
  try {
    const newRecord = new onlineRecordSchema({
      paymentInvoiceId,
      name,
      date,
      amount,
      downloadURL,
    });
    await newRecord.save();
    logger.info(`Online record saved. User: ${req.user ? req.user.id : 'unknown'}, Invoice: ${paymentInvoiceId}`);
    res.status(201).json({ message: "Data saved successfully" });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      logger.warn(`Online record validation error: ${errors.join(', ')}. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(400).json({ errors });
    }
    if (error.code === 11000) {
      logger.warn(`Online record duplicate key error. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
    }
    logger.error(`Error saving online record: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ message: "Internal server error" });
  }
};


const getAllInPersonRecords = async (req, res) => {
  try {
    const records = await inPersonRecordSchema.find();
    logger.info(`Fetched all in-person records. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json(records);
  } catch (error) {
    logger.error(`Error retrieving in-person records: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ message: "Internal server error" });
  }
};


const getAllOnlineRecords = async (req, res) => {
  try {
    const records = await onlineRecordSchema.find();
    logger.info(`Fetched all online records. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json(records);
  } catch (error) {
    logger.error(`Error retrieving online records: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ message: "Internal server error" });
  }
};


module.exports = {
  saveInPersonRecord,
  saveOnlineRecord,
  getAllInPersonRecords,
  getAllOnlineRecords,
};
