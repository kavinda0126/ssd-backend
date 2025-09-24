
const BillingSchema = require('../../models/finance/billing')
const logger = require('../../config/nodemailer');


exports.createBilling = async (req, res) => {
  const { serviceRecordId, paymentInvoiceId, name, address, email, phone, partsPrice, partsDiscount, servicePrice, serviceDiscount, taxRate, total ,currentDate,currentTime} = req.body;
  const newBilling = new BillingSchema({
    serviceRecordId,
    paymentInvoiceId,
    name,
    address,
    email,
    phone,
    partsPrice,
    partsDiscount,
    servicePrice,
    serviceDiscount,
    taxRate,
    total,
    currentDate,
    currentTime
  });
  try {
    if (isNaN(partsPrice) || isNaN(partsDiscount) || isNaN(servicePrice) || isNaN(serviceDiscount) || isNaN(taxRate) || isNaN(total) || partsPrice < 0 || partsDiscount < 0 || servicePrice < 0 || serviceDiscount < 0 || taxRate < 0 || total < 0) {
      logger.warn(`Billing creation failed: Negative or NaN values. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(400).json({ message: 'All numerical values should be positive' });
    }
    await newBilling.save();
    logger.info(`Billing entry created. User: ${req.user ? req.user.id : 'unknown'}, Billing: ${newBilling._id}`);
    res.status(200).json({ message: 'Billing entry added to DB'});
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      logger.warn(`Billing validation error: ${errors.join(', ')}. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(400).json({ errors });
    }
    if (error.code === 11000) {
      logger.warn(`Billing duplicate key error. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
    }
    logger.error(`Billing creation failed: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ success: false, error: error.message });
  }
};
  


exports.getAllBillings = async (req, res) => {
  try {
    const billings = await BillingSchema.find();
    logger.info(`Fetched all billings. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json({ success: true, data: billings });
  } catch (error) {
    logger.error(`Failed to fetch billings: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ success: false, error: error.message });
  }
};




exports.getPendingPayments = async (req, res) => {
  try {
    const pendingPayments = await  BillingSchema.find({ status: 'pending' });
    logger.info(`Fetched pending payments. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json({ success: true, data: pendingPayments });
  } catch (error) {
    logger.error(`Failed to fetch pending payments: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ success: false, error: error.message });
  }
};



exports.getPaymentByInvoiceId = async (req, res) => {
  const { paymentInvoiceId } = req.params;
  try {
    const payment = await BillingSchema.findOne({ paymentInvoiceId });
    if (!payment) {
      logger.warn(`Payment not found for invoiceId: ${paymentInvoiceId}. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }
    logger.info(`Fetched payment by invoiceId: ${paymentInvoiceId}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    logger.error(`Failed to fetch payment by invoiceId: ${paymentInvoiceId}. Error: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteBill = async (req, res) => {
  const { paymentInvoiceId } = req.params;
  try {
    const deletedRecord = await BillingSchema.findOneAndDelete({ paymentInvoiceId });
    if (!deletedRecord) {
      logger.warn(`Delete bill failed: Record not found for invoiceId: ${paymentInvoiceId}. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(404).json({ success: false, message: 'Record not found' });
    }
    logger.info(`Deleted bill for invoiceId: ${paymentInvoiceId}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json({ success: true, message: 'Record deleted successfully' });
  } catch (error) {
    logger.error(`Delete bill failed for invoiceId: ${paymentInvoiceId}. Error: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ success: false, error: error.message });
  }
};


exports.updatePaymentStatus = async (req, res) => {
  const { paymentInvoiceId } = req.params;
  const { status } = req.body;
  try {
    const payment = await BillingSchema.findOne({ paymentInvoiceId });
    if (!payment) {
      logger.warn(`Update payment status failed: Payment not found for invoiceId: ${paymentInvoiceId}. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }
    payment.status = status;
    await payment.save();
    logger.info(`Payment status updated for invoiceId: ${paymentInvoiceId} to ${status}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json({ success: true, message: 'Payment status updated to completed' });
  } catch (error) {
    logger.error(`Update payment status failed for invoiceId: ${paymentInvoiceId}. Error: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ success: false, error: error.message });
  }
};



  exports.getPendingPaymentByInvoiceId = async (req, res) => {
    const { paymentInvoiceId } = req.params;
    try {
      const payment = await BillingSchema.findOne({ paymentInvoiceId });
      if (!payment || payment.status !== 'pending') {
        logger.warn(`Pending payment not found for invoiceId: ${paymentInvoiceId}. User: ${req.user ? req.user.id : 'unknown'}`);
        return res.status(404).json({ success: false, message: 'Pending payment not found for the provided invoice ID' });
      }
      logger.info(`Fetched pending payment by invoiceId: ${paymentInvoiceId}. User: ${req.user ? req.user.id : 'unknown'}`);
      res.status(200).json({ success: true, data: payment });
    } catch (error) {
      logger.error(`Failed to fetch pending payment by invoiceId: ${paymentInvoiceId}. Error: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
      res.status(500).json({ success: false, error: error.message });
    }
  };