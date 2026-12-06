import { EventStore } from "./event-store";
import { Projection } from "./projections/projection";
import { Reactor } from "./reactors/reactor";

// Passes each new event to the projections and the reactors.
export class EventProcessor {
  constructor(
    store: EventStore,
    private projections: Projection[],
    private reactors: Reactor[],
  ) {
    store.subscribe((recorded) => {
      this.projections.forEach((projection) => projection.handle(recorded));
      this.reactors.forEach((reactor) => reactor.react(recorded));
    });
  }
}
