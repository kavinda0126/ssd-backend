const { config } = require("dotenv");
const orderSchema = require("../../models/inventory/Order");
const express = require("express");
const router = express.Router(); 
const path = require("path");
const PDFDocument = require('pdfkit');
const logger = require("../../logger");

function generateRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

exports.addorder = async (req, res) => {
  try {
    logger.info("[addorder] Request received", { body: req.body, ip: req.ip });
    const { date,email, products, total, status } = req.body;
    if (!date ||!email || !products || !total || !status  ) {
      logger.warn("[addorder] Validation failed: All fields are required", { ip: req.ip });
      return res.status(400).json({ error: "All fields are required" });
    }
    const randomNumber = generateRandomNumber(100, 999);
    const customId = `ord_${randomNumber}`;
    const neworder = new orderSchema({
        orderId : customId,
        date,
        email,
        products,
        total,
        status
    });
    try {
      await neworder.save();
      logger.info("[addorder] Order added", { orderId: neworder.orderId, ip: req.ip });
      res.json({ message: "order added", orderId: neworder.orderId });
    } catch (error) {
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(e => e.message);
        logger.warn("[addorder] Mongoose validation error", { errors, ip: req.ip });
        return res.status(400).json({ errors });
      }
      if (error.code === 11000) {
        logger.warn("[addorder] Duplicate key error", { error, ip: req.ip });
        return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
      }
      logger.error("[addorder] Failed to add order", { error, ip: req.ip });
      res.status(500).json({ error: 'Failed to add order' });
    }
  } catch (err) {
    logger.error("[addorder] Error occurred while adding order", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while adding order" });
  }
};

exports.pendingOrders = async (req, res) => {
  try {
    logger.info("[pendingOrders] Fetching pending orders", { ip: req.ip });
    const pendingOrders = await orderSchema.find({ status: "pending" }).sort({ createdAt: -1 });
    res.json(pendingOrders);
  } catch (err) {
    logger.error("[pendingOrders] Error fetching pending orders", { error: err, ip: req.ip });
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.completedOrders = async (req, res) => {
  try {
    logger.info("[completedOrders] Fetching completed orders", { ip: req.ip });
    const completedOrders = await orderSchema.find({ status: "completed" }).sort({ createdAt: -1 });
    res.json(completedOrders);
  } catch (err) {
    logger.error("[completedOrders] Error fetching completed orders", { error: err, ip: req.ip });
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.orderupdatetocompleted = async (req, res) => {
  try {
    logger.info("[orderupdatetocompleted] Update order to completed request", { params: req.params, body: req.body, ip: req.ip });
    const orderId = req.params.id;
    const {
      date,email, products, total, status
    } = req.body;

    const updateorder = {
      date : date,
        email : email,
        products : products,
        total : total,
        status : status
    };

    const updatedorder = await orderSchema.findByIdAndUpdate(
      orderId,
      updateorder,
      { new: true }
    );

    if (!updatedorder) {
      logger.warn("[orderupdatetocompleted] Product not found for update", { orderId, ip: req.ip });
      return res.status(404).json({ error: "Product not found" });
    }

    logger.info("[orderupdatetocompleted] Product updated", { orderId, ip: req.ip });
    res
      .status(200)
      .json({ status: "Product updated", product: updatedorder });
  } catch (err) {
    logger.error("[orderupdatetocompleted] Error occurred while updating product", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while updating product" });
  }
};