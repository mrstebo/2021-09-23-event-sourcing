import { RecordedEvent } from "../event-store";
import { Projection } from "./projection";

export type BalanceRow = {
  accountId: string;
  customerId: string;
  name: string;
  balance: number;
};

// The table we'd have had in the traditional app, kept up to date by events.
export class BalancesProjection implements Projection {
  rows = new Map<string, BalanceRow>();

  handle({ event }: RecordedEvent) {
    switch (event.type) {
      case "AccountOpened":
        this.rows.set(event.accountId, {
          accountId: event.accountId,
          customerId: event.customerId,
          name: event.name,
          balance: 0,
        });
        break;
      case "MoneyDeposited":
      case "MoneyMovedIn":
        this.rows.get(event.accountId)!.balance += event.amount;
        break;
      case "MoneyWithdrawn":
      case "MoneyMovedOut":
        this.rows.get(event.accountId)!.balance -= event.amount;
        break;
      case "AccountClosed":
        this.rows.delete(event.accountId);
        break;
    }
  }

  forCustomer(customerId: string) {
    return [...this.rows.values()].filter((row) => row.customerId === customerId);
  }

  reset() {
    this.rows.clear();
  }
}
