import { InsufficientFundsError, NotAllowedError, NotFoundError } from "../errors";
import { AccountRow, Database } from "./database";

export class AccountService {
  constructor(private db: Database) {}

  create(id: string, ownerId: string, name: string) {
    if (!this.db.owners.has(ownerId)) throw new NotFoundError("Owner", ownerId);
    this.db.accounts.set(id, { id, ownerId, name, balance: 0 });
  }

  deposit(id: string, amount: number) {
    const account = this.find(id);
    account.balance += amount;
  }

  withdraw(id: string, amount: number) {
    const account = this.find(id);
    if (amount > account.balance) {
      throw new InsufficientFundsError(id, account.balance, amount);
    }
    account.balance -= amount;
  }

  move(fromId: string, toId: string, amount: number) {
    const from = this.find(fromId);
    const to = this.find(toId);
    if (from.ownerId !== to.ownerId) {
      throw new NotAllowedError("You can only move money between your own accounts");
    }
    if (amount > from.balance) {
      throw new InsufficientFundsError(fromId, from.balance, amount);
    }
    from.balance -= amount;
    to.balance += amount;
  }

  delete(id: string) {
    if (!this.db.accounts.delete(id)) throw new NotFoundError("Account", id);
  }

  find(id: string): AccountRow {
    const account = this.db.accounts.get(id);
    if (!account) throw new NotFoundError("Account", id);
    return account;
  }
}
