import { RecordedEvent } from "../event-store";
import { Reactor } from "./reactor";

export class LargeWithdrawalAlert implements Reactor {
  constructor(
    private notify: (message: string) => void,
    private threshold = 200,
  ) {}

  react({ event }: RecordedEvent) {
    if (event.type === "MoneyWithdrawn" && event.amount >= this.threshold) {
      this.notify(`Was that you? £${event.amount} just left ${event.accountId}`);
    }
  }
}
