import { RecordedEvent } from "../event-store";

// Turns events into data shaped for reading. It can always be thrown away
// and rebuilt from the events.
export interface Projection {
  handle(recorded: RecordedEvent): void;
  reset(): void;
}
