import { Bank } from "../src/bank";
import { EventStore } from "../src/event-store";
import { BalancesProjection } from "../src/projections/balances";
import { StatementProjection } from "../src/projections/statement";

describe("projections", () => {
  let store: EventStore;
  let bank: Bank;
  let balances: BalancesProjection;
  let statement: StatementProjection;

  beforeEach(() => {
    store = new EventStore(() => new Date("2021-09-23T18:00:00Z"));
    bank = new Bank(store);
    balances = new BalancesProjection();
    statement = new StatementProjection();
    store.subscribe((r) => balances.handle(r));
    store.subscribe((r) => statement.handle(r));

    bank.createCustomer("steven", "Steven");
    bank.openAccount("current", "steven", "Current account");
    bank.openAccount("savings", "steven", "Savings account");
    bank.deposit("current", 100);
    bank.withdraw("current", 30);
    bank.move("current", "savings", 20);
  });

  it("keeps a balance per account, ready to query", () => {
    expect(balances.forCustomer("steven").map((row) => [row.name, row.balance])).toEqual([
      ["Current account", 50],
      ["Savings account", 20],
    ]);
  });

  it("builds a statement with a running balance", () => {
    expect(statement.for("current")).toEqual([
      { date: "2021-09-23 18:00", description: "£100 deposited into current", amount: 100, balance: 100 },
      { date: "2021-09-23 18:00", description: "£30 withdrawn from current", amount: -30, balance: 70 },
      { date: "2021-09-23 18:00", description: "£20 moved from current to savings", amount: -20, balance: 50 },
    ]);
  });

  it("drops closed accounts from the balances", () => {
    bank.closeAccount("savings");
    expect(balances.forCustomer("steven").map((row) => row.accountId)).toEqual(["current"]);
  });
});
