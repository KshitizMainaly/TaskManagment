const mongoose = require('mongoose');
const logger = require('./logger');

/**
 * Validates if a string is a valid MongoDB ObjectId
 */
exports.isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id) && 
         (new mongoose.Types.ObjectId(id)).toString() === id;
};

/**
 * Handles controller errors consistently
 */
exports.handleControllerError = (res, err, context = 'operation') => {
  logger.error(`Error during ${context}:`, err);
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    return res.status(400).json({ 
      error: 'Validation failed',
      details: Object.values(err.errors).map(e => e.message) 
    });
  }
  
  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json({ 
      error: `${field} already exists`,
      field
    });
  }
  
  // Custom error with status code
  if (err.statusCode) {
    return res.status(err.statusCode).json({ 
      error: err.message 
    });
  }
  
  // Generic error
  res.status(500).json({ 
    error: `Failed to complete ${context}`,
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

/**
 * Paginates MongoDB query results
 */
exports.paginateResults = async (model, query, options = {}) => {
  const page = parseInt(options.page) || 1;
  const limit = parseInt(options.limit) || 10;
  const skip = (page - 1) * limit;

  const [results, total] = await Promise.all([
    model.find(query)
      .skip(skip)
      .limit(limit)
      .sort(options.sort)
      .select(options.select)
      .populate(options.populate),
    model.countDocuments(query)
  ]);

  return {
    results,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1
    }
  };
};

/**
 * Sanitizes user input against XSS
 */
exports.sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

/**
 * Generates a random string of specified length
 */
exports.generateRandomString = (length = 10) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};