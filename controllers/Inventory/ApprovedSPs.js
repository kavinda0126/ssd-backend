const { config } = require("dotenv");
const aspSchema = require("../../models/inventory/ApprovedSP");
const logger = require("../../logger");

function generateRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

exports.addapprovedSP = async (req, res) => {

  


  try {
    logger.info("[addapprovedSP] Request received", { body: req.body, ip: req.ip });
    const randomNumber = generateRandomNumber(100, 999);
    const customId = `ord_${randomNumber}`;
    const {
      id,
      name,
      vehicleNumber,
      brand,
      model,
      year,
      color,
      contactNumber,
      description,
      image,
      status,
      email,
      total,
      orderdate
    } = req.body;
    if (
      !id||
      !name ||
      !vehicleNumber ||
      !brand ||
      !model ||
      !year ||
      !color ||
      !contactNumber ||
      !description ||
      !image ||
      !status ||
      !email ||
      !total ||
      !orderdate
    ) {
  logger.warn("[addapprovedSP] Validation failed: All fields are required", { ip: req.ip });
  return res.status(400).json({ error: "All fields are required" });
    }
    const Year = Number(year);
    if (typeof Year !== "number" || isNaN(Year) || Year <= 1600) {
  logger.warn("[addapprovedSP] Validation failed: Invalid year", { year, ip: req.ip });
  return res.status(400).json({ error: "year must be a positive year" });
    }
    const newApprovedSP = new aspSchema({
      id,
      name,
      vehicleNumber,
      brand,
      model,
      year,
      color,
      contactNumber,
      description,
      image,
      status,
      email,
      total,
      orderdate
    });
    try {
  await newApprovedSP.save();
  logger.info("[addapprovedSP] Approved SP added", { id: newApprovedSP.id, ip: req.ip });
  res.status(201).json({ message: "Approved SP added", approvedSP: newApprovedSP });
    } catch (error) {
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(e => e.message);
        logger.warn("[addapprovedSP] Mongoose validation error", { errors, ip: req.ip });
        return res.status(400).json({ errors });
      }
      if (error.code === 11000) {
        logger.warn("[addapprovedSP] Duplicate key error", { error, ip: req.ip });
        return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
      }
      logger.error("[addapprovedSP] Failed to add approved SP", { error, ip: req.ip });
      res.status(500).json({ error: 'Failed to add approved SP' });
    }

    const newSP = aspSchema({
      id:id,
      orderId : customId,
      name: name,
      vehicleNumber: vehicleNumber,
      brand: brand,
      model: model,
      year: year,
      color: color,
      contactNumber: contactNumber,
      description: description,
      image: image,
      status: status,
      email:email,
      total:total,
      orderdate:orderdate
    });

  await newSP.save();
  logger.info("[addapprovedSP] Order added", { id: newSP.id, orderId: newSP.orderId, ip: req.ip });
  res.json({ message: "order added", order: newSP });
  } catch (err) {
    logger.error("[addapprovedSP] Error occurred while adding order", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while adding order" });
  }
};

exports.SPapprovedorders = async (req, res) => {
  try {
    logger.info("[SPapprovedorders] Fetching approved orders", { ip: req.ip });
    const Sp = await aspSchema
      .find({ status: "approved" })
      .sort({ createdAt: -1 });
    res.json(Sp);
  } catch (err) {
    logger.error("[SPapprovedorders] Error fetching approved orders", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while fetching approved orders" });
  }
};

exports.Spupdateongoing = async (req, res) => {
  try {
    logger.info("[Spupdateongoing] Update ongoing order request", { params: req.params, body: req.body, ip: req.ip });
    const orderId = req.params.id;
    const {
      id,
      name,
      vehicleNumber,
      brand,
      model,
      year,
      color,
      contactNumber,
      description,
      image,
      status,
      email,
      total,
      orderdate,
    } = req.body;

    const updateorder = {
      id:id,
      name: name,
      vehicleNumber: vehicleNumber,
      brand: brand,
      model: model,
      year: year,
      color: color,
      contactNumber: contactNumber,
      description: description,
      image: image,
      status: status,
      email:email,
      total:total,
      orderdate:orderdate
    };

    const updatedorder = await aspSchema.findByIdAndUpdate(
      orderId,
      updateorder,
      { new: true }
    );

    if (!updatedorder) {
      logger.warn("[Spupdateongoing] Product not found for update", { orderId, ip: req.ip });
      return res.status(404).json({ error: "Product not found" });
    }

    logger.info("[Spupdateongoing] Product updated", { orderId, ip: req.ip });
    res
      .status(200)
      .json({ status: "Product updated", product: updatedorder });
  } catch (err) {
    logger.error("[Spupdateongoing] Error occurred while updating product", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while updating product" });
  }
};

exports. SPongoingorders = async (req, res) => {
  try {
    logger.info("[SPongoingorders] Fetching ongoing orders", { ip: req.ip });
    const Sp = await aspSchema
      .find({ status: "ongoing" })
      .sort({ createdAt: -1 });
    res.json(Sp);
  } catch (err) {
    logger.error("[SPongoingorders] Error fetching ongoing orders", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while fetching ongoing orders" });
  }
};

exports.Spupdatecompleted = async (req, res) => {
  try {
    logger.info("[Spupdatecompleted] Update completed order request", { params: req.params, body: req.body, ip: req.ip });
    const orderId = req.params.id;
    const {
      id,
      name,
      vehicleNumber,
      brand,
      model,
      year,
      color,
      contactNumber,
      description,
      image,
      status,
      email,
      total,
      orderdate,
      completeddate
    } = req.body;

    const updateorder = {
      id:id,
      name: name,
      vehicleNumber: vehicleNumber,
      brand: brand,
      model: model,
      year: year,
      color: color,
      contactNumber: contactNumber,
      description: description,
      image: image,
      status: status,
      email:email,
      total:total,
      orderdate:orderdate,
      completeddate:completeddate
    };

    const updatedorder = await aspSchema.findByIdAndUpdate(
      orderId,
      updateorder,
      { new: true }
    );

    if (!updatedorder) {
      logger.warn("[Spupdatecompleted] Product not found for update", { orderId, ip: req.ip });
      return res.status(404).json({ error: "Product not found" });
    }

    logger.info("[Spupdatecompleted] Product updated", { orderId, ip: req.ip });
    res
      .status(200)
      .json({ status: "Product updated", product: updatedorder });
  } catch (err) {
    logger.error("[Spupdatecompleted] Error occurred while updating product", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while updating product" });
  }
};

exports. SPcompletedorders = async (req, res) => {
  try {
    logger.info("[SPcompletedorders] Fetching completed orders", { ip: req.ip });
    const Sp = await aspSchema
      .find({ status: "completed" })
      .sort({ createdAt: -1 });
    res.json(Sp);
  } catch (err) {
    logger.error("[SPcompletedorders] Error fetching completed orders", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while fetching completed orders" });
  }
};