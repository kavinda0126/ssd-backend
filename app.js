const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const csrf = require("csurf");
const { db } = require("./db/db");
const { readdirSync } = require("fs");
const HttpError = require("./models/http-error");
const path = require("path");
const checkAuth = require("./middleware/check-auth");
const {
  securityHeaders,
  additionalSecurityHeaders,
  cspViolationReporter,
} = require("./middleware/securityHeaders");
const {
  sanitizeInput,
  trackValidationFailures,
  securityErrorHandler,
} = require("./middleware/inputValidation");
const passport = require("./config/passport-setup");
const session = require("express-session");
const app = express();
require("dotenv").config();
const PORT = process.env.PORT || 5000;
// Security middleware - must be applied early
app.use(securityHeaders);
app.use(additionalSecurityHeaders);
app.use(cspViolationReporter);
// Input sanitization and validation tracking
app.use(sanitizeInput);
app.use(trackValidationFailures);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: false, limit: "10mb" }));
app.use(cookieParser());
// Initialize express session
app.use(
  session({
    secret: "neotech-security-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Use secure cookies in production
      sameSite: "lax", // CSRF protection
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);
// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());
// CSRF Protection
const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  },
});
// Apply CSRF protection to state-changing routes only
app.use((req, res, next) => {
  // Skip CSRF for GET, HEAD, OPTIONS requests and certain paths
  if (
    req.method === "GET" ||
    req.method === "HEAD" ||
    req.method === "OPTIONS"
  ) {
    return next();
  }
  // Skip CSRF for specific paths that need it (like webhooks, login routes)
  const skipPaths = [
    "/api/webhooks",
    "/api/hr/emp-login",
    "/api/customer/cus-login",
    "/api/customer/signup",
    "/customer/login", // Add for test compatibility
    "/customer/register", // Add for test compatibility
  ];
  if (skipPaths.some((path) => req.path.startsWith(path))) {
    return next();
  }
  // Apply CSRF protection
  csrfProtection(req, res, next);
});
// CORS configuration with specific origins
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "https://ssd-frontend-five.vercel.app",
  process.env.FRONTEND_URL,
  process.env.CUSTOMER_FRONTEND_URL,
].filter(Boolean); // Remove undefined values
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        console.warn(`CORS blocked request from origin: ${origin}`);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: [
      "authorization",
      "Content-Type",
      "X-Requested-With",
      "X-CSRF-Token",
      "headers"
    ],
    maxAge: 86400, // 24 hours
  })
);
app.use("/uploads/hr", express.static(path.join(__dirname, "uploads", "hr")));
app.use("/uploads/SM", express.static(path.join(__dirname, "uploads", "SM")));
app.use("/uploads/im", express.static(path.join(__dirname, "uploads", "im")));
app.use("/uploads/CAM", express.static(path.join(__dirname, "uploads", "CAM")));
app.use(
  "/uploads/SM/Appointment",
  express.static(path.join(__dirname, "uploads", "SM", "Appointment"))
);
// // Load finance routes
// readdirSync("./routes").map((route) =>
//   app.use("/api/finance", require("./routes/" + route))
// );
// //Load employee routes
// readdirSync("./routes").map((route) =>
//   app.use("/api/hr", require("./routes/" + route))
// );
// //Appointment
// const periodicalroute = require("./routes/appointment-routes");
// app.use("/appointment", periodicalroute);
// //Load Inventory
// readdirSync("./routes/").map((route) =>
//   app.use("/Product", require("./routes/" + route))
// );
// //CAS
// readdirSync("./routes").map((route) =>
//   app.use("/cam", require("./routes/" + route))
// );
// //Vehicle
// readdirSync("./routes").map((route) =>
//   app.use("/api/vehicle", require("./routes/" + route))
// );
// //Mobile
// readdirSync("./routes").map((route) =>
//   app.use("/api/mobile", require("./routes/" + route))
// );
// //services
// readdirSync("./routes").map((route) =>
//   app.use("/api/sm", require("./routes/" + route))
// );
// //Load customer routes
// readdirSync("./routes").map((route) =>
//   app.use("/api/customer", require("./routes/" + route))
// );
// CSRF Token endpoint - must be before other routes
app.get("/api/csrf-token", csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});
// Test routes for CSRF verification
app.use("/test", require("./routes/test-routes"));
// Load finance routes
app.use("/api/finance", require("./routes/finance-routes"));
// Load employee routes
app.use("/api/hr", require("./routes/hr-routes"));
// Appointment
app.use("/appointment", require("./routes/appointment-routes"));
// Load Inventory
app.use("/Product", require("./routes/Inventory-routes"));
// CAS
app.use("/cam", require("./routes/CAM-routes"));
// Vehicle
app.use("/api/vehicle", require("./routes/vehicle-routes"));
// Mobile
app.use("/api/mobile", require("./routes/mobile-routes"));
// Services
app.use("/api/sm", require("./routes/sm-routes"));
// Load customer routes
app.use("/api/customer", require("./routes/customer-routes"));
//handle 404 errors
app.use((req, res, next) => {
  const error = new HttpError("Could not find this route.", 404);
  next(error);
});
// Security-aware error handler
app.use(securityErrorHandler);
const server = () => {
  db();
  app.listen(PORT, () => {
    console.log("Listening to port");
  });
};
server();