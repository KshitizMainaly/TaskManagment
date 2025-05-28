const request = require("supertest");
const app = require("../app");
const User = require("../models/User");
const { authToken } = require("./test-setup.test");
describe("Authentication API", () => {
  it("should register a new user", async () => {
    const res = await request(app).post("/api/auth/register").send({
      username: "newuser",
      email: "new@example.com",
      password: "password123",
    });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toEqual("new@example.com");
  });

  it("should reject duplicate registration", async () => {
    await request(app).post("/api/auth/register").send({
      username: "duplicate",
      email: "duplicate@example.com",
      password: "password123",
    });

    const res = await request(app).post("/api/auth/register").send({
      username: "duplicate",
      email: "duplicate@example.com",
      password: "password123",
    });

    expect(res.statusCode).toEqual(400);
  });

  it("should login with valid credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "password123",
    });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("token");
  });

  it("should reject invalid credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "wrongpassword",
    });

    expect(res.statusCode).toEqual(401);
  });

  it("should get current user profile", async () => {
    const { authToken } = require("./test-setup.test");

    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.email).toEqual("test@example.com");
  });
});
