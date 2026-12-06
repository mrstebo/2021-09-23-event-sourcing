import { EventStore } from "./event-store";
import { Projection } from "./projections/projection";
import { Reactor } from "./reactors/reactor";

// Passes each new event to the projections and the reactors.
export class EventProcessor {
  constructor(
    private store: EventStore,
    private projections: Projection[],
    private reactors: Reactor[],
  ) {
    store.subscribe((recorded) => {
      this.projections.forEach((projection) => projection.handle(recorded));
      this.reactors.forEach((reactor) => reactor.react(recorded));
    });
  }

  // Throw the read models away and rebuild them from every event ever stored.
  // The reactors are left out: nobody wants last year's alerts again.
  replay() {
    this.projections.forEach((projection) => projection.reset());
    for (const recorded of this.store.readAll()) {
      this.projections.forEach((projection) => projection.handle(recorded));
    }
  }
}
