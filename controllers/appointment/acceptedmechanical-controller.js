
const { config } = require("dotenv")
const acceptedmechanicalSchema = require("../../models/appointment/acceptedMechanical")
const logger = require('../../logger');


exports.addacceptedmechanicalAppointment= async (req, res) => {
    // get data from fronend in request body to backend
    const userId = req.body.userId;
    const name = req.body.name;
    const cusType = req.body.cusType;
    const vType = req.body.vType;
    const vNo = req.body.vNo;
    const issue = req.body.issue;
    const contactNo = Number(req.body.contactNo);
    const appointmentdate = new Date(req.body.appointmentdate);
    const appointmenttime = req.body.appointmenttime;
    

    const newacceptedmechanicalAppointment= acceptedmechanicalSchema({
        userId,
        name,
        cusType,
        vType,
        vNo,
        issue,
        contactNo,
        appointmentdate,
        appointmenttime,
    });

    try {
        if (!name || !cusType || !vType || !vNo || !issue ||  !contactNo || !appointmentdate || !appointmenttime ) {
            logger.warn(`Missing required fields for accepted mechanical appointment. User: ${userId || 'unknown'}`);
            return res.status(400).json({ message: 'All Fields Required' })
        }
        try {
            await newacceptedmechanicalAppointment.save()
            logger.info(`Accepted mechanical appointment added. User: ${userId || 'unknown'}, Vehicle: ${vNo}`);
            res.status(200).json({ message: ' acceptedAppointment added to DB' })
        } catch (error) {
            if (error.name === 'ValidationError') {
                const errors = Object.values(error.errors).map(e => e.message);
                logger.warn(`Validation error on accepted mechanical appointment: ${errors.join(', ')}. User: ${userId || 'unknown'}`);
                return res.status(400).json({ errors });
            }
            if (error.code === 11000) {
                logger.warn(`Duplicate key error on accepted mechanical appointment. User: ${userId || 'unknown'}, Vehicle: ${vNo}`);
                return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
            }
            logger.error(`DB error on accepted mechanical appointment: ${error.message}. User: ${userId || 'unknown'}`);
            return res.status(500).json({ message: 'Internal server error' });
        }
    } catch (error) {
        logger.error(`Server error on accepted mechanical appointment: ${error.message}. User: ${userId || 'unknown'}`);
        return res.status(500).json({ message: 'Internal server error' });
    }
};


/* newacceptedmechanicalAppointment.save().then(()=>{
     res.json(" new Periodical Appointment added")
 }).catch((err)=>{
     console.log(err);
 })
}*/

exports.getacceptedmechanicalAppointment= async (req, res) => {
    acceptedmechanicalSchema.find().then((acceptedmechanicalAppointment) => {
        logger.info(`Fetched all accepted mechanical appointments.`);
        res.json(acceptedmechanicalAppointment)
    }).catch((err) => {
        logger.error(`Error fetching accepted mechanical appointments: ${err.message}`);
    })
}

exports.getacceptedmechanicalappointmentbyDate = async (req, res) => {
    const { appointmentdate } = req.params;
    const startDate = new Date(appointmentdate);
    const endDate = new Date(appointmentdate);
    endDate.setDate(endDate.getDate() + 1); // Increment the date by 1 to get the next day
    try {
        const acceptedmechanicalappointment = await acceptedmechanicalSchema.find({
            appointmentdate: { $gte: startDate, $lt: endDate }
        });
        if (acceptedmechanicalappointment.length > 0) {
            logger.info(`Fetched accepted mechanical appointments for date: ${appointmentdate}`);
            res.status(200).send({ status: "User fetched", data: acceptedmechanicalappointment });
        } else {
            logger.warn(`No accepted mechanical appointments found for date: ${appointmentdate}`);
            res.status(404).send({ status: "No appointments found for the given date" });
        }
    } catch (err) {
        logger.error(`Error fetching accepted mechanical appointments by date: ${err.message}`);
        res.status(500).send({ status: "Error with getting user", error: err.message });
    }
}