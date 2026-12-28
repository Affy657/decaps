# 0049 Claude fills the catalog from a chat

- Status: Accepted
- Date: 2026-12-28

## Context

Most beer and brewery pages have blanks: a strength, a style, a city, a story. Adrien wants Claude to do most of this work from a chat: read what is missing, look for it, and write it in the app. Until now, Claude had to drive the admin pages in his browser, one form at a time.

An access that writes in the catalog of production has to be hard to steal, narrow, and easy to undo.

## Decision

**The API speaks MCP, the protocol of the connectors of Claude, at `/api/mcp`. Adrien adds this address in the settings of Claude, then approves it in the admin.**

### What Claude can do

- **Read** what is missing, a beer, a brewery, and what it wrote before.
- **Fill a blank** of a beer or of a brewery, and **add a brewery**. A value that is already there is never replaced, whoever wrote it.
- **Take back what it wrote**, and nothing else.
- It has no tool to delete a beer, to give a strike, to merge, to touch a code or a photo. No tool answers with the name, the rating or the number of members of anything.

### Where each value comes from

- **Each value comes with the address of the page where Claude read it**, kept in `catalog_facts` with the value and the date.
- A source at Open Food Facts, or at one of the copies we met, is refused: the database would owe them its license. The list is in `FactSource`.
- **The admin page "Claude" lists the last hundred values with their source, and takes one back in two taps.** The blank comes back, and the same value is refused from then on. A value that someone corrected since stays.
- Taking back the name of a brewery that Claude added removes the brewery, unless a beer uses it or someone completed it.

### How it gets in

- **OAuth 2.1, as the connectors of Claude ask for it**: an authorization code with PKCE, and the addresses of discovery under `/.well-known`.
- **Only Claude can receive the code**: the API knows one return address, `https://claude.ai/api/mcp/auth_callback`, and refuses any other. There is no registration of clients.
- **The approval is an admin page, and a sensitive action**: it asks for a code of the authenticator app of less than 15 minutes, see [0048](0048-second-check-for-the-admin.md).
- **An access lasts 30 days, whatever happens**, and there is only one per admin: a new approval ends the previous one. The access token lasts an hour. A refresh token works once, and showing an old one again closes the access.
- **The token opens `/api/mcp` and nothing else, and no session opens `/api/mcp`**, not even the one of the admin.
- The database keeps the tokens as hashes only.
- The access closes from the admin page, when the key of the second check changes, with `forget-admin-keys`, with the account, and when the address leaves the list of admins.

## Alternatives ruled out

- **A fixed key pasted in the settings of Claude**: it would never expire, and whoever reads it once keeps the access.
- **Letting Claude replace a value**: a mistake would erase what a member or Adrien checked. Correcting stays a gesture of the admin.
- **A queue where Adrien approves each value**: every value would wait for him, which is the work he wants to get rid of. The source and the undo take its place.
- **A tool that runs any request of the API**: it would open everything the admin can do.

## Consequences

- **Whoever gets Adrien to approve a request from their own Claude gets in.** The return address is the same for everyone who uses Claude. The approval page says to go on only after starting the connection oneself, and the limits above bound the harm.
- Claude reads web pages, which can hold instructions written for it. It could then fill blanks with wrong values, never replace or delete a right one, nor reach the members.
- The page shows what an attacker would have written, but nobody is told. Adrien has a look after each session of work.
- `ModelContextProtocol.AspNetCore` stays below 2.5, which asks for libraries of .NET 11. Dependabot ignores it until we move.
- Firebase Hosting serves the two addresses under `/.well-known` from the API. The check of the site after a release reads them.
- An older version of the API, put back online, has no `/api/mcp`: Claude gets a 404. The values stay, and so does what was written about their sources.
