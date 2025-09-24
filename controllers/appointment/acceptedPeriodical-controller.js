const { config } = require("dotenv")
const acceptedperiodicalSchema = require("../../models/appointment/acceptedPeriodical")
const logger = require('../../logger');


exports.addaceptedperiodicalAppointment = async (req, res) => {
    // get data from frontend via request body to backend
    const userId = req.body.userId; 
    const name = req.body.name;
    const cusType = req.body.cusType;
    const vType = req.body.vType;
    const vNo = req.body.vNo;
    const sType = req.body.sType;
    const lastServiceYear = Number(req.body.lastServiceYear);
    const lastServiceMonth = req.body.lastServiceMonth;
    const mileage = Number(req.body.mileage);
    const phone = Number(req.body.phone);
    const appointmentdate =new  Date(req.body.appointmentdate);
    const appointmenttime = req.body.appointmenttime;
    const msg = req.body.msg;

    
    const newacceptedPeriodicalAppointment = acceptedperiodicalSchema({
        userId,
        name,
        cusType,
        vType,
        vNo,
        sType,
        lastServiceYear,
        lastServiceMonth,
        mileage,
        phone,
        appointmentdate,
        appointmenttime,
        msg
    });

    try {
        if (!name ||!cusType|| !vType || !vNo || !sType || !lastServiceYear || !lastServiceMonth || !mileage || !phone || !appointmentdate || !appointmenttime) {
            logger.warn(`Missing required fields for accepted periodical appointment. User: ${userId || 'unknown'}`);
            return res.status(400).json({ message: 'Fill Required Fields' })
        }
        try {
            await newacceptedPeriodicalAppointment.save()
            logger.info(`Accepted periodical appointment added. User: ${userId || 'unknown'}, Vehicle: ${vNo}`);
            res.status(200).json({ message: 'New AcceptedAppointment added to DB' })
        } catch (error) {
            if (error.name === 'ValidationError') {
                const errors = Object.values(error.errors).map(e => e.message);
                logger.warn(`Validation error on accepted periodical appointment: ${errors.join(', ')}. User: ${userId || 'unknown'}`);
                return res.status(400).json({ errors });
            }
            if (error.code === 11000) {
                logger.warn(`Duplicate key error on accepted periodical appointment. User: ${userId || 'unknown'}, Vehicle: ${vNo}`);
                return res.status(400).json({ errors: ['Duplicate key error: A record with this unique value already exists.'] });
            }
            logger.error(`DB error on accepted periodical appointment: ${error.message}. User: ${userId || 'unknown'}`);
            return res.status(500).json({ message: 'Internal server error' });
        }
    } catch (error) {
        logger.error(`Server error on accepted periodical appointment: ${error.message}. User: ${userId || 'unknown'}`);
        return res.status(500).json({ message: 'Internal server error' });
    }
};


/* newacceptedPeriodicalAppointment.save().then(()=>{
     res.json(" new accepted Appointment added")
 }).catch((err)=>{
     console.log(err);
 })
}*/

exports.getacceptedperiodicalAppointment = async (req, res) => {
    acceptedperiodicalSchema.find().then((acceptedperiodicalAppointments) => {
        logger.info(`Fetched all accepted periodical appointments.`);
        res.json(acceptedperiodicalAppointments)
    }).catch((err) => {
        logger.error(`Error fetching accepted periodical appointments: ${err.message}`);
    })
}

/*exports.deleteacceptedPeriodical = async (req, res) => {
    const { id } = req.params;
    acceptedperiodicalSchema.findByIdAndDelete(id).then((acceptedperiodicalAppointment) => {
        res.status(200).json({ message: 'AcceptedPeriodical Appointment Deleted Sucessfully' })
    }).catch((error) => {
        res.status(500).json({ message: 'Server Error' })
    })
}*/

exports.getacceptedperiodicalappointmentbyDate = async (req, res) => {
    const { appointmentdate } = req.params;
    const startDate = new Date(appointmentdate);
    const endDate = new Date(appointmentdate);
    endDate.setDate(endDate.getDate() + 1); // Increment the date by 1 to get the next day
    try {
        const acceptedperiodicalappointment = await acceptedperiodicalSchema.find({
            appointmentdate: { $gte: startDate, $lt: endDate }
        });
        if (acceptedperiodicalappointment.length > 0) {
            logger.info(`Fetched accepted periodical appointments for date: ${appointmentdate}`);
            res.status(200).send({ status: "User fetched", data: acceptedperiodicalappointment });
        } else {
            logger.warn(`No accepted periodical appointments found for date: ${appointmentdate}`);
            res.status(404).send({ status: "No appointments found for the given date" });
        }
    } catch (err) {
        logger.error(`Error fetching accepted periodical appointments by date: ${err.message}`);
        res.status(500).send({ status: "Error with getting user", error: err.message });
    }
}
