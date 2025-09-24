const { config } = require("dotenv");
const QuantitySchema = require("../../models/inventory/Quantity");
const fs = require("fs");
const logger = require("../../logger");

exports.addQuantity = async (req, res) => {
  try {
    logger.info("[addQuantity] Request received", { body: req.body, ip: req.ip });
    const { product_name, product_type } = req.body;
    if (!product_name || !product_type) {
      logger.warn("[addQuantity] Validation failed: All fields are required", { ip: req.ip });
      return res.status(400).json({ error: "All fields are required" });
    }
    const newproduct = QuantitySchema({
      Product_name: product_name,
      Product_type: product_type,
    });
    try {
      await newproduct.save();
      logger.info("[addQuantity] Product added", { id: newproduct._id, ip: req.ip });
      res.json({ message: "Product added", product: newproduct });
    } catch (error) {
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(e => e.message);
        logger.warn("[addQuantity] Mongoose validation error", { errors, ip: req.ip });
        return res.status(400).json({ errors });
      }
      if (error.code === 11000) {
        logger.warn("[addQuantity] Duplicate key error", { error, ip: req.ip });
        return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
      }
      logger.error("[addQuantity] Failed to add quantity", { error, ip: req.ip });
      res.status(500).json({ error: 'Failed to add quantity' });
    }
  } catch (err) {
    logger.error("[addQuantity] Error occurred while adding product", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while adding product" });
  }
};

exports.Quantitystock = async (req, res) => {
  try {
    logger.info("[Quantitystock] Fetching quantity stock", { ip: req.ip });
    const Quantity = await QuantitySchema.find().sort({ createdAt: -1 });
    res.json(Quantity);
  } catch (err) {
    logger.error("[Quantitystock] Error fetching quantity stock", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while fetching quantity stock" });
  }
};

exports.deleteQuantity = async (req, res) => {
  const { id } = req.params;

  try {
    logger.info("[deleteQuantity] Delete quantity request", { id, ip: req.ip });
    const tire = await QuantitySchema.findById(id);

    if (!tire) {
      logger.warn("[deleteQuantity] Tire not found for delete", { id, ip: req.ip });
      return res.status(404).send({ status: "Tire not found" });
    }
    QuantitySchema.findByIdAndDelete(id)
      .then(() => {
        logger.info("[deleteQuantity] Product deleted", { id, ip: req.ip });
        res.status(200).send({ status: "product deleted" });
      })
      .catch((err) => {
        logger.error("[deleteQuantity] Error with deleting", { error: err, id, ip: req.ip });
        res.status(500).send({ status: "error with deleting" });
      });
  } catch (err) {
    logger.error("[deleteQuantity] Internal server error", { error: err, id, ip: req.ip });
    res.status(500).send({ status: "Internal server error" });
  }
};
