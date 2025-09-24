const { config } = require("dotenv")
const CarrierRequestsSchema = require("../../models/mobile/vehicleCarrierModel")
const logger = require("../../logger");

exports.addcarrierreqdata = async (req,res)=>{
    const {cusName,cusEmail,vehicleNo,reqDate,reqTime,reqLocation,additionalInfo,contactNo}= req.body
    logger.info("[addcarrierreqdata] Request received", { body: req.body, ip: req.ip });
    const vehiCarrier= new CarrierRequestsSchema({
        cusName,
        cusEmail,
        vehicleNo,
        reqDate,
        reqTime,
        reqLocation,
        additionalInfo,
        contactNo
    })
    try {
        if(!cusName||!cusEmail||!vehicleNo||!reqDate||!reqTime||!reqLocation||!additionalInfo||!contactNo){
            logger.warn("[addcarrierreqdata] Validation failed: All fields required", { ip: req.ip });
            return res.status(400).json({message:'All Fields Required'})
        }
        await vehiCarrier.save()
        logger.info("[addcarrierreqdata] Vehicle carrier request added", { id: vehiCarrier._id, ip: req.ip });
        return res.status(200).json({message:'Vehicle carrier request added to DB'})
    } catch (error) {
        logger.error("[addcarrierreqdata] Error adding vehicle carrier request", { error, ip: req.ip });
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

exports.getcarrierreq = async (req,res)=>{
    logger.info("[getcarrierreq] Fetching carrier requests", { ip: req.ip });
    CarrierRequestsSchema.find().then((mobile)=>{
        res.status(200).json(mobile)
    }) .catch ((error)=>{
        logger.error("[getcarrierreq] Error fetching carrier requests", { error, ip: req.ip });
        res.status(500).json({message :'Server Error'})
    })
}


exports.deletecarrierreq = async (req,res)=>{
    const {id}= req.params;
    logger.info("[deletecarrierreq] Delete carrier request", { id, ip: req.ip });
    CarrierRequestsSchema.findByIdAndDelete(id).then((mobile)=>{
        logger.info("[deletecarrierreq] Request deleted successfully", { id, ip: req.ip });
        res.status(200).json({message :'Request Deleted Sucessfully'})
    }).catch((error)=>{
        logger.error("[deletecarrierreq] Error deleting carrier request", { error, id, ip: req.ip });
        res.status(500).json({message :'Server Error'})
    })
} 

exports.updatecarrierreq = async (req, res) => {
    const { id } = req.params;
    const {cusName,cusEmail,vehicleNo,reqDate,reqTime,reqLocation,additionalInfo,contactNo}= req.body
    logger.info("[updatecarrierreq] Update carrier request", { id, body: req.body, ip: req.ip });
    try {
        if(!cusName||!cusEmail||!vehicleNo||!reqDate||!reqTime||!reqLocation||!additionalInfo||!contactNo){
            logger.warn("[updatecarrierreq] Validation failed: All fields required", { ip: req.ip });
            return res.status(400).json({message:'All Fields Required'})
        }
        const carrUpdate = await CarrierRequestsSchema.findById(id);
        if (!carrUpdate) {
            logger.warn("[updatecarrierreq] Carrier request not found", { id, ip: req.ip });
            return res.status(404).json({ message: 'Carrier Request not found' });
        }
        carrUpdate.cusName = cusName;
        carrUpdate.cusEmail = cusEmail;
        carrUpdate.vehicleNo = vehicleNo;
        carrUpdate.reqDate = reqDate;
        carrUpdate.reqTime = reqTime;
        carrUpdate.reqLocation = reqLocation;
        carrUpdate.additionalInfo = additionalInfo;
        carrUpdate.contactNo = contactNo;
        try {
            await carrUpdate.save();
            logger.info("[updatecarrierreq] Request updated successfully", { id, ip: req.ip });
            res.status(200).json({ message: 'Request Updated successfully' });
        } catch (error) {
            logger.error("[updatecarrierreq] Error updating carrier request (save)", { error, id, ip: req.ip });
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
        logger.error("[updatecarrierreq] Error updating carrier request", { error, id, ip: req.ip });
        res.status(500).json({ message: 'Server Error' });
    }
}