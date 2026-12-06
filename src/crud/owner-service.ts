import { NotFoundError } from "../errors";
import { Database } from "./database";

export class OwnerService {
  constructor(private db: Database) {}

  create(id: string, name: string) {
    this.db.owners.set(id, { id, name });
  }

  delete(id: string) {
    if (!this.db.owners.delete(id)) throw new NotFoundError("Owner", id);
  }
}
