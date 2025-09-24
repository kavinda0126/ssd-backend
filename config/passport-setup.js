const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const RegistrationModel = require('../models/Customer/registrationModel');
require('dotenv').config();

// Serialize user into the sessions
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from the sessions
passport.deserializeUser(async (id, done) => {
  try {
    const user = await RegistrationModel.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// Configure Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: '/api/customer/auth/google/callback',
      scope: ['profile', 'email']
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user already exists in our database
        let user = await RegistrationModel.findOne({ googleId: profile.id });

        if (user) {
          // User exists, return the user
          return done(null, user);
        } else {
          // Generate a unique customer ID (similar to the existing method)
          const date = new Date();
          const year = date.getFullYear().toString().slice(-2);
          const month = (date.getMonth() + 1).toString().padStart(2, '0');
          const randomNum = Math.floor(Math.random() * 900) + 100; // 3-digit random number
          const cusId = `CUS${year}${month}${randomNum}`;

          // Create a new user
          const newUser = new RegistrationModel({
            cusId: cusId,
            Name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            // Generate a random 10-digit contact number for Google OAuth users
            contact: Math.floor(1000000000 + Math.random() * 9000000000).toString(),
            address: '',
            // Generate a random secure password for Google OAuth users
            password: Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-2) + '@1'
          });

          // Save the new user
          await newUser.save();
          return done(null, newUser);
        }
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

module.exports = passport;