import { Bank } from "./bank";
import { EventStore } from "./event-store";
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
new EventProcessor(store, [balances, statement], [alert]);

bank.createCustomer("steven", "Steven");
bank.openAccount("current", "steven", "Current account");
bank.openAccount("savings", "steven", "Savings account");

bank.deposit("current", 1000);
bank.withdraw("current", 250);
bank.move("current", "savings", 500);

console.log("\nBalances");
console.table(balances.forCustomer("steven"));
console.log("Statement for current");
console.table(statement.for("current"));
