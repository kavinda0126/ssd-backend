const { addmechanicalreqdata,getMechanical,updatemechanical,deleteMechanical } = require('../controllers/mobile/mobileController')
const { addcarrierreqdata,getcarrierreq,updatecarrierreq,deletecarrierreq } = require('../controllers/mobile/vehicleCarrierController')
const { addbreakdownreqdata,getbreakdownreq,updatebreakdownreq,deletebreakdownreq } = require('../controllers/mobile/emBreakdownController')
const contactUsController =require ("../controllers/contactusController")
const { handleValidationErrors } = require('../middleware/inputValidation');
const { 
  mobileServiceRules, 
  breakdownRequestRules, 
  carrierRequestRules, 
  technicianAssignmentRules,
  mongoIdParamRules 
} = require('../validation/mobileValidation');

// get this page if main route would be 'MobileService'

const router = require ('express').Router()

//mechanical
router.post('/add-mechanical', mobileServiceRules, handleValidationErrors, addmechanicalreqdata)
router.get('/get-mechanical', getMechanical)
router.put('/update-mechanical/:id', mongoIdParamRules, technicianAssignmentRules, handleValidationErrors, updatemechanical)
router.delete('/delete-mechanical/:id', mongoIdParamRules, handleValidationErrors, deleteMechanical)

//vehicle carrier
router.post('/add-vehiclecarrier', carrierRequestRules, handleValidationErrors, addcarrierreqdata)
router.get('/get-vehiclecarrier', getcarrierreq)
router.put('/update-vehiclecarrier/:id', mongoIdParamRules, carrierRequestRules, handleValidationErrors, updatecarrierreq)
router.delete('/delete-vehiclecarrier/:id', mongoIdParamRules, handleValidationErrors, deletecarrierreq)

//emergency breakdown
router.post('/add-breakdown', breakdownRequestRules, handleValidationErrors, addbreakdownreqdata)
router.get('/get-breakdown', getbreakdownreq)
router.put('/update-breakdown/:id', mongoIdParamRules, technicianAssignmentRules, handleValidationErrors, updatebreakdownreq)
router.delete('/delete-breakdown/:id', mongoIdParamRules, handleValidationErrors, deletebreakdownreq)

//contactus
router.post('/contact', contactUsController.sendMessage);
// Route to get all contact us messages
router.get('/contact-us-messages', contactUsController.getAllContacts);


module.exports=router