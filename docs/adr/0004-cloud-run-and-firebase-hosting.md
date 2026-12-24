# 0004 Cloud Run and Firebase Hosting, on the same address

- Status: Accepted
- Date: 2026-11-05

## Context

A single person runs the app, and they already know this hosting from Movie Picker.

## Decision

The front end on Firebase Hosting, the API on Cloud Run in Belgium, the API served under `/api` at the same address as the front end. The infrastructure is written in Terraform. Pushing deploys nothing.

## Alternatives ruled out

- **A server rented by the month**: always awake, but paid, and to be maintained ourselves.
- **A permanent staging environment**: a version without traffic and a copy of the database are enough at this size.

## Consequences

- Firebase Hosting only forwards the cookie named `__session` to the API.
- Until there is a domain name, the app lives on the free Firebase address. **Changing the address forces everyone to reinstall the app**: the domain is therefore chosen before inviting friends.
