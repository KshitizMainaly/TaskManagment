const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { handleControllerError } = require('../utils/helpers');
const logger = require('../utils/logger');

exports.registerUser = async (userData) => {
  try {
    // Check if user exists
    const existingUser = await User.findOne({ 
      $or: [{ email: userData.email }, { username: userData.username }] 
    });
    
    if (existingUser) {
      throw new Error('Email or username already exists');
    }

    // Create new user
    const user = new User(userData);
    await user.save();

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN
    });

    // Omit password in response
    const userResponse = user.toObject();
    delete userResponse.password;

    return { user: userResponse, token };
  } catch (err) {
    logger.error('Registration failed:', err);
    throw err;
  }
};

exports.loginUser = async (email, password) => {
  try {
    // Find user by email
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN
    });

    // Omit password in response
    const userResponse = user.toObject();
    delete userResponse.password;

    return { user: userResponse, token };
  } catch (err) {
    logger.error('Login failed:', err);
    throw err;
  }
};

exports.getUserProfile = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  } catch (err) {
    logger.error('Failed to fetch user profile:', err);
    throw err;
  }
};