# 0005 A generated OpenAPI contract, never written by hand

- Status: Accepted
- Date: 2026-11-06

## Context

The front end and the API are in two languages. Two descriptions of the same data end up contradicting each other.

## Decision

The API publishes `contracts/decaps-api.json` at build time, and the TypeScript types are generated from it. The verification fails if they have drifted.

## Alternatives ruled out

- **Types copied by hand**: wrong at the first forgotten change.
- **GraphQL**: one more layer, without a real need.

## Consequences

- An old version of the front end stays installed for a while: the API adds fields, it does not remove any abruptly.
