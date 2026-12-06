import { BankEvent, describe as describeEvent } from "../src/events";

describe("events", () => {
  it("are plain facts you can read back", () => {
    const events: BankEvent[] = [
      { type: "CustomerCreated", customerId: "steven", name: "Steven" },
      { type: "AccountOpened", accountId: "current", customerId: "steven", name: "Current account" },
      { type: "MoneyDeposited", accountId: "current", amount: 1000 },
      { type: "MoneyMovedOut", accountId: "current", toAccountId: "savings", amount: 500 },
    ];

    expect(events.map(describeEvent)).toEqual([
      "Customer Steven created",
      "Current account opened for steven",
      "£1000 deposited into current",
      "£500 moved from current to savings",
    ]);
  });
});
