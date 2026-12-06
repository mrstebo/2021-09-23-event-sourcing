import { Bank } from "../src/bank";
import { EventStore } from "../src/event-store";
import { EventProcessor } from "../src/processor";
import { LargeWithdrawalAlert } from "../src/reactors/large-withdrawal-alert";

describe("reactors", () => {
  it("send one alert for each large withdrawal", () => {
    const store = new EventStore();
    const bank = new Bank(store);
    const alerts: string[] = [];
    new EventProcessor(store, [], [new LargeWithdrawalAlert((message) => alerts.push(message))]);

    bank.createCustomer("steven", "Steven");
    bank.openAccount("current", "steven", "Current account");
    bank.deposit("current", 1000);
    bank.withdraw("current", 20);
    bank.withdraw("current", 250);

    expect(alerts).toEqual(["Was that you? £250 just left current"]);
  });
});
