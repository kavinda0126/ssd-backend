
const Designations = require("../../models/hr/designationsModel");
const { validationResult } = require("express-validator");
const logger = require('../../logger');

class DesignationsController {
  // CREATE - POST
  static async create(req, res) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        logger.warn("Validation error on designation creation.");
        return res.status(400).json({
          error: "Inavalid values passed in the form.",
        });
      }
      // Check if the position already exists
      const existingDesignation = await Designations.findOne({
        position: req.body.position,
      });
      if (existingDesignation) {
  logger.warn(`Attempt to create duplicate designation: ${req.body.position}`);
  return res.status(422).json({ message: "Designation already exists" });
      }

      // If position does not exist, create the new designation

      const newDesignation = await Designations.create(req.body);
  logger.info(`Designation created: ${newDesignation.position}`);
  res.status(201).json(newDesignation);
    } catch (err) {
      if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(e => e.message);
        logger.warn(`Validation error on designation creation: ${errors.join(', ')}`);
        return res.status(400).json({ errors });
      }
      logger.error(`Error creating designation: ${err.message}`);
      res.status(400).json({ message: err.message });
    }
  }

  // READ - GET
  static async getAll(req, res) {
    try {
      const designations = await Designations.find();
  logger.info(`Fetched all designations.`);
  res.json(designations);
    } catch (err) {
  logger.error(`Error fetching designations: ${err.message}`);
  res.status(500).json({ message: err.message });
    }
  }

  // UPDATE - PUT
  static async update(req, res) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        logger.warn("Validation error on designation update.");
        return res.status(400).json({
          error: "Inavalid values passed in the form.",
        });
      }

      const updatedDesignation = await Designations.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
  logger.info(`Designation updated: ${updatedDesignation ? updatedDesignation.position : req.params.id}`);
  res.json(updatedDesignation);
    } catch (err) {
      if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(e => e.message);
        logger.warn(`Validation error on designation update: ${errors.join(', ')}`);
        return res.status(400).json({ errors });
      }
      logger.error(`Error updating designation: ${err.message}`);
      res.status(400).json({ message: err.message });
    }
  }

  // DELETE - DELETE
  static async delete(req, res) {
    try {
      const id = req.params.id;
  logger.info(`Attempting to delete designation: ${id}`);
      const result = await Designations.findByIdAndDelete(id);
      if (!result) {
        logger.warn(`Attempted to delete non-existent designation: ${id}`);
        return res.status(404).json({ error: "Designation not found" });
      }

      logger.info(`Designation deleted: ${id}`);
      return res
        .status(201)
        .json({ message: "Designation deleted successfully" });
    } catch (err) {
  logger.error(`Error deleting designation: ${err.message}`);
  res.status(500).json({ message: err.message });
    }
  }
}

module.exports = DesignationsController;
