import { Bank } from "../src/bank";
import { EventStore } from "../src/event-store";
import { EventProcessor } from "../src/processor";
import { BalancesProjection } from "../src/projections/balances";
import { StatementProjection } from "../src/projections/statement";
import { LargeWithdrawalAlert } from "../src/reactors/large-withdrawal-alert";

describe("replaying events", () => {
  let store: EventStore;
  let bank: Bank;
  let balances: BalancesProjection;
  let alerts: string[];
  let processor: EventProcessor;

  beforeEach(() => {
    store = new EventStore(() => new Date("2021-09-23T18:00:00Z"));
    bank = new Bank(store);
    balances = new BalancesProjection();
    alerts = [];
    processor = new EventProcessor(store, [balances], [new LargeWithdrawalAlert((m) => alerts.push(m))]);

    bank.createCustomer("steven", "Steven");
    bank.openAccount("current", "steven", "Current account");
    bank.openAccount("savings", "steven", "Savings account");
    bank.deposit("current", 1000);
    bank.withdraw("current", 250);
    bank.move("current", "savings", 500);
  });

  it("puts the database back the way it was", () => {
    const before = balances.forCustomer("steven");

    balances.reset(); // DELETE FROM balances
    expect(balances.forCustomer("steven")).toEqual([]);

    processor.replay();
    expect(balances.forCustomer("steven")).toEqual(before);
  });

  it("doesn't send the alerts again", () => {
    processor.replay();
    expect(alerts).toHaveLength(1);
  });

  it("can build a projection nobody thought of until today", () => {
    const statement = new StatementProjection();
    new EventProcessor(store, [statement], []).replay();

    expect(statement.for("current").map((line) => line.amount)).toEqual([1000, -250, -500]);
  });
});
