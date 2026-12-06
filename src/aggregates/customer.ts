import { NotAllowedError, NotFoundError } from "../errors";
import { EventStore } from "../event-store";
import { BankEvent } from "../events";

export class Customer {
  version = 0;
  private created = false;
  private deleted = false;

  constructor(readonly id: string) {}

  static stream(id: string) {
    return `customer-${id}`;
  }

  static load(store: EventStore, id: string): Customer {
    const customer = new Customer(id);
    for (const recorded of store.readStream(Customer.stream(id))) {
      customer.apply(recorded.event);
      customer.version = recorded.version;
    }
    return customer;
  }

  private apply(event: BankEvent) {
    switch (event.type) {
      case "CustomerCreated":
        this.created = true;
        break;
      case "CustomerDeleted":
        this.deleted = true;
        break;
    }
  }

  create(name: string): BankEvent[] {
    if (this.created) throw new NotAllowedError(`Customer ${this.id} already exists`);
    return [{ type: "CustomerCreated", customerId: this.id, name }];
  }

  delete(): BankEvent[] {
    this.ensureExists();
    return [{ type: "CustomerDeleted", customerId: this.id }];
  }

  ensureExists() {
    if (!this.created || this.deleted) throw new NotFoundError("Customer", this.id);
  }
}
