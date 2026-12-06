import { RecordedEvent } from "../event-store";
import { describe } from "../events";
import { Projection } from "./projection";

export type StatementLine = {
  date: string;
  description: string;
  amount: number;
  balance: number;
};

// The audit requirement, for free: every movement of money, with when it
// happened, including everything from before anyone asked for it.
export class StatementProjection implements Projection {
  private lines = new Map<string, StatementLine[]>();

  handle({ event, occurredAt }: RecordedEvent) {
    switch (event.type) {
      case "MoneyDeposited":
      case "MoneyMovedIn":
        this.add(event.accountId, occurredAt, describe(event), event.amount);
        break;
      case "MoneyWithdrawn":
      case "MoneyMovedOut":
        this.add(event.accountId, occurredAt, describe(event), -event.amount);
        break;
    }
  }

  for(accountId: string): StatementLine[] {
    return this.lines.get(accountId) ?? [];
  }

  reset() {
    this.lines.clear();
  }

  private add(accountId: string, at: Date, description: string, amount: number) {
    const lines = this.lines.get(accountId) ?? [];
    const balance = (lines.at(-1)?.balance ?? 0) + amount;
    lines.push({ date: at.toISOString().slice(0, 16).replace("T", " "), description, amount, balance });
    this.lines.set(accountId, lines);
  }
}
