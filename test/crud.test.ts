import { AccountService } from "../src/crud/account-service";
import { Database } from "../src/crud/database";
import { OwnerService } from "../src/crud/owner-service";
import { InsufficientFundsError, NotAllowedError } from "../src/errors";

describe("the traditional approach", () => {
  let db: Database;
  let owners: OwnerService;
  let accounts: AccountService;

  beforeEach(() => {
    db = new Database();
    owners = new OwnerService(db);
    accounts = new AccountService(db);
    owners.create("steven", "Steven");
    owners.create("sam", "Sam");
    accounts.create("current", "steven", "Current account");
    accounts.create("savings", "steven", "Savings account");
    accounts.create("holiday", "sam", "Holiday fund");
  });

  it("deposits and withdraws money", () => {
    accounts.deposit("current", 100);
    accounts.withdraw("current", 30);
    expect(accounts.find("current").balance).toBe(70);
  });

  it("moves money between your own accounts", () => {
    accounts.deposit("current", 100);
    accounts.move("current", "savings", 40);
    expect(accounts.find("current").balance).toBe(60);
    expect(accounts.find("savings").balance).toBe(40);
  });

  it("won't withdraw more than is available", () => {
    accounts.deposit("current", 10);
    expect(() => accounts.withdraw("current", 50)).toThrow(InsufficientFundsError);
    expect(accounts.find("current").balance).toBe(10);
  });

  it("won't move more than is available", () => {
    expect(() => accounts.move("current", "savings", 1)).toThrow(InsufficientFundsError);
  });

  it("won't move money into someone else's account", () => {
    accounts.deposit("current", 100);
    expect(() => accounts.move("current", "holiday", 10)).toThrow(NotAllowedError);
  });

  it("deletes accounts and owners", () => {
    accounts.delete("holiday");
    owners.delete("sam");
    expect(db.accounts.has("holiday")).toBe(false);
    expect(db.owners.has("sam")).toBe(false);
  });
});
