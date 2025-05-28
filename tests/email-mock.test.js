jest.mock("../services/email.service", () => ({
  sendStatusChangeEmail: jest.fn().mockResolvedValue(true),
  sendDueDateReminder: jest.fn().mockResolvedValue(true),
}));

const emailService = require("../services/email.service");

describe("Email Notifications", () => {
  it("should send status change email", async () => {
    // Test task status change
    expect(emailService.sendStatusChangeEmail).toHaveBeenCalled();
  });

  it("should send due date reminder", async () => {
    // Test task with due date
    expect(emailService.sendDueDateReminder).toHaveBeenCalled();
  });
});
