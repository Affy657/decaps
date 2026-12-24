# 0013 A workstation that starts with one command, with Aspire

- Status: Accepted
- Date: 2026-12-24

## Context

Starting the project takes three steps: the database, the API, the front end. With several Claude sessions in parallel, the ports collide.

## Decision

An Aspire project describes the database, the API, the front end and a fake mailbox. `pnpm dev` starts everything, with a dashboard of logs and requests. **No secret is needed**: the sign-in codes arrive in the fake mailbox, and the photos in a local folder.

## Alternatives ruled out

- **Docker Compose for everything**: it would require development images and losing the debugger.
- **Staying with three commands**: simple, but every session has to know what to start and in which order.
- **Aspire all the way to deployment**: Terraform already takes care of it.

## Consequences

- Same choice as Movie Picker, so nothing new to learn.
- Aspire can start several copies with `--isolated`, each in its own folder. To be tried with our sessions.
- The tests keep their own disposable database.
