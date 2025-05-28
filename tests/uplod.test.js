const request = require("supertest");
const app = require("../app");
const path = require("path");
const { authToken } = require("./test-setup.test");
describe("File Upload API", () => {
  let taskId;

  beforeAll(async () => {
    // Create a test task
    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        title: "Upload Test Task",
      });

    taskId = res.body._id;
  });

  it("should upload a file to a task", async () => {
    const res = await request(app)
      .post(`/api/tasks/${taskId}/attachments`)
      .set("Authorization", `Bearer ${authToken}`)
      .attach("file", path.join(__dirname, "test-file.png"));

    expect(res.statusCode).toEqual(201);
    expect(res.body.attachments.length).toBe(1);
  });

  it("should reject invalid file types", async () => {
    const res = await request(app)
      .post(`/api/tasks/${taskId}/attachments`)
      .set("Authorization", `Bearer ${authToken}`)
      .attach("file", path.join(__dirname, "test-file.txt"));

    expect(res.statusCode).toEqual(400);
  });

  it("should delete an attachment", async () => {
    // First upload a file
    const uploadRes = await request(app)
      .post(`/api/tasks/${taskId}/attachments`)
      .set("Authorization", `Bearer ${authToken}`)
      .attach("file", path.join(__dirname, "test-file.png"));

    const attachmentId = uploadRes.body.attachments[0]._id;

    // Then delete it
    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}/attachments/${attachmentId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(deleteRes.statusCode).toEqual(200);
  });
});
