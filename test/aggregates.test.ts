import { Account } from "../src/aggregates/account";
import { Bank } from "../src/bank";
import { InsufficientFundsError, NotAllowedError, NotFoundError } from "../src/errors";
import { EventStore } from "../src/event-store";

describe("aggregates", () => {
  let store: EventStore;
  let bank: Bank;

  beforeEach(() => {
    store = new EventStore();
    bank = new Bank(store);
    bank.createCustomer("steven", "Steven");
    bank.createCustomer("sam", "Sam");
    bank.openAccount("current", "steven", "Current account");
    bank.openAccount("savings", "steven", "Savings account");
    bank.openAccount("holiday", "sam", "Holiday fund");
  });

  it("rebuilds an account's balance from its events", () => {
    bank.deposit("current", 100);
    bank.withdraw("current", 30);
    bank.move("current", "savings", 20);

    expect(Account.load(store, "current").balance).toBe(50);
    expect(Account.load(store, "savings").balance).toBe(20);
  });

  it("won't withdraw more than is available, and stores nothing", () => {
    bank.deposit("current", 10);
    const before = store.readAll().length;

    expect(() => bank.withdraw("current", 50)).toThrow(InsufficientFundsError);
    expect(store.readAll()).toHaveLength(before);
  });

  it("won't move more than is available", () => {
    expect(() => bank.move("current", "savings", 1)).toThrow(InsufficientFundsError);
  });

  it("won't move money into someone else's account", () => {
    bank.deposit("current", 100);
    expect(() => bank.move("current", "holiday", 10)).toThrow(NotAllowedError);
  });

  it("won't open an account for a deleted customer", () => {
    bank.deleteCustomer("sam");
    expect(() => bank.openAccount("rainy-day", "sam", "Rainy day")).toThrow(NotFoundError);
  });

  it("won't take money out of a closed account", () => {
    bank.deposit("holiday", 100);
    bank.closeAccount("holiday");
    expect(() => bank.withdraw("holiday", 10)).toThrow(NotFoundError);
  });
});
