# First Look Into Event Sourcing

The code from my **First Look Into Event Sourcing** talk at [The SocialCode](https://www.meetup.com/thesyntaxsocial/events/280069080/) in Manchester (September 2021), built in TypeScript so you can follow along.

- 📝 Write-up: https://mrstebo.com/first-look-into-event-sourcing/
- 🖼️ Slides: https://docs.google.com/presentation/d/13NtSScOx9lmZvypsYEq9C63NlN9LBSM7yiTErNH3Reo/edit?usp=sharing

The examples are a small bank. Customers open accounts, deposit money, withdraw it and move it between their own accounts, and nobody can take out more than they have. Each step of the talk is a commit with a tag, so you can check out any stage and run it:

| Tag | What changes |
| --- | --- |
| [`01-crud`](../../tree/01-crud) | The traditional way: `OwnerService` and `AccountService` updating rows in a "database" |
| [`02-audit`](../../tree/02-audit) | A new requirement to track when money moved, so an `AuditService` gets bolted on |
| [`03-events`](../../tree/03-events) | Everything that can happen, written down as `BankEvent`s |
| [`04-event-store`](../../tree/04-event-store) | An append-only `EventStore` with streams, versions and subscribers |
| [`05-aggregates`](../../tree/05-aggregates) | `Account` and `Customer` aggregates rebuilt from their events, deciding what's allowed |
| [`06-projections`](../../tree/06-projections) | `BalancesProjection` and `StatementProjection`: read models built from the events |
| [`07-reactors`](../../tree/07-reactors) | `LargeWithdrawalAlert`, which reacts once to each big withdrawal |
| [`08-replay`](../../tree/08-replay) | Delete the read models, replay the events and get everything back, without the alerts firing again |

The event store lives in memory, so there's nothing to install. In a real system you'd use something durable, such as [KurrentDB](https://kurrentdb.kurrent.io/) (which used to be EventStoreDB), or a table in the database you already have.

## Running it

You need Node 20 and Yarn 1.

```sh
yarn install
yarn start   # runs the bank and prints the events, balances and replay
yarn test    # runs the Jest tests
```

Or with Docker:

```sh
docker run --rm -v "$PWD":/app -w /app node:20 sh -c "yarn install && yarn test && yarn start"
```
