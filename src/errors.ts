export class InsufficientFundsError extends Error {
  constructor(accountId: string, balance: number, amount: number) {
    super(`Account ${accountId} has £${balance}, so £${amount} is too much`);
  }
}

export class NotFoundError extends Error {
  constructor(what: string, id: string) {
    super(`${what} ${id} does not exist`);
  }
}

export class NotAllowedError extends Error {}
