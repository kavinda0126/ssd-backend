
const { config } = require("dotenv")
const acceptedaccidentalSchema = require("../../models/appointment/acceptedaccidental")
const logger = require('../../logger');


exports.addacceptedaccidentalAppointment= async (req, res) => {
    // get data from fronend in request body to backend
    
    const userId = req.body.userId;
    const name = req.body.name;
    const cusType  = req.body.cusType;
    const vType = req.body.vType;
    const vNo = req.body.vNo;
    const dateAccidentaOccured =new Date(req.body.dateAccidentaOccured);
    const damagedOccured = req.body.damagedOccured;
    const contactNo = Number(req.body.contactNo);
    const appointmentdate = new Date(req.body.appointmentdate);
    const appointmenttime = req.body.appointmenttime;
    const image = req.body.image;
    

    const newacceptedaccidentalAppointment= acceptedaccidentalSchema({
        userId,
        name,
        cusType ,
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
        if (!name ||!cusType || !vType || !vNo || !dateAccidentaOccured || !damagedOccured|| !contactNo || !appointmentdate || !appointmenttime ||!image) {
            logger.warn(`Missing required fields for accepted accidental appointment. User: ${userId || 'unknown'}`);
            return res.status(400).json({ message: 'All Fields Required' })
        }
        try {
            await newacceptedaccidentalAppointment.save()
            logger.info(`Accepted accidental appointment added. User: ${userId || 'unknown'}, Vehicle: ${vNo}`);
            res.status(200).json({ message: ' acceptedAppointment added to DB' })
        } catch (error) {
            if (error.name === 'ValidationError') {
                const errors = Object.values(error.errors).map(e => e.message);
                logger.warn(`Validation error on accepted accidental appointment: ${errors.join(', ')}. User: ${userId || 'unknown'}`);
                return res.status(400).json({ errors });
            }
            if (error.code === 11000) {
                logger.warn(`Duplicate key error on accepted accidental appointment. User: ${userId || 'unknown'}, Vehicle: ${vNo}`);
                return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
            }
            logger.error(`DB error on accepted accidental appointment: ${error.message}. User: ${userId || 'unknown'}`);
            return res.status(500).json({ message: 'Internal server error' });
        }
    } catch (error) {
        logger.error(`Server error on accepted accidental appointment: ${error.message}. User: ${userId || 'unknown'}`);
        return res.status(500).json({ message: 'Internal server error' });
    }
};


/* newacceptedaccidentalAppointment.save().then(()=>{
     res.json(" new Periodical Appointment added")
 }).catch((err)=>{
     console.log(err);
 })
}*/

exports.getacceptedaccidentalAppointment= async (req, res) => {
    acceptedaccidentalSchema.find().then((acceptedaccidentalAppointment) => {
        logger.info(`Fetched all accepted accidental appointments.`);
        res.json(acceptedaccidentalAppointment)
    }).catch((err) => {
        logger.error(`Error fetching accepted accidental appointments: ${err.message}`);
    })
}
exports.getacceptedaccidentalappointmentbyDate = async (req, res) => {
    const { appointmentdate } = req.params;
    const startDate = new Date(appointmentdate);
    const endDate = new Date(appointmentdate);
    endDate.setDate(endDate.getDate() + 1); // Increment the date by 1 to get the next day
    try {
        const acceptedappointmentaccidental = await acceptedaccidentalSchema.find({
            appointmentdate: { $gte: startDate, $lt: endDate }
        });
        if (acceptedappointmentaccidental.length > 0) {
            logger.info(`Fetched accepted accidental appointments for date: ${appointmentdate}`);
            res.status(200).send({ status: "User fetched", data: acceptedappointmentaccidental });
        } else {
            logger.warn(`No accepted accidental appointments found for date: ${appointmentdate}`);
            res.status(404).send({ status: "No appointments found for the given date" });
        }
    } catch (err) {
        logger.error(`Error fetching accepted accidental appointments by date: ${err.message}`);
        res.status(500).send({ status: "Error with getting user", error: err.message });
    }
}