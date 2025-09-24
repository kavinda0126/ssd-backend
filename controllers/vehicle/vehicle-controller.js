const VehicleModel = require("../../models/vehicle/vehicleModel");
const HttpError = require("../../models/http-error");
const multer = require("multer");
const path = require("path");
const logger = require("../../logger");

exports.createVehicle = async (req, res) => {
  logger.info('[createVehicle] Request received', { body: req.body, ip: req.ip });
  try {
    const vehicleData = req.body;
    const newVehicle = new VehicleModel(vehicleData);
    await newVehicle.save();
    logger.info('[createVehicle] Vehicle created', { id: newVehicle._id, ip: req.ip });
    res.status(201).json(newVehicle);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      logger.warn('[createVehicle] Validation error', { errors, ip: req.ip });
      return res.status(400).json({ errors });
    }
    if (error.code === 11000) {
      logger.warn('[createVehicle] Duplicate vehicle number', { error, ip: req.ip });
      return res.status(400).json({ errors: ['Vehicle number already exists'] });
    }
    logger.error('[createVehicle] Error saving vehicle', { error, ip: req.ip });
    res.status(500).json({ error: "Failed to save vehicle" });
  }
};


exports.getVehicles = async (req, res) => {
  logger.info('[getVehicles] Fetching all vehicles', { ip: req.ip });
  try {
    let vehicles = await VehicleModel.find();
    res.json({
      vehicles: vehicles.map((vehicle) => vehicle.toObject({ getters: true })),
    });
  } catch (error) {
    logger.error('[getVehicles] Error fetching vehicles', { error, ip: req.ip });
    res.status(500).json({ error: error.message });
  }
};

exports.getVehicleById = async (req, res) => {
  logger.info('[getVehicleById] Fetching vehicle by id', { id: req.params.id, ip: req.ip });
  try {
    const vehicle = await VehicleModel.findById(req.params.id);
    if (!vehicle) {
      logger.warn('[getVehicleById] Vehicle not found', { id: req.params.id, ip: req.ip });
      throw new HttpError("Vehicle not found", 404);
    }
    res.status(200).json(vehicle);
  } catch (error) {
    logger.error('[getVehicleById] Error fetching vehicle data', { error, id: req.params.id, ip: req.ip });
    res.status(error.code || 500).json({ error: error.message });
  }
};

exports.updateVehicle = async (req, res) => {
  logger.info('[updateVehicle] Update vehicle request', { id: req.params.id, body: req.body, ip: req.ip });
  try {
    const vehicleId = req.params.id;
    const updatedVehicleData = req.body;
    const updatedVehicle = await VehicleModel.findByIdAndUpdate(
      vehicleId,
      updatedVehicleData,
      { new: true, runValidators: true }
    );
    if (!updatedVehicle) {
      logger.warn('[updateVehicle] Vehicle not found', { id: vehicleId, ip: req.ip });
      return res.status(404).json({ error: "Vehicle not found" });
    }
    logger.info('[updateVehicle] Vehicle updated', { id: vehicleId, ip: req.ip });
    res.json(updatedVehicle);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      logger.warn('[updateVehicle] Validation error', { errors, id: req.params.id, ip: req.ip });
      return res.status(400).json({ errors });
    }
    if (error.code === 11000) {
      logger.warn('[updateVehicle] Duplicate vehicle number', { error, id: req.params.id, ip: req.ip });
      return res.status(400).json({ errors: ['Vehicle number already exists'] });
    }
    logger.error('[updateVehicle] Error updating vehicle', { error, id: req.params.id, ip: req.ip });
    res.status(500).json({ error: "Failed to update vehicle" });
  }
};

exports.deleteVehicle = async (req, res) => {
  logger.info('[deleteVehicle] Delete vehicle request', { id: req.params.id, ip: req.ip });
  try {
    const vehicleId = req.params.id;
    const deletedVehicle = await VehicleModel.findByIdAndDelete(vehicleId);
    if (!deletedVehicle) {
      logger.warn('[deleteVehicle] Vehicle not found', { id: vehicleId, ip: req.ip });
      return res.status(404).json({ error: "Vehicle not found" });
    }
    logger.info('[deleteVehicle] Vehicle deleted', { id: vehicleId, ip: req.ip });
    res.json({ message: "Vehicle deleted successfully" });
  } catch (error) {
    logger.error('[deleteVehicle] Error deleting vehicle', { error, id: req.params.id, ip: req.ip });
    res.status(500).json({ error: "Failed to delete vehicle" });
  }
};
