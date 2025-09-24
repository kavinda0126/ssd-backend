const { config } = require("dotenv");
const ExpenseSchema = require("../../models/finance/expenseModel");
const logger = require('../../config/nodemailer');
exports.addExpense = async (req, res) => {
    const { title, amount, type, date, description } = req.body;
    const newExpense = ExpenseSchema({
        title,
        amount,
        type,
        date,
        description
    });
    try {
        if (!title || !amount || !type || !date || !description) {
            logger.warn(`Expense creation failed: Missing fields. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ message: 'All Fields Required' });
        }
        if (amount <= 0 || typeof amount !== 'number') {
            logger.warn(`Expense creation failed: Invalid amount. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ message: 'Amount should be a positive value' });
        }
        await newExpense.save();
        logger.info(`Expense added. User: ${req.user ? req.user.id : 'unknown'}, Expense: ${newExpense._id}`);
        res.status(200).json({ message: 'Expense added to DB' });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(e => e.message);
            logger.warn(`Expense validation error: ${errors.join(', ')}. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ errors });
        }
        if (error.code === 11000) {
            logger.warn(`Expense duplicate key error. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
        }
        logger.error(`Failed to add expense: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ error: 'Failed to add expense' });
    }
};

exports.getExpenses = async (req, res) => {
    try {
        const expenses = await ExpenseSchema.find().sort({ createdAt: -1 });
        logger.info(`Fetched all expenses. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(200).json(expenses);
    } catch (error) {
        logger.error(`Failed to fetch expenses: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.deleteExpense = async (req, res) => {
    const { id } = req.params;
    ExpenseSchema.findByIdAndDelete(id).then((expense) => {
        logger.info(`Expense deleted. User: ${req.user ? req.user.id : 'unknown'}, Expense: ${id}`);
        res.status(200).json({ message: 'Expense Deleted Sucessfully' });
    }).catch((error) => {
        logger.error(`Failed to delete expense: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ message: 'Server Error' });
    });
};



exports.updateExpense = async (req, res) => {
    const { id } = req.params;
    const { title, amount, type, date, description } = req.body;
    try {
        if (!title || !amount || !type || !date || !description) {
            logger.warn(`Expense update failed: Missing fields. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ message: 'All Fields Required' });
        }
        if (amount <= 0 || typeof amount !== 'number') {
            logger.warn(`Expense update failed: Invalid amount. User: ${req.user ? req.user.id : 'unknown'}`);
            return res.status(400).json({ message: 'Amount should be a positive value' });
        }
        const expenseToUpdate = await ExpenseSchema.findById(id);
        if (!expenseToUpdate) {
            logger.warn(`Expense update failed: Expense not found. User: ${req.user ? req.user.id : 'unknown'}, Expense: ${id}`);
            return res.status(404).json({ message: 'Expense not found' });
        }
        expenseToUpdate.title = title;
        expenseToUpdate.amount = amount;
        expenseToUpdate.type = type;
        expenseToUpdate.date = date;
        expenseToUpdate.description = description;
        await expenseToUpdate.save();
        logger.info(`Expense updated. User: ${req.user ? req.user.id : 'unknown'}, Expense: ${id}`);
        res.status(200).json({ message: 'Expense updated successfully' });
    } catch (error) {
        logger.error(`Failed to update expense: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ message: 'Server Error' });
    }
};


exports.getExpenseById = async (req, res) => {
    const { id } = req.params;
    try {
        const expense = await ExpenseSchema.findById(id);
        if (!expense) {
            logger.warn(`Expense not found for get by id. User: ${req.user ? req.user.id : 'unknown'}, Expense: ${id}`);
            return res.status(404).json({ message: 'Expense not found' });
        }
        logger.info(`Fetched expense by id. User: ${req.user ? req.user.id : 'unknown'}, Expense: ${id}`);
        res.status(200).json(expense);
    } catch (error) {
        logger.error(`Failed to fetch expense by id: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        res.status(500).json({ message: 'Server Error' });
    }
};

