const Salary = require("../../models/hr/salaryModel");
const MonthlySalary = require("../../models/hr/monthlySalary-model");
const logger = require('../../logger');

class SalaryController {
  /*async createSalary(req, res) {
    try {
      const {basicSalary,allowance } = req.body;
      // Calculations based on provided fields
      const noPay = 0.0;
      const EPFC = basicSalary * 0.12;
      const EPFE = basicSalary * 0.08;
      const EPFT = EPFC + EPFE;
      const ETF = basicSalary * 0.03;
      const totalSal = basicSalary + allowance;
      const netSal = totalSal - (noPay + EPFC + ETF);

      const salary = new Salary({
        empId,
        empDBId,
        name,
        position,
        basicSalary,
        allowance,
        noPay,
        EPFC,
        EPFE,
        EPFT,
        ETF,
        totalSal,
        netSal,
      });

      await salary.save();
      res
        .status(201)
        .json({ message: "Salary created successfully", data: salary });
    } catch (error) {
      res
        .status(400)
        .json({ message: "Failed to create salary", error: error.message });
    }
  }*/
  //update salary by id
  async updateSalary(req, res) {
    try {
      const { id } = req.params;
      const { bank, branch, account } = req.body;
      const basicSalary = parseFloat(req.body.basicSalary);
      const allowance = parseFloat(req.body.allowance);
      const noPay = parseFloat(req.body.noPay);

      // Calculations based on provided fields

      const EPFC = (basicSalary * 0.12).toFixed(2);
      const EPFE = (basicSalary * 0.08).toFixed(2);
      const EPFT = (parseFloat(EPFC) + parseFloat(EPFE)).toFixed(2);
      const ETF = (basicSalary * 0.03).toFixed(2);
      const totalSal = (basicSalary + allowance).toFixed(2);
      const netSal = (totalSal - noPay - EPFE).toFixed(2);

      try {
        // Update the salary record with the new values
        const updatedSalary = await Salary.findByIdAndUpdate(
          id,
          {
            basicSalary,
            allowance,
            noPay,
            EPFC,
            EPFE,
            EPFT,
            ETF,
            totalSal,
            netSal,
            bank,
            branch,
            account,
          },
          { new: true, runValidators: true }
        );

  logger.info(`Salary updated. ID: ${id}`);
  res.json({ message: "Salary updated successfully", data: updatedSalary });
      } catch (error) {
        if (error.name === 'ValidationError') {
          const errors = Object.values(error.errors).map(e => e.message);
          logger.warn(`Validation error on salary update: ${errors.join(', ')}`);
          return res.status(400).json({ errors });
        }
        if (error.code === 11000) {
          logger.warn(`Duplicate key error on salary update. ID: ${id}`);
          return res.status(400).json({ errors: ['Duplicate key error'] });
        }
        logger.error(`DB error on salary update: ${error.message}`);
        return res.status(500).json({ message: error.message });
      }
    } catch (error) {
  logger.error(`Error updating salary: ${error.message}`);
  res.status(500).json({ message: error.message });
    }
  }

  async deleteSalary(req, res) {
    try {
      const { id } = req.params;
      await Salary.findByIdAndDelete(id);
  logger.info(`Salary deleted. ID: ${id}`);
  res.json({ message: "Salary deleted successfully" });
    } catch (error) {
      logger.error(`Error deleting salary: ${error.message}`);
      res
        .status(400)
        .json({ message: "Failed to delete salary", error: error.message });
    }
  }

  async getAllSalaries(req, res) {
    try {
      const salaries = await Salary.find();
  logger.info(`Fetched all salaries.`);
  res.json(salaries);
    } catch (error) {
      logger.error(`Error fetching all salaries: ${error.message}`);
      res
        .status(500)
        .json({ message: "Failed to retrieve salaries", error: error.message });
    }
  }

  async getSalaryById(req, res) {
    try {
      const { id } = req.params;
      const salary = await Salary.findById(id);
      if (!salary) {
        return res.status(404).json({ message: "Salary not found" });
      }
  logger.info(`Fetched salary by ID: ${id}`);
  res.json(salary);
    } catch (error) {
      logger.error(`Error fetching salary by ID: ${error.message}`);
      res
        .status(500)
        .json({ message: "Failed to retrieve salary", error: error.message });
    }
  }

  //get slary by empDBId
  async getSalaryByEmpDBId(req, res) {
    try {
      const { empDBId } = req.params;
      const salary = await Salary.findOne({ empDBId });
      if (!salary) {
        return res
          .status(404)
          .json({ message: "Salary record not found for empDBId" });
      }
  logger.info(`Fetched salary by empDBId: ${empDBId}`);
  res.json(salary);
    } catch (error) {
      logger.error(`Error fetching salary by empDBId: ${error.message}`);
      res.status(500).json({
        message: "Failed to retrieve salary record",
        error: error.message,
      });
    }
  }

  //pass salaries to monthly-salary db
  async passSalariesToMonthlySalary(req, res) {
    try {
      // Fetch all salaries from the Salary database
      const allSalaries = await Salary.find();

      // Create a new MonthlySalary document
      const monthlySalary = new MonthlySalary({
        date: new Date(), // Set the current date
        month: req.body.month, // Assuming the month is sent in the request body
        salaries: allSalaries,
      });

      // Save the monthly salary document to the database
      await monthlySalary.save();

      res
        .status(201)
        .json({ message: "Salaries passed successfully", monthlySalary });
    } catch (error) {
  logger.error(`Error fetching and saving salaries: ${error.message}`);
  res.status(500).json({ message: "Internal server error" });
    }
  }
}

module.exports = new SalaryController();
