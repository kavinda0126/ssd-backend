const RegistartionController = require("../controllers/Customer/registration-controller");
const GoogleAuthController = require("../controllers/Customer/google-auth-controller");
const bodyParser = require("body-parser");
const { body } = require("express-validator");
const { handleValidationErrors } = require("../middleware/inputValidation");
const { 
  customerRegistrationRules, 
  customerLoginRules, 
  customerUpdateRules 
} = require("../validation/customerValidation");
const router = require("express").Router();
router.use(bodyParser.json());
const {addCustomer} = require("../controllers/Customer/registration-controller");
const passport = require('../config/passport-setup');
const { loginLimiter } = require('../config/auth/rate-limits');


//Registration Routes
router.post("/signup/add-customer", customerRegistrationRules, handleValidationErrors, RegistartionController.createCustomer);
router.get("/signup/get-customer/:id", RegistartionController.getCustomerById);
router.patch("/signup/update-customer/:id", customerUpdateRules, handleValidationErrors, RegistartionController.updateCustomerById);
router.delete("/signup/delete-customer/:id", RegistartionController.deleteCustomerById);

//Login Routes
router.post("/cus-login",loginLimiter, customerLoginRules, handleValidationErrors, RegistartionController.loginCustomer);

// Google OAuth Routes
router.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/auth/google/callback', 
  passport.authenticate('google', { failureRedirect: '/customer/cuslogin' }),
  GoogleAuthController.googleAuthCallback
);

module.exports = router;