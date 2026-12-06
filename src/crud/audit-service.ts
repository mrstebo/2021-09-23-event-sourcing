export type AuditEntry = {
  accountId: string;
  action: "deposit" | "withdraw" | "move in" | "move out";
  amount: number;
  at: Date;
};

// The new requirement: track when money was deposited, withdrawn and moved.
export class AuditService {
  entries: AuditEntry[] = [];

  constructor(private clock: () => Date = () => new Date()) {}

  record(accountId: string, action: AuditEntry["action"], amount: number) {
    this.entries.push({ accountId, action, amount, at: this.clock() });
  }

  for(accountId: string) {
    return this.entries.filter((entry) => entry.accountId === accountId);
  }
}
