
const contactusSchema = require('../models/contactusModel');
const logger = require("../logger");

const contactusController = {
  sendMessage: async (req, res) => {
    logger.info("[contactusController.sendMessage] Request received", { body: req.body, ip: req.ip });
    try {
      const { cusName, cusEmail, message } = req.body;
      // Create a new contact us message
      const newMessage = new contactusSchema({
        cusName,
        cusEmail,
        message
      });
      // Save the message to the database
      await newMessage.save();
      logger.info("[contactusController.sendMessage] Message saved", { id: newMessage._id, ip: req.ip });
      // Send success response
      res.status(201).json({ message: "Your message has been successfully sent" });
    } catch (error) {
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(e => e.message);
        logger.warn("[contactusController.sendMessage] Validation error", { errors, ip: req.ip });
        return res.status(400).json({ errors });
      }
      logger.error("[contactusController.sendMessage] Error sending message", { error, ip: req.ip });
      res.status(500).json({ error: "Internal server error" });
    }
  },

  getAllContacts : async (req, res) => {
    logger.info("[contactusController.getAllContacts] Fetching all contacts", { ip: req.ip });
    try {
        const contacts = await contactusSchema.find();
        res.json(contacts);
    } catch (error) {
        logger.error("[contactusController.getAllContacts] Error fetching contacts", { error, ip: req.ip });
        res.status(500).json({ message: 'Error fetching contacts' });
    }
  }
};

module.exports =  contactusController ;