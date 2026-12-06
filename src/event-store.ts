import { BankEvent } from "./events";

export type RecordedEvent = {
  position: number; // where it sits in the whole store
  stream: string; // e.g. "account-current"
  version: number; // where it sits in its own stream
  occurredAt: Date;
  event: BankEvent;
};

export type Listener = (recorded: RecordedEvent) => void;

export class ConcurrencyError extends Error {}

// An append-only log. Nothing is ever updated or deleted.
// A real one (EventStoreDB, or a table in Postgres) would also be durable.
export class EventStore {
  private log: RecordedEvent[] = [];
  private listeners: Listener[] = [];

  constructor(private clock: () => Date = () => new Date()) {}

  append(stream: string, events: BankEvent[], expectedVersion: number): RecordedEvent[] {
    const version = this.readStream(stream).length;
    if (version !== expectedVersion) {
      throw new ConcurrencyError(
        `${stream} is at version ${version}, but you expected ${expectedVersion}`,
      );
    }

    const recorded = events.map((event, i) => ({
      position: this.log.length + i + 1,
      stream,
      version: version + i + 1,
      occurredAt: this.clock(),
      event,
    }));

    this.log.push(...recorded);
    recorded.forEach((r) => this.listeners.forEach((listener) => listener(r)));
    return recorded;
  }

  readStream(stream: string): RecordedEvent[] {
    return this.log.filter((r) => r.stream === stream);
  }

  readAll(): RecordedEvent[] {
    return [...this.log];
  }

  subscribe(listener: Listener) {
    this.listeners.push(listener);
  }
}
