const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../app");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

let mongoServer;
let authToken;
let testUserId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  // Proper mongoose connection with error handling
  await mongoose
    .connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    .catch((err) => console.error("MongoDB connection error:", err));

  // Create test user
  const user = new User({
    username: "testuser",
    email: "test@example.com",
    password: "password123",
  });
  const savedUser = await user.save();
  testUserId = savedUser._id;

  // Manually generate token to ensure it's valid
  authToken = jwt.sign({ id: testUserId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

module.exports = { authToken, testUserId };
