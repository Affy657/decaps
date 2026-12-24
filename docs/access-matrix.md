# Access matrix

Who can do what, route by route. `AccessMatrixTests` reads the tables below and replays every cell against the real API, within [the limits below](#what-the-test-does-not-do-yet): a wrong cell, a route without a row and a row without a route each make the CI fail. The reasons are in [decision 0019](adr/0019-access-matrix.md).

## The people

| Person | Who |
|---|---|
| Visitor | Someone without a session |
| Member | A signed-in member, whom the data does not belong to |
| Author | The member whom the data belongs to |
| Admin | A member of the admin list |

## The answers

| Cell | Meaning |
|---|---|
| `yes` | The request goes through. A redirection is not a `yes` |
| `401` | A session is needed |
| `403` | The session is known, but this person does not have the right |
| `404` | The answer does not tell whether the page or the data exists. This is what a non-admin gets on an admin route |

## Adding a route

1. Add its row **before** writing the route, with the intended rule and not the answer observed.
2. Write the route as in the code, without the `/api` prefix. `ANY` stands for a route that accepts every method, and each of them is replayed.
3. If its address has a new parameter, give it a value that exists in `ParameterValues`, in `AccessMatrixTests`.

A cell changes when the rule changes, never to make the test pass.

## What the test does not do yet

- Sign in. Until sessions exist, every person is replayed without one, so a row whose cells differ fails. The first route that needs an account teaches the test to open a session for the member, the author and the admin, on every row.
- Compare the database before and after a refusal. The first route that writes adds it: a refusal must change nothing.

## Public

| Route | Visitor | Member | Author | Admin |
|---|---|---|---|---|
| `ANY /health` | yes | yes | yes | yes |
| `ANY /health/ready` | yes | yes | yes | yes |
| `GET /openapi/{documentName}.json` | yes | yes | yes | yes |
| `GET /codes/{gtin}` | yes | yes | yes | yes |
