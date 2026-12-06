import { InsufficientFundsError, NotAllowedError, NotFoundError } from "../errors";
import { EventStore } from "../event-store";
import { BankEvent } from "../events";

export class Account {
  version = 0;
  customerId = "";
  balance = 0;
  private opened = false;
  private closed = false;

  constructor(readonly id: string) {}

  static stream(id: string) {
    return `account-${id}`;
  }

  // Rebuild the account by replaying its own stream.
  static load(store: EventStore, id: string): Account {
    const account = new Account(id);
    for (const recorded of store.readStream(Account.stream(id))) {
      account.apply(recorded.event);
      account.version = recorded.version;
    }
    return account;
  }

  // Only the fields we need to make decisions. The account's name is in
  // the AccountOpened event, but nothing here depends on it, so we skip it.
  private apply(event: BankEvent) {
    switch (event.type) {
      case "AccountOpened":
        this.opened = true;
        this.customerId = event.customerId;
        break;
      case "MoneyDeposited":
      case "MoneyMovedIn":
        this.balance += event.amount;
        break;
      case "MoneyWithdrawn":
      case "MoneyMovedOut":
        this.balance -= event.amount;
        break;
      case "AccountClosed":
        this.closed = true;
        break;
    }
  }

  // Each command checks the rules and returns the events to store.
  // Nothing changes until those events are appended.

  open(customerId: string, name: string): BankEvent[] {
    if (this.opened) throw new NotAllowedError(`Account ${this.id} already exists`);
    return [{ type: "AccountOpened", accountId: this.id, customerId, name }];
  }

  deposit(amount: number): BankEvent[] {
    this.ensureOpen();
    return [{ type: "MoneyDeposited", accountId: this.id, amount }];
  }

  withdraw(amount: number): BankEvent[] {
    this.ensureOpen();
    if (amount > this.balance) {
      throw new InsufficientFundsError(this.id, this.balance, amount);
    }
    return [{ type: "MoneyWithdrawn", accountId: this.id, amount }];
  }

  moveOut(to: Account, amount: number): BankEvent[] {
    this.ensureOpen();
    to.ensureOpen();
    if (to.customerId !== this.customerId) {
      throw new NotAllowedError("You can only move money between your own accounts");
    }
    if (amount > this.balance) {
      throw new InsufficientFundsError(this.id, this.balance, amount);
    }
    return [{ type: "MoneyMovedOut", accountId: this.id, toAccountId: to.id, amount }];
  }

  moveIn(from: Account, amount: number): BankEvent[] {
    this.ensureOpen();
    return [{ type: "MoneyMovedIn", accountId: this.id, fromAccountId: from.id, amount }];
  }

  close(): BankEvent[] {
    this.ensureOpen();
    return [{ type: "AccountClosed", accountId: this.id }];
  }

  private ensureOpen() {
    if (!this.opened || this.closed) throw new NotFoundError("Account", this.id);
  }
}
