const mongoose = require('mongoose'); // Import Mongoose
const EmpBenefits = require('../../models/finance/empbenefitsModel'); // Import EmpBenefits model
const express = require('express');
const router = express.Router();

const logger = require('../../config/nodemailer');
// Controller function to process salary list and update employee benefits
const processSalaryList = async (req, res) => {
  const { salarylist } = req.body; // Assuming the salary list data is sent in the request body
  logger.info(`Processing salary list. User: ${req.user ? req.user.id : 'unknown'}`);
  try {
    // Iterate through each salary list entry
    for (const entry of salarylist) {
      try {
        await updateEmpBenefits(entry);
      } catch (error) {
        if (error.name === 'ValidationError') {
          const errors = Object.values(error.errors).map(e => e.message);
          logger.warn(`Validation error in salary list entry: ${errors.join(', ')}. User: ${req.user ? req.user.id : 'unknown'}`);
          return res.status(400).json({ errors });
        }
        if (error.code === 11000) {
          logger.warn(`Duplicate key error in salary list entry. User: ${req.user ? req.user.id : 'unknown'}`);
          return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
        }
        logger.error(`Error updating employee benefits in salary list: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
        throw error;
      }
    }
    logger.info(`Salary list processed successfully. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(200).json({ message: 'Salary list processed successfully.' });
  } catch (error) {
    logger.error(`Error processing salary list: ${error.message}. User: ${req.user ? req.user.id : 'unknown'}`);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

// Function to update employee benefits based on salary list entry
const updateEmpBenefits = async (entry) => {
  const { empId, EPFT, ETF } = entry;

  try {
    // Find existing employee benefits record by empId
    let empBenefits = await EmpBenefits.findOne({ employeeid: empId });

    // If employee benefits record doesn't exist, create a new one
    if (!empBenefits) {
      empBenefits = new EmpBenefits({
        employeeid: empId,
        employeeName: entry.name,
        updatedDate: new Date().toISOString(),
        epftotal: 0,
        etftotal: 0
      });
    }

    // Update EPF and ETF totals
    empBenefits.epftotal += EPFT;
    empBenefits.etftotal += ETF;

    // Update the updatedDate
    empBenefits.updatedDate = new Date().toISOString();

    // Save the updated employee benefits record
    await empBenefits.save();
    logger.info(`Employee benefits updated for empId: ${empId}. User: ${entry.updatedBy || 'unknown'}`);
  } catch (error) {
    logger.error(`Error updating employee benefits for empId: ${empId}. Error: ${error.message}. User: ${entry.updatedBy || 'unknown'}`);
    throw error; // Rethrow the error to be caught by the calling function
  }
};

module.exports = { processSalaryList };
