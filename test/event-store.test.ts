import { ConcurrencyError, EventStore, RecordedEvent } from "../src/event-store";

describe("the event store", () => {
  let store: EventStore;

  beforeEach(() => {
    store = new EventStore();
  });

  it("appends events to a stream and reads them back in order", () => {
    store.append("account-current", [{ type: "MoneyDeposited", accountId: "current", amount: 100 }], 0);
    store.append("account-current", [{ type: "MoneyWithdrawn", accountId: "current", amount: 30 }], 1);
    store.append("account-savings", [{ type: "MoneyDeposited", accountId: "savings", amount: 5 }], 0);

    expect(store.readStream("account-current").map((r) => [r.version, r.event.type])).toEqual([
      [1, "MoneyDeposited"],
      [2, "MoneyWithdrawn"],
    ]);
    expect(store.readAll().map((r) => r.position)).toEqual([1, 2, 3]);
  });

  it("refuses an append when someone else got there first", () => {
    store.append("account-current", [{ type: "MoneyDeposited", accountId: "current", amount: 100 }], 0);

    expect(() =>
      store.append("account-current", [{ type: "MoneyWithdrawn", accountId: "current", amount: 100 }], 0),
    ).toThrow(ConcurrencyError);
  });

  it("tells subscribers about new events", () => {
    const seen: RecordedEvent[] = [];
    store.subscribe((r) => seen.push(r));

    store.append("customer-steven", [{ type: "CustomerCreated", customerId: "steven", name: "Steven" }], 0);

    expect(seen.map((r) => r.event.type)).toEqual(["CustomerCreated"]);
  });
});
