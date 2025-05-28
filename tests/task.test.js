const request = require("supertest");
const app = require("../app");
const Task = require("../models/Task");
const { authToken } = require("./test-setup.test");

describe("Task API", () => {
  let taskId;

  it("should create a new task", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        title: "Test Task",
        description: "Test Description",
        status: "pending",
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.title).toEqual("Test Task");
    taskId = res.body._id;
  });

  it("should get all tasks", async () => {
    const res = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBeTruthy();
  });

  it("should get a single task", async () => {
    const res = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body._id).toEqual(taskId);
  });

  it("should update a task", async () => {
    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        status: "in_progress",
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual("in_progress");
  });

  it("should delete a task", async () => {
    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);

    // Verify task is deleted
    const deletedTask = await Task.findById(taskId);
    expect(deletedTask).toBeNull();
  });
});
