const { config } = require("dotenv")
const MobileSchema = require("../../models/mobile/mobileModel")
const logger = require("../../logger");

exports.addmechanicalreqdata = async (req,res)=>{
    const {cusName,cusEmail,vehicleNo,reqDate,reqTime,reqLocation,issue,contactNo}= req.body
    logger.info("[addmechanicalreqdata] Request received", { body: req.body, ip: req.ip });
    const mobileS= new MobileSchema({
        cusName,
        cusEmail,
        vehicleNo,
        reqDate,
        reqTime,
        reqLocation,
        issue,
        contactNo
    })
    try {
        if(!cusName||!cusEmail||!vehicleNo||!reqDate||!reqTime||!reqLocation||!issue||!contactNo){
            logger.warn("[addmechanicalreqdata] Validation failed: All fields required", { ip: req.ip });
            return res.status(400).json({message:'All Fields Required'})
        }
        await mobileS.save()
        logger.info("[addmechanicalreqdata] Mobile request added", { id: mobileS._id, ip: req.ip });
        return res.status(200).json({message:'Mobile request added to DB'})
    } catch (error) {
        logger.error("[addmechanicalreqdata] Error adding mobile request", { error, ip: req.ip });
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

exports.getMechanical = async (req,res)=>{
    logger.info("[getMechanical] Fetching mechanical requests", { ip: req.ip });
    MobileSchema.find().then((mobile)=>{
        res.status(200).json(mobile)
    }) .catch ((error)=>{
        logger.error("[getMechanical] Error fetching mechanical requests", { error, ip: req.ip });
        res.status(500).json({message :'Server Error'})
    })
}


exports.deleteMechanical = async (req,res)=>{
    const {id}= req.params;
    logger.info("[deleteMechanical] Delete mechanical request", { id, ip: req.ip });
    MobileSchema.findByIdAndDelete(id).then((mobile)=>{
        logger.info("[deleteMechanical] Request deleted successfully", { id, ip: req.ip });
        res.status(200).json({message :'Request Deleted Sucessfully'})
    }).catch((error)=>{
        logger.error("[deleteMechanical] Error deleting mechanical request", { error, id, ip: req.ip });
        res.status(500).json({message :'Server Error'})
    })
} 

exports.updatemechanical = async (req, res) => {
    const { id } = req.params;
    const {technician}= req.body
    logger.info("[updatemechanical] Update mechanical request", { id, body: req.body, ip: req.ip });
    try {
        if(!technician){
            logger.warn("[updatemechanical] Validation failed: Technician required", { ip: req.ip });
            return res.status(400).json({message:'Technician is Required'})
        }
        const mechUpdate = await MobileSchema.findById(id);
        if (!mechUpdate) {
            logger.warn("[updatemechanical] Mechanical request not found", { id, ip: req.ip });
            return res.status(404).json({ message: 'Mechanical Request not found' });
        }
        mechUpdate.technician = technician;
        try {
            await mechUpdate.save();
            logger.info("[updatemechanical] Request updated successfully", { id, ip: req.ip });
            res.status(200).json({ message: 'Request Updated successfully' });
        } catch (error) {
            logger.error("[updatemechanical] Error updating mechanical request (save)", { error, id, ip: req.ip });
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
        logger.error("[updatemechanical] Error updating mechanical request", { error, id, ip: req.ip });
        res.status(500).json({ message: 'Server Error' });
    }
}