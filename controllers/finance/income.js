const { config } = require("dotenv")
const IncomeSchema = require("../../models/finance/incomeModel")
const logger = require('../../config/nodemailer');

exports.addIncome = async (req, res) => {
    const { title, serviceInvoiceId, amount, type, date, time, status } = req.body;
    const newIncome = IncomeSchema({
        title,
        serviceInvoiceId,
        amount,
        type,
        date,
        time,
        status
    });
    try {
        if (!title || !serviceInvoiceId || !amount || !type || !date || !time || !status) {
            logger.warn(`Income creation failed: Missing fields. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ message: 'All Fields Required' });
        }
        if (amount <= 0 || typeof amount !== 'number') {
            logger.warn(`Income creation failed: Invalid amount. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ message: 'Amount should be a positive value' });
        }
        await newIncome.save();
        logger.info(`Income added. User: ${req.user ? req.user.id : 'unknown'}, Income: ${newIncome._id}`);
        res.status(200).json({ message: 'income added to DB' });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(e => e.message);
            logger.warn(`Income validation error: ${errors.join(', ')}. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ errors });
        }
        if (error.code === 11000) {
            logger.warn(`Income duplicate key error. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
        }
        logger.error(`Failed to add income: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ error: 'Failed to add income' });
    }
};

exports.getIncomes = async (req, res) => {
    try {
        const incomes = await IncomeSchema.find().sort({ createdAt: -1 });
        logger.info(`Fetched all incomes. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(200).json(incomes);
    } catch (error) {
        logger.error(`Failed to fetch incomes: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.deleteIncome = async (req, res) => {
    const { id } = req.params;
    IncomeSchema.findByIdAndDelete(id).then((income) => {
        logger.info(`Income deleted. User: ${req.user ? req.user.id : 'unknown'}, Income: ${id}`);
        res.status(200).json({ message: 'Income Deleted Sucessfully' });
    }).catch((error) => {
        logger.error(`Failed to delete income: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ message: 'Server Error' });
    });
};


exports.getIncomeById = async (req, res) => {
    const { id } = req.params;
    try {
        const income = await IncomeSchema.findById(id);
        if (!income) {
            logger.warn(`Income not found for get by id. User: ${req.user ? req.user.id : 'unknown'}, Income: ${id}`);
            return res.status(404).json({ message: 'Income not found' });
        }
        logger.info(`Fetched income by id. User: ${req.user ? req.user.id : 'unknown'}, Income: ${id}`);
        res.status(200).json(income);
    } catch (error) {
        logger.error(`Failed to fetch income by id: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ message: 'Server Error' });
    }
};


exports.updateIncome = async (req, res) => {
    const { id } = req.params;
    const { title, serviceInvoiceId, amount, type, date, time, status } = req.body;
    try {
        const existingIncome = await IncomeSchema.findById(id);
        if (!existingIncome) {
            logger.warn(`Income update failed: Income not found. User: ${req.user ? req.user.id : 'unknown'}, Income: ${id}`);
            return res.status(404).json({ message: 'Income not found' });
        }
        if (title) existingIncome.title = title;
        if (serviceInvoiceId) existingIncome.serviceInvoiceId = serviceInvoiceId;
        if (amount) existingIncome.amount = amount;
        if (type) existingIncome.type = type;
        if (date) existingIncome.date = date;
        if (time) existingIncome.time = time;
        if (status) existingIncome.status = status;
        await existingIncome.save();
        logger.info(`Income updated. User: ${req.user ? req.user.id : 'unknown'}, Income: ${id}`);
        res.status(200).json({ message: 'Income updated successfully' });
    } catch (error) {
        logger.error(`Failed to update income: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ message: 'Server Error' });
    }
};
