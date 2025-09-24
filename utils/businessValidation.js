const validateBusinessRules = (data, type = 'consultation') => {
  const errors = [];
  
  switch (type) {
    case 'consultation':
      return validateConsultationRules(data);
    case 'feedback':
      return validateFeedbackRules(data);
    case 'customer':
      return validateCustomerRules(data);
    default:
      return { isValid: false, errors: ['Unknown validation type'] };
  }
};

const validateConsultationRules = (data) => {
  const errors = [];
  
  // Required fields validation
  if (!data.userId) {
    errors.push('User ID is required');
  }
  
  if (!data.issue || data.issue.trim().length < 10) {
    errors.push('Issue description must be at least 10 characters');
  }
  
  if (data.issue && data.issue.length > 1000) {
    errors.push('Issue description cannot exceed 1000 characters');
  }
  
  // Business rule: Only allow consultations during business hours
  const currentHour = new Date().getHours();
  if (currentHour < 8 || currentHour > 18) {
    errors.push('Consultations can only be created during business hours (8 AM - 6 PM)');
  }
  
  // Business rule: Limit consultations per user per day
  if (data.dailyConsultationCount && data.dailyConsultationCount >= 3) {
    errors.push('Maximum 3 consultations allowed per day');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateFeedbackRules = (data) => {
  const errors = [];
  
  // Required fields validation
  if (!data.userId) {
    errors.push('User ID is required');
  }
  
  if (!data.feedback || data.feedback.trim().length < 5) {
    errors.push('Feedback must be at least 5 characters');
  }
  
  if (data.feedback && data.feedback.length > 500) {
    errors.push('Feedback cannot exceed 500 characters');
  }
  
  // Business rule: Check for inappropriate content
  const inappropriateWords = ['spam', 'fake', 'scam'];
  if (data.feedback && inappropriateWords.some(word => 
    data.feedback.toLowerCase().includes(word))) {
    errors.push('Feedback contains inappropriate content');
  }
  
  // Business rule: Rating validation
  if (data.rating && (data.rating < 1 || data.rating > 5)) {
    errors.push('Rating must be between 1 and 5');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateCustomerRules = (data) => {
  const errors = [];
  
  // Required fields validation
  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Valid email is required');
  }
  
  if (!data.firstName || data.firstName.trim().length < 2) {
    errors.push('First name must be at least 2 characters');
  }
  
  if (!data.lastName || data.lastName.trim().length < 2) {
    errors.push('Last name must be at least 2 characters');
  }
  
  // Business rule: Age validation
  if (data.dateOfBirth) {
    const age = calculateAge(data.dateOfBirth);
    if (age < 18) {
      errors.push('Customer must be at least 18 years old');
    }
  }
  
  // Business rule: Phone number validation
  if (data.phone && !isValidPhoneNumber(data.phone)) {
    errors.push('Invalid phone number format');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPhoneNumber = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

const calculateAge = (dateOfBirth) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

module.exports = {
  validateBusinessRules,
  validateConsultationRules,
  validateFeedbackRules,
  validateCustomerRules
};