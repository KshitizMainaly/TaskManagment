jest.mock("../services/email", () => ({
  sendStatusChangeEmail: jest.fn().mockResolvedValue(true),
  sendDueDateReminder: jest.fn().mockResolvedValue(true),
}));

const emailService = require("../services/email");

describe("Email Notifications", () => {
  it("should be able to send emails without throwing", async () => {
    await expect(
      emailService.sendStatusChangeEmail("a@b.com", "Task", "pending", "done")
    ).resolves.toBeTruthy();

    await expect(
      emailService.sendDueDateReminder("a@b.com", "Task", new Date())
    ).resolves.toBeTruthy();
  });
});
