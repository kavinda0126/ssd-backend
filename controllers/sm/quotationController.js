const Quotation = require("../../models/sm/quotationModel");
const logger = require("../../logger");

// Controller function to create a new quotation
const createQuotation = async (req, res) => {
  logger.info('[createQuotation] Request received', { body: req.body, ip: req.ip });
  try {
    const { vnumber, startDate, services, borrowingItems } = req.body;
    const totalPrice = services.reduce((total, service) => {
      if (service.selected && service.price) {
        return total + parseFloat(service.price);
      }
      return total;
    }, 0);
    const newQuotation = new Quotation({
      vnumber,
      startDate,
      services,
      borrowingItems,
      totalPrice,
    });
    const savedQuotation = await newQuotation.save();
    logger.info('[createQuotation] Quotation created', { id: savedQuotation._id, ip: req.ip });
    res.status(201).json(savedQuotation);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      logger.warn('[createQuotation] Validation error', { errors, ip: req.ip });
      return res.status(400).json({ errors });
    }
    logger.error('[createQuotation] Error creating quotation', { error, ip: req.ip });
    res.status(400).json({ message: error.message });
  }
};

// Controller function to get all quotations
const getAllQuotations = async (req, res) => {
  logger.info('[getAllQuotations] Fetching all quotations', { ip: req.ip });
  try {
    const quotations = await Quotation.find();
    res.status(200).json(quotations);
  } catch (error) {
    logger.error('[getAllQuotations] Error fetching quotations', { error, ip: req.ip });
    res.status(500).json({ message: error.message });
  }
};

// Controller function to get count of all quotations
const getQuotationCount = async (req, res) => {
  logger.info('[getQuotationCount] Fetching quotation count', { ip: req.ip });
  try {
    const count = await Quotation.countDocuments();
    res.status(200).json({ count });
  } catch (error) {
    logger.error('[getQuotationCount] Error fetching quotation count', { error, ip: req.ip });
    res.status(500).json({ message: error.message });
  }
};

// Delete a quotation by ID
const deleteQuotation = async (req, res) => {
  const { id } = req.params;
  logger.info('[deleteQuotation] Delete quotation request', { id, ip: req.ip });
  try {
    const deletedQuotation = await Quotation.findByIdAndDelete(id);
    if (!deletedQuotation) {
      logger.warn('[deleteQuotation] Quotation not found', { id, ip: req.ip });
      return res.status(404).json({ message: "Quotation not found" });
    }
    logger.info('[deleteQuotation] Quotation deleted successfully', { id, ip: req.ip });
    res.status(200).json({ message: "Quotation deleted successfully" });
  } catch (error) {
    logger.error('[deleteQuotation] Error deleting quotation', { error, id, ip: req.ip });
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createQuotation,
  getAllQuotations,
  getQuotationCount, // Include the new count function
  deleteQuotation,
};
