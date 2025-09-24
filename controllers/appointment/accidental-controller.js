const { config } = require("dotenv");
const accidentalSchema = require("../../models/appointment/accidentalRepairs");
const multer = require("multer");
const express = require("express");
const router = express.Router();
const path = require("path");
const axios = require("axios");
const fs = require("fs");
const logger = require('../../logger');

exports.addaccidentalAppointment = async (req, res) => {
  try {
    const {userId, name,email,cusType, vType, vNo, dateAccidentaOccured, damagedOccured, contactNo, appointmentdate, appointmenttime,image } = req.body;
    if (!userId||!name||!email||!cusType || !vType || !vNo || !dateAccidentaOccured || !damagedOccured || !contactNo || !appointmentdate || !appointmenttime || !image) {
      logger.warn(`Missing required fields for accidental appointment. User: ${userId || 'unknown'}`);
      return res.status(400).json({ error: "All fields are required" });
    }
    const newaccidentalAppointment = new accidentalSchema({
      userId,
      name,
      email,
      cusType,
      vType,
      vNo,
      dateAccidentaOccured,
      damagedOccured,
      contactNo,
      appointmentdate,
      appointmenttime,
      image
    });
    try {
  await newaccidentalAppointment.save();
  logger.info(`Accidental appointment added. User: ${userId || 'unknown'}, Vehicle: ${vNo}`);
  res.json({ message: "Appointment Added", accidentalAppointment: newaccidentalAppointment });
    } catch (error) {
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(e => e.message);
        logger.warn(`Validation error on accidental appointment: ${errors.join(', ')}. User: ${userId || 'unknown'}`);
        return res.status(400).json({ errors });
      }
      if (error.code === 11000) {
        logger.warn(`Duplicate key error on accidental appointment. User: ${userId || 'unknown'}, Vehicle: ${vNo}`);
        return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
      }
      logger.error(`DB error on accidental appointment: ${error.message}. User: ${userId || 'unknown'}`);
      res.status(500).json({ error: 'An error occurred while adding appointment' });
    }
  } catch (err) {
  logger.error(`Server error on accidental appointment: ${err.message}. User: ${userId || 'unknown'}`);
    res.status(500).json({ error: "An error occurred while adding Adding" });
  }
};
exports.getaccidentalAppointment = async (req, res) => {
  accidentalSchema.find().then((accidentalAppointment) => {
    logger.info(`Fetched all accidental appointments.`);
    res.json(accidentalAppointment)
  }).catch((err) => {
    logger.error(`Error fetching accidental appointments: ${err.message}`);
  })

}

exports.updateAccidentalAppointment= async (req, res) => {
  let accidentalAppId = req.params.id;
  //to get existing values
  const {userId, name,email,cusType, vType, vNo, dateAccidentaOccured, damagedOccured, contactNo, appointmentdate, appointmenttime,image } = req.body

  //object to store new values
  const updateAccidentalAppointment = {
    userId,
    name,
    email,
    cusType,
    vType,
    vNo,
    dateAccidentaOccured,
    damagedOccured,
    contactNo,
    appointmentdate,
    appointmenttime,
    image
  }

  //to find relavant apoointment to update
  const update = await  accidentalSchema.findByIdAndUpdate(accidentalAppId, updateAccidentalAppointment).then(() => {
    logger.info(`Accidental appointment updated. ID: ${accidentalAppId}`);
    res.status(200).send({ status: "Updated"})
  }).catch((err) => {
    logger.error(`Error updating accidental appointment: ${err.message}`);
    res.status(500).send({ status: "server error with update data", error: err.message });
  })

}

exports.deleteallwithimage= async (req, res) => {
  const { id } = req.params;
  const Url = req.body.image;
  await axios.delete("http://localhost:5000/appointment/deleteImage", {
    data: { Url: Url } // Pass the URL in the request body
  });
  logger.info(`Image deleted for accidental appointment. ID: ${id}`);

  try {
    const pendingsp =accidentalSchema.findById(id);

    if (!pendingsp) {
      logger.warn(`Attempted to delete non-existent accidental appointment. ID: ${id}`);
      return res.status(404).send({ status: "Appointment not found" });
    }
      accidentalSchema
        .findByIdAndDelete(id)
        .then(() => {
          logger.info(`Accidental appointment deleted. ID: ${id}`);
          res.status(200).send({ status: "Appointment deleted" });
        })
        .catch((err) => {
          logger.error(`Error deleting accidental appointment: ${err.message}`);
          res.status(500).send({ status: "error with deleting" });
        });
  } catch (err) {
  logger.error(`Server error deleting accidental appointment: ${err.message}`);
    res.status(500).send({ status: "Internal server error" });
  }
};


exports.deleteaccidentalAppointment = async (req, res) => {
  const { id } = req.params;

  try {
    const accidentalAppointment = await accidentalSchema.findById(id);
    if (!accidentalAppointment) {
      logger.warn(`Attempted to delete non-existent accidental appointment. ID: ${id}`);
      return res.status(404).send({ status: "accidentalAppointment not found" });
    }
    accidentalSchema.findByIdAndDelete(id)
      .then(() => {
        logger.info(`Accidental appointment deleted. ID: ${id}`);
        res.status(200).send({ status: "Appointment deleted" });
      })
      .catch((err) => {
        logger.error(`Error deleting accidental appointment: ${err.message}`);
        res.status(500).send({ status: "Error with deleting Appointment" });
      });
  } catch (err) {
    logger.error(`Server error deleting accidental appointment: ${err.message}`);
    res.status(500).send({ status: "Internal server error" });
  }
};

exports.getaccidentalappointmentbyuserId = async (req, res) => {
  const { userId } = req.params;
  try {
    const accidentalAppointment = await accidentalSchema.find({ userId: userId });
    if (accidentalAppointment) {
      logger.info(`Fetched accidental appointments for user: ${userId}`);
      res.status(200).send({ status: "User fetched", data: accidentalAppointment });
    } else {
      logger.warn(`No accidental appointments found for user: ${userId}`);
      res.status(404).send({ status: "User not found" });
    }
  } catch (err) {
    logger.error(`Error fetching accidental appointments by user: ${err.message}`);
    res.status(500).send({ status: "Error with getting user", error: err.message });
  }
}