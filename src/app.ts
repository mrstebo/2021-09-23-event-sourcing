import { AccountService } from "./crud/account-service";
import { Database } from "./crud/database";
import { OwnerService } from "./crud/owner-service";

const db = new Database();
const owners = new OwnerService(db);
const accounts = new AccountService(db);

owners.create("steven", "Steven");
accounts.create("current", "steven", "Current account");
accounts.create("savings", "steven", "Savings account");

accounts.deposit("current", 1000);
accounts.withdraw("current", 250);
accounts.move("current", "savings", 500);

console.table([...db.accounts.values()]);
