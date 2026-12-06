import { Bank } from "./bank";
import { EventStore } from "./event-store";
import { describe } from "./events";
import { EventProcessor } from "./processor";
import { BalancesProjection } from "./projections/balances";
import { StatementProjection } from "./projections/statement";
import { LargeWithdrawalAlert } from "./reactors/large-withdrawal-alert";

// A clock that moves on an hour each time it's asked, so the output is the same every run.
let now = Date.parse("2021-09-23T09:00:00Z");
const clock = () => new Date((now += 60 * 60 * 1000));

const store = new EventStore(clock);
const bank = new Bank(store);
const balances = new BalancesProjection();
const statement = new StatementProjection();
const alert = new LargeWithdrawalAlert((message) => console.log(`📱 ${message}`));
const processor = new EventProcessor(store, [balances, statement], [alert]);

bank.createCustomer("steven", "Steven");
bank.openAccount("current", "steven", "Current account");
bank.openAccount("savings", "steven", "Savings account");

bank.deposit("current", 1000);
bank.withdraw("current", 250);
bank.move("current", "savings", 500);

try {
  bank.withdraw("current", 400);
} catch (error) {
  console.log(`🚫 ${(error as Error).message}`);
}

console.log("\nEvents");
for (const { position, stream, version, event } of store.readAll()) {
  console.log(`${position}. ${stream}@${version}: ${describe(event)}`);
}

console.log("\nBalances");
console.table(balances.forCustomer("steven"));
console.log("Statement for current");
console.table(statement.for("current"));

console.log("Deleting the database...");
balances.reset();
statement.reset();
console.log(`Accounts left: ${balances.forCustomer("steven").length}`);

console.log("\nReplaying the events...");
processor.replay();
console.table(balances.forCustomer("steven"));
