const express = require('express');
const cors = require('cors');
const passport = require('passport');
const path = require('path');
const logger = require('./utils/logger');
const { handleUploadError } = require('./middlewares/upload');

// Initialize Express app
const app = express();

// Configure passport
require('./config/passport')(passport);

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// Static files (if needed)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API routes
app.use('/api', require('./routes'));

// File upload error handler - must come after routes that use upload middleware
app.use(handleUploadError);

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err.stack);
  res.status(500).json({ 
    error: 'Internal server error' 
  });
});

module.exports = app;