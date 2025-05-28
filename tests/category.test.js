const request = require("supertest");
const app = require("../app");
const Category = require("../models/Category");
const { authToken } = require("./test-setup.test");

describe("Category API", () => {
  let categoryId;

  it("should create a new category", async () => {
    const res = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Test Category",
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.name).toEqual("Test Category");
    categoryId = res.body._id;
  });

  it("should get all categories", async () => {
    const res = await request(app)
      .get("/api/categories")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBeTruthy();
  });

  it("should prevent duplicate categories", async () => {
    const res = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Test Category",
      });

    expect(res.statusCode).toEqual(400);
  });

  it("should delete a category", async () => {
    const res = await request(app)
      .delete(`/api/categories/${categoryId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toEqual(200);

    // Verify category is deleted
    const deletedCategory = await Category.findById(categoryId);
    expect(deletedCategory).toBeNull();
  });
});
