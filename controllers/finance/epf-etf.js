const { config } = require("dotenv");
const monthlySalarySchema = require("../../models/hr/monthlySalary-model");
const empBenefitsSchema = require("../../models/finance/empbenefitsModel");
const logger = require('../../config/nodemailer');

// Removed misplaced try/catch block
const getMonthlySalaryList = async (req, res) => {
  try {
    const monthlySalaries = await monthlySalarySchema.find();
    logger.info(`Fetched monthly salary list. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json(monthlySalaries);
  } catch (error) {
    logger.error(`Failed to fetch monthly salary list: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ message: error.message });
  }
};

// Removed misplaced try/catch block
const getPendingSalaryLists = async (req, res) => {
  try {
    // Find all monthly salary lists with status set to 'pending'
    const pendingSalaryLists = await monthlySalarySchema.find({
      status: "pending",
    });
    logger.info(`Fetched pending salary lists. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json(pendingSalaryLists);
  } catch (error) {
    logger.error(`Failed to fetch pending salary lists: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ message: error.message });
  }
};

// Removed misplaced try/catch block
const addEmpBenefits = async (req, res) => {
  try {
    const { employeeid, employeeName, updatedDate, epftotal, etftotal } = req.body;
    const newEmpBenefits = new empBenefitsSchema({
      employeeid,
      employeeName,
      epftotal,
      etftotal,
      updatedDate,
    });
    await newEmpBenefits.save();
    logger.info(`EmpBenefits data added for employeeid: ${employeeid}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(201).json({ message: "EmpBenefits data added successfully" });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      logger.warn(`EmpBenefits validation error: ${errors.join(', ')}. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(400).json({ errors });
    }
    if (error.code === 11000) {
      logger.warn(`EmpBenefits duplicate key error. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
    }
    logger.error(`Error adding EmpBenefits data: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Removed misplaced try/catch block
const getAllEmpBenefits = async (req, res) => {
  try {
    // Fetch all employee benefit records from the database
    logger.info(`Fetching all employee benefits. User: ${req.user ? req.user.id : 'unknown'}`);
    const allEmpBenefits = await empBenefitsSchema.find();

    // Send the fetched records as a response
    res.status(200).json(allEmpBenefits);
  } catch (error) {
    // Handle errors
    logger.error(`Error getting all EmpBenefits data: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


const updateSalaryListStatus = async (req, res) => {
  const { id } = req.params; // Assuming you're passing the ID in the request parameters
  const { status } = req.body;
  try {
    // Find the monthly salary entry by ID
    const monthlySalary = await monthlySalarySchema.findById(id);
    if (!monthlySalary) {
      logger.warn(`Monthly salary entry not found for id: ${id}. User: ${req.user ? req.user.id : 'unknown'}`);
      return res.status(404).json({ error: 'Monthly salary entry not found' });
    }
    // Update the status
    monthlySalary.status = status;
    // Save the updated entry
    await monthlySalary.save();
    logger.info(`Monthly salary status updated for id: ${id} to ${status}. User: ${req.user ? req.user.id : 'unknown'}`);
    // Respond with the updated entry
    res.json(monthlySalary);
  } catch (error) {
    logger.error(`Error updating monthly salary status for id: ${id}. Error: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ error: 'Internal server error' });
  }
};



module.exports = {
  addEmpBenefits,
  getMonthlySalaryList,
  getAllEmpBenefits,
  getPendingSalaryLists,
  updateSalaryListStatus,

};
