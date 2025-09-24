const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const csrf = require("csurf");
const { db } = require("./db/db");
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
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// ----------------------------
// ✅ Security middleware (apply early)
app.use(securityHeaders);
app.use(additionalSecurityHeaders);
app.use(cspViolationReporter);

// ✅ Input sanitization
app.use(sanitizeInput);
app.use(trackValidationFailures);

// ✅ Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: false, limit: "10mb" }));
app.use(cookieParser());

// ----------------------------
// ✅ Session setup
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

// ✅ Passport setup
app.use(passport.initialize());
app.use(passport.session());

// ----------------------------
// ✅ CORS middleware (MUST be before CSRF + routes)
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "https://ssd-frontend-five.vercel.app",
  process.env.FRONTEND_URL,
  process.env.CUSTOMER_FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true); // allow non-browser clients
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
      "headers",
    ],
    maxAge: 86400,
  })
);

// ----------------------------
// ✅ CSRF protection setup
const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  },
});

// ✅ CSRF token route (MUST NOT be protected by csrfProtection)
app.get("/api/csrf-token", (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// ✅ Apply CSRF protection ONLY to state-changing routes
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  const skipPaths = [
    "/api/webhooks",
    "/api/hr/emp-login",
    "/api/customer/cus-login",
    "/api/customer/signup",
    "/customer/login",
    "/customer/register",
  ];

  if (skipPaths.some((path) => req.path.startsWith(path))) {
    return next();
  }

  csrfProtection(req, res, next);
});

// ----------------------------
// ✅ Static file routes
app.use("/uploads/hr", express.static(path.join(__dirname, "uploads", "hr")));
app.use("/uploads/SM", express.static(path.join(__dirname, "uploads", "SM")));
app.use("/uploads/im", express.static(path.join(__dirname, "uploads", "im")));
app.use("/uploads/CAM", express.static(path.join(__dirname, "uploads", "CAM")));
app.use(
  "/uploads/SM/Appointment",
  express.static(path.join(__dirname, "uploads", "SM", "Appointment"))
);

// ----------------------------
// ✅ API routes
app.use("/test", require("./routes/test-routes"));
app.use("/api/finance", require("./routes/finance-routes"));
app.use("/api/hr", require("./routes/hr-routes"));
app.use("/appointment", require("./routes/appointment-routes"));
app.use("/Product", require("./routes/Inventory-routes"));
app.use("/cam", require("./routes/CAM-routes"));
app.use("/api/vehicle", require("./routes/vehicle-routes"));
app.use("/api/mobile", require("./routes/mobile-routes"));
app.use("/api/sm", require("./routes/sm-routes"));
app.use("/api/customer", require("./routes/customer-routes"));

// ----------------------------
// ✅ 404 handler
app.use((req, res, next) => {
  const error = new HttpError("Could not find this route.", 404);
  next(error);
});

// ✅ Error handler
app.use(securityErrorHandler);

// ----------------------------
// ✅ Start server
const server = () => {
  db();
  app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`);
  });
};

server();
