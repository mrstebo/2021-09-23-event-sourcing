import { AccountService } from "./crud/account-service";
import { AuditService } from "./crud/audit-service";
import { Database } from "./crud/database";
import { OwnerService } from "./crud/owner-service";

const db = new Database();
const audit = new AuditService();
const owners = new OwnerService(db);
const accounts = new AccountService(db, audit);

owners.create("steven", "Steven");
accounts.create("current", "steven", "Current account");
accounts.create("savings", "steven", "Savings account");

accounts.deposit("current", 1000);
accounts.withdraw("current", 250);
accounts.move("current", "savings", 500);

console.table([...db.accounts.values()]);
console.table(audit.entries.map(({ at, ...entry }) => entry));
