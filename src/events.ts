// Something that happened, named in the past tense. Events are facts:
// once they're stored, they never change.
export type BankEvent =
  | { type: "CustomerCreated"; customerId: string; name: string }
  | { type: "CustomerDeleted"; customerId: string }
  | { type: "AccountOpened"; accountId: string; customerId: string; name: string }
  | { type: "AccountClosed"; accountId: string }
  | { type: "MoneyDeposited"; accountId: string; amount: number }
  | { type: "MoneyWithdrawn"; accountId: string; amount: number }
  | { type: "MoneyMovedOut"; accountId: string; toAccountId: string; amount: number }
  | { type: "MoneyMovedIn"; accountId: string; fromAccountId: string; amount: number };

export function describe(event: BankEvent): string {
  switch (event.type) {
    case "CustomerCreated":
      return `Customer ${event.name} created`;
    case "CustomerDeleted":
      return `Customer ${event.customerId} deleted`;
    case "AccountOpened":
      return `${event.name} opened for ${event.customerId}`;
    case "AccountClosed":
      return `Account ${event.accountId} closed`;
    case "MoneyDeposited":
      return `£${event.amount} deposited into ${event.accountId}`;
    case "MoneyWithdrawn":
      return `£${event.amount} withdrawn from ${event.accountId}`;
    case "MoneyMovedOut":
      return `£${event.amount} moved from ${event.accountId} to ${event.toAccountId}`;
    case "MoneyMovedIn":
      return `£${event.amount} moved into ${event.accountId} from ${event.fromAccountId}`;
  }
}
