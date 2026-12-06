import { AccountService } from "../src/crud/account-service";
import { AuditService } from "../src/crud/audit-service";
import { Database } from "../src/crud/database";
import { OwnerService } from "../src/crud/owner-service";

describe("bolting on an audit service", () => {
  let db: Database;

  beforeEach(() => {
    db = new Database();
    new OwnerService(db).create("steven", "Steven");
  });

  it("records deposits, withdrawals and moves", () => {
    const audit = new AuditService();
    const accounts = new AccountService(db, audit);
    accounts.create("current", "steven", "Current account");
    accounts.create("savings", "steven", "Savings account");

    accounts.deposit("current", 100);
    accounts.move("current", "savings", 40);

    expect(audit.for("current").map((e) => e.action)).toEqual(["deposit", "move out"]);
    expect(audit.for("savings").map((e) => e.action)).toEqual(["move in"]);
  });

  it("can't explain anything that happened before it existed", () => {
    // Last month's release, before anyone asked for an audit trail
    const before = new AccountService(db);
    before.create("current", "steven", "Current account");
    before.deposit("current", 100);
    before.withdraw("current", 20);

    // This month's release
    const audit = new AuditService();
    const accounts = new AccountService(db, audit);
    accounts.withdraw("current", 30);

    const explained = audit
      .for("current")
      .reduce((total, e) => total + (e.action === "deposit" ? e.amount : -e.amount), 0);

    expect(accounts.find("current").balance).toBe(50);
    expect(explained).toBe(-30);
  });
});
