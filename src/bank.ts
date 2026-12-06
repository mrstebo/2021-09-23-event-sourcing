import { Account } from "./aggregates/account";
import { Customer } from "./aggregates/customer";
import { EventStore } from "./event-store";

// The command side: load an aggregate, ask it to decide, store what it decided.
export class Bank {
  constructor(private store: EventStore) {}

  createCustomer(id: string, name: string) {
    const customer = Customer.load(this.store, id);
    this.store.append(Customer.stream(id), customer.create(name), customer.version);
  }

  deleteCustomer(id: string) {
    const customer = Customer.load(this.store, id);
    this.store.append(Customer.stream(id), customer.delete(), customer.version);
  }

  openAccount(id: string, customerId: string, name: string) {
    Customer.load(this.store, customerId).ensureExists();
    const account = Account.load(this.store, id);
    this.store.append(Account.stream(id), account.open(customerId, name), account.version);
  }

  closeAccount(id: string) {
    const account = Account.load(this.store, id);
    this.store.append(Account.stream(id), account.close(), account.version);
  }

  deposit(id: string, amount: number) {
    const account = Account.load(this.store, id);
    this.store.append(Account.stream(id), account.deposit(amount), account.version);
  }

  withdraw(id: string, amount: number) {
    const account = Account.load(this.store, id);
    this.store.append(Account.stream(id), account.withdraw(amount), account.version);
  }

  // Two streams, two appends. If the second one failed we'd need to put
  // things right, which is where sagas come in. That's for another talk.
  move(fromId: string, toId: string, amount: number) {
    const from = Account.load(this.store, fromId);
    const to = Account.load(this.store, toId);
    this.store.append(Account.stream(fromId), from.moveOut(to, amount), from.version);
    this.store.append(Account.stream(toId), to.moveIn(from, amount), to.version);
  }
}
