const request = require("supertest");
const app = require("../app");
const Task = require("../models/Task");
const { authToken } = require("./test-setup.test");
const mongoose = require('mongoose')



describe("Analytics API", () => {
  beforeAll(async () => {
    // Create test tasks for analytics
    await Task.create([
      {
        title: "Task 1",
        status: "done",
        user: new mongoose.Types.ObjectId(), // Mock user ID
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        title: "Task 2",
        status: "pending",
        user: new mongoose.Types.ObjectId(), // Mock user ID
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  });

  it("should get completion analytics", async () => {
    const res = await request(app)
      .get("/api/analytics/completion?period=week")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("completionData");
  });

  it("should get status distribution", async () => {
    const res = await request(app)
      .get("/api/analytics/status")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBeTruthy();
  });

  it("should get category distribution", async () => {
    const res = await request(app)
      .get("/api/analytics/categories")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBeTruthy();
  });
});
