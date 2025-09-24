// vehicle-routes.js
const express = require('express');
const router = express.Router();
const VehicleController = require('../controllers/vehicle/vehicle-controller');
const ServiceReqController = require('../controllers/vehicle/serviceReq-controller');
const { handleValidationErrors } = require('../middleware/inputValidation');
const { vehicleRules, serviceRequestRules, mongoIdParamRules } = require('../validation/vehicleValidation');

// vehicle routes
router.get('/vehicles', VehicleController.getVehicles);
router.get('/vehicle/:id', mongoIdParamRules, handleValidationErrors, VehicleController.getVehicleById);
router.post('/add-vehicle', vehicleRules, handleValidationErrors, VehicleController.createVehicle);
router.put('/update-vehicle/:id', mongoIdParamRules, vehicleRules, handleValidationErrors, VehicleController.updateVehicle);
router.delete('/delete-vehicle/:id', mongoIdParamRules, handleValidationErrors, VehicleController.deleteVehicle);

// service request routes
router.get('/serviceReqs', ServiceReqController.getServiceReqs);
router.get('/serviceReq/:id', mongoIdParamRules, handleValidationErrors, ServiceReqController.getServiceReqById);
router.post('/add-serviceReq', serviceRequestRules, handleValidationErrors, ServiceReqController.createServiceReq);
router.put('/update-serviceReq/:id', mongoIdParamRules, serviceRequestRules, handleValidationErrors, ServiceReqController.updateServiceReq);
router.delete('/delete-serviceReq/:id', mongoIdParamRules, handleValidationErrors, ServiceReqController.deleteServiceReq);
router.post('/add-serviceReqApp', serviceRequestRules, handleValidationErrors, ServiceReqController.createServiceReqfromApp);

module.exports = router;
