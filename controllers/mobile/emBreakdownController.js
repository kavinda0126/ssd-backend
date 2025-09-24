const { config } = require("dotenv")
const BreakdownRequestsSchema = require("../../models/mobile/EmBreakdownModel")
const logger = require("../../logger");

exports.addbreakdownreqdata = async (req,res)=>{
    const {cusName,cusEmail,vehicleNo,reqLocation,issue,contactNo}= req.body
    logger.info("[addbreakdownreqdata] Request received", { body: req.body, ip: req.ip });
    const emBreakdown= new BreakdownRequestsSchema({
        cusName,
        cusEmail,
        vehicleNo,
        reqLocation,
        issue,
        contactNo
    })
    try {
        if(!cusName||!cusEmail||!vehicleNo||!reqLocation||!issue||!contactNo){
            logger.warn("[addbreakdownreqdata] Validation failed: All fields required", { ip: req.ip });
            return res.status(400).json({message:'All Fields Required'})
        }
        await emBreakdown.save()
        logger.info("[addbreakdownreqdata] Breakdown request added", { id: emBreakdown._id, ip: req.ip });
        return res.status(200).json({message:'Breakdown request added to DB'})
    } catch (error) {
        logger.error("[addbreakdownreqdata] Error adding breakdown request", { error, ip: req.ip });
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ errors });
        }
        if (error.code === 11000) {
            return res.status(400).json({ errors: ['Duplicate key error'] });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
}

exports.getbreakdownreq = async (req,res)=>{
    logger.info("[getbreakdownreq] Fetching breakdown requests", { ip: req.ip });
    BreakdownRequestsSchema.find().then((mobile)=>{
        res.status(200).json(mobile)
    }) .catch ((error)=>{
        logger.error("[getbreakdownreq] Error fetching breakdown requests", { error, ip: req.ip });
        res.status(500).json({message :'Server Error'})
    })
}


exports.deletebreakdownreq = async (req,res)=>{
    const {id}= req.params;
    logger.info("[deletebreakdownreq] Delete breakdown request", { id, ip: req.ip });
    BreakdownRequestsSchema.findByIdAndDelete(id).then((mobile)=>{
        logger.info("[deletebreakdownreq] Request deleted successfully", { id, ip: req.ip });
        res.status(200).json({message :'Request Deleted Sucessfully'})
    }).catch((error)=>{
        logger.error("[deletebreakdownreq] Error deleting breakdown request", { error, id, ip: req.ip });
        res.status(500).json({message :'Server Error'})
    })
} 

exports.updatebreakdownreq = async (req, res) => {
    const { id } = req.params;
    const {technician}= req.body
    logger.info("[updatebreakdownreq] Update breakdown request", { id, body: req.body, ip: req.ip });
    try {
        if(!technician){
            logger.warn("[updatebreakdownreq] Validation failed: Technician required", { ip: req.ip });
            return res.status(400).json({message:'Technician is Required'})
        }
        const breakdUpdate = await BreakdownRequestsSchema.findById(id);
        if (!breakdUpdate) {
            logger.warn("[updatebreakdownreq] Breakdown request not found", { id, ip: req.ip });
            return res.status(404).json({ message: 'Breakdown Request not found' });
        }
        breakdUpdate.technician = technician;
        try {
            await breakdUpdate.save();
            logger.info("[updatebreakdownreq] Request updated successfully", { id, ip: req.ip });
            res.status(200).json({ message: 'Request Updated successfully' });
        } catch (error) {
            logger.error("[updatebreakdownreq] Error updating breakdown request (save)", { error, id, ip: req.ip });
            if (error.name === 'ValidationError') {
                const errors = Object.values(error.errors).map(e => e.message);
                return res.status(400).json({ errors });
            }
            if (error.code === 11000) {
                return res.status(400).json({ errors: ['Duplicate key error'] });
            }
            throw error;
        }
    } catch (error) {
        logger.error("[updatebreakdownreq] Error updating breakdown request", { error, id, ip: req.ip });
        res.status(500).json({ message: 'Server Error' });
    }
}
//