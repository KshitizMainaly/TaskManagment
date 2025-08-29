const dotenv = require("dotenv");
dotenv.config({ path: ".env.test" });

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "testingsecret";
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
