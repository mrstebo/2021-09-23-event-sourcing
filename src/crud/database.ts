export type Owner = { id: string; name: string };

export type AccountRow = {
  id: string;
  ownerId: string;
  name: string;
  balance: number;
};

// Stands in for the tables in a relational database.
export class Database {
  owners = new Map<string, Owner>();
  accounts = new Map<string, AccountRow>();
}
