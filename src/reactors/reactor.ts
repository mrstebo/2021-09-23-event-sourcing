import { RecordedEvent } from "../event-store";

// Does something in the outside world when an event happens: send an email,
// call another API, push a notification. It runs once, when the event is
// first stored, and never when events are replayed.
export interface Reactor {
  react(recorded: RecordedEvent): void;
}
