import { Bank } from "./bank";
import { EventStore } from "./event-store";
import { describe } from "./events";

const store = new EventStore();
const bank = new Bank(store);

bank.createCustomer("steven", "Steven");
bank.openAccount("current", "steven", "Current account");
bank.openAccount("savings", "steven", "Savings account");

bank.deposit("current", 1000);
bank.withdraw("current", 250);
bank.move("current", "savings", 500);

try {
  bank.withdraw("current", 400);
} catch (error) {
  console.log(`Refused: ${(error as Error).message}\n`);
}

for (const { position, stream, version, event } of store.readAll()) {
  console.log(`${position}. ${stream}@${version}: ${describe(event)}`);
}
