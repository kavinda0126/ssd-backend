const { config } = require("dotenv");
const cartSchema = require("../../models/inventory/cart");
const express = require("express");
const router = express.Router(); 
const path = require("path");
const PDFDocument = require('pdfkit');
const logger = require("../../logger");

exports.addcart = async (req, res) => {
  try {
    logger.info("[addcart] Request received", { body: req.body, ip: req.ip });
    const { product_name, unit_price , quantity,image } = req.body;
    if (!product_name || !unit_price || !quantity || !image) {
      logger.warn("[addcart] Validation failed: All fields are required", { ip: req.ip });
      return res.status(400).json({ error: "All fields are required" });
    }
    const Quantity = Number(quantity);
    const UnitPrice = Number(unit_price);
    if (typeof Quantity !== "number" || isNaN(Quantity) || Quantity <= 0) {
      logger.warn("[addcart] Validation failed: Invalid quantity", { quantity, ip: req.ip });
      return res.status(400).json({ error: "Quantity must be a positive number" });
    }
    if (typeof UnitPrice !== "number" || isNaN(UnitPrice) || UnitPrice <= 0) {
      logger.warn("[addcart] Validation failed: Invalid unit price", { unit_price, ip: req.ip });
      return res.status(400).json({ error: "Unit price must be a positive number" });
    }
    const newcart = new cartSchema({
      Product_name: product_name,
      Unit_price: UnitPrice,
      Quantity: Quantity,
      image: image,
    });
    try {
      await newcart.save();
      logger.info("[addcart] Product added to cart", { id: newcart._id, ip: req.ip });
      res.json({ message: "Product added", product: newcart });
    } catch (error) {
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(e => e.message);
        logger.warn("[addcart] Mongoose validation error", { errors, ip: req.ip });
        return res.status(400).json({ errors });
      }
      if (error.code === 11000) {
        logger.warn("[addcart] Duplicate key error", { error, ip: req.ip });
        return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
      }
      logger.error("[addcart] Failed to add product to cart", { error, ip: req.ip });
      res.status(500).json({ error: 'Failed to add product to cart' });
    }
  } catch (err) {
    logger.error("[addcart] Error occurred while adding product", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while adding product" });
  }
};

exports.updatecart = async (req, res) => {
  try {
    logger.info("[updatecart] Update cart request", { params: req.params, body: req.body, ip: req.ip });
    const productId = req.params.id;
    const { Product_name, Unit_price, Quantity, image } =
      req.body;

    const updatecart = {
      Product_name,
      Unit_price,
      Quantity,
      image,
    };

    const updatedProduct = await cartSchema.findByIdAndUpdate(
      productId,
      updatecart,
      { new: true }
    );

    if (!updatedProduct) {
      logger.warn("[updatecart] Product not found for update", { productId, ip: req.ip });
      return res.status(404).json({ error: "Product not found" });
    }

    logger.info("[updatecart] Product updated", { productId, ip: req.ip });
    res
      .status(200)
      .json({ status: "Product updated", product: updatedProduct });
  } catch (err) {
    logger.error("[updatecart] Error occurred while updating product", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while updating product" });
  }
};

exports.cartStock = async (req, res) => {
  try {
    logger.info("[cartStock] Fetching cart stock", { ip: req.ip });
    const carts = await cartSchema.find().sort({ createdAt: -1 });
    res.json(carts);
  } catch (err) {
    logger.error("[cartStock] Error fetching cart stock", { error: err, ip: req.ip });
    res.status(500).json({ error: "An error occurred while fetching cart stock" });
  }
};

exports.deletecarts = async (req, res) => {
  const { id } = req.params;

  try {
    logger.info("[deletecarts] Delete cart request", { id, ip: req.ip });
    const cart = await cartSchema.findById(id);

    if (!cart) {
      logger.warn("[deletecarts] Cart not found for delete", { id, ip: req.ip });
      return res.status(404).send({ status: "cart not found" });
    }
    cartSchema.findByIdAndDelete(id)
      .then(() => {
        logger.info("[deletecarts] Product deleted", { id, ip: req.ip });
        res.status(200).send({ status: "Product deleted" });
      })
      .catch((err) => {
        logger.error("[deletecarts] Error with deleting product", { error: err, id, ip: req.ip });
        res.status(500).send({ status: "Error with deleting product" });
      });
  } catch (err) {
    logger.error("[deletecarts] Internal server error", { error: err, id, ip: req.ip });
    res.status(500).send({ status: "Internal server error" });
  }
};
exports.emptycart = async (req, res) => {
  try {
    logger.info("[emptycart] Empty cart request", { ip: req.ip });
    await cartSchema.deleteMany({});
    logger.info("[emptycart] All items deleted successfully", { ip: req.ip });
    res.status(200).json({ message: 'All items deleted successfully' });
  } catch (error) {
    logger.error('[emptycart] Error deleting items', { error, ip: req.ip });
    res.status(500).json({ error: 'An error occurred while deleting items' });
  }
};

exports.generatePDF = async (req, res) => {
  try {
    logger.info("[generatePDF] Generate PDF request", { query: req.query, ip: req.ip });
    const { orderId } = req.query;
    const doc = new PDFDocument();
    const currentDate = new Date().toLocaleDateString('en-US');
    const carts = await cartSchema.find().sort({ createdAt: -1 });
    doc.text('Neo Tech Motors',{align:'center'})
    doc.moveDown();
    doc.moveDown(); 
    doc.text(`323/1/A Main Street Battaramulla`, { align: 'left',color:'#31363F'});
    doc.text(`info@neotech.com`, { align: 'left',color:'#31363F'});
    doc.text(`0112887998`, { align: 'left',color:'#31363F'});
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(); 
    
    doc.text('Your Order Summary', { align: 'center', size: 20 });
    doc.moveDown();  
    doc.text(`Order id : ${orderId}`, { align: 'left'});
    doc.text(`Date: ${currentDate}`, { align: 'left'});
    doc.moveDown(); 
    doc.text('Your Order Summary', { align: 'center', size: 20 });
    doc.moveDown(); 
    const headers = ['Product', 'Quantity', 'Unit Price', 'Total'];
const columnWidths = [200, 100, 100, 100];
const startXPositions = columnWidths.reduce((acc, width, index) => {
  acc.push(index === 0 ? 50 : acc[index - 1] + columnWidths[index - 1]);
  return acc;
}, []);
const startYPosition = doc.y;
headers.forEach((header, index) => {
  doc.text(header, startXPositions[index], startYPosition, { width: columnWidths[index], align: 'center', bold: true });
});
   doc.moveDown(); 
    let total = 0;
    carts.forEach((cart, index) => {
      const itemTotal = cart.Quantity * cart.Unit_price;
      total += itemTotal;
      const rowData = [cart.Product_name, cart.Quantity.toString(), `Rs.${cart.Unit_price.toFixed(2)}`, `Rs.${itemTotal.toFixed(2)}`];
      const currentYPosition = doc.y + 10;
      rowData.forEach((cell, cellIndex) => {
        const currentXPosition = startXPositions[cellIndex];
        doc.text(cell, currentXPosition, currentYPosition, { width: columnWidths[cellIndex], align: 'center' });
      });
    doc.moveDown();
    });
    doc.moveTo(startXPositions[3], doc.y + 10).lineTo(startXPositions[3] + columnWidths[3], doc.y + 10).stroke(); 
    doc.text(`    Rs.${total.toFixed(2)}`, startXPositions[3], doc.y + 15, { width: columnWidths[3]});
    doc.moveTo(startXPositions[3], doc.y + 5).lineTo(startXPositions[3] + columnWidths[3], doc.y + 5).stroke();
    doc.moveTo(startXPositions[3], doc.y + 1).lineTo(startXPositions[3] + columnWidths[3], doc.y + 1).stroke();  
   
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="ordersummary.pdf"');
    doc.pipe(res);
    doc.end();
  } catch (error) {
    logger.error('[generatePDF] Error generating PDF', { error, ip: req.ip });
    res.status(500).send('Error generating PDF');
  }
};

exports.clearCart = async function(req, res) {
  try {
    logger.info("[clearCart] Clear cart data request", { ip: req.ip });
    await cartSchema.clearAllData();
    logger.info("[clearCart] Cart data cleared successfully", { ip: req.ip });
    res.status(200).json({ message: "Cart data cleared successfully" });
  } catch (error) {
    logger.error("[clearCart] Error clearing cart data", { error, ip: req.ip });
    res.status(500).json({ error: "An error occurred while clearing cart data" });
  }
};