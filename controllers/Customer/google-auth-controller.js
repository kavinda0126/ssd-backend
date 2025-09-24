const jwt = require('jsonwebtoken');
const RegistrationModel = require('../../models/Customer/registrationModel');

class GoogleAuthController {
  // Handle successful Google authentication
  static async googleAuthCallback(req, res) {
    try {
      // req.user contains the authenticated user from passport
      const user = req.user;
      
      if (!user) {
        return res.redirect(`${process.env.FRONTEND_URL}/customer/cuslogin?error=authentication_failed`);
      }

      // Generate JWT token similar to regular login
      const token = jwt.sign(
        { userId: user.cusId, email: user.email },
         process.env.JWT_SECRET_CUSTOMER,
        { expiresIn: "1h" }
      );

      // Redirect to frontend with token and user info as query parameters
      // The frontend will handle storing these in localStorage
      const redirectUrl = `${process.env.FRONTEND_URL}/customer/auth/google/success` +
        `?token=${token}` +
        `&userId=${user.cusId}` +
        `&email=${encodeURIComponent(user.email)}` +
        `&name=${encodeURIComponent(user.Name)}`;

      res.redirect(redirectUrl);
    } catch (error) {
      console.error('Google auth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/customer/cuslogin?error=server_error`);
    }
  }
}

module.exports = GoogleAuthController;