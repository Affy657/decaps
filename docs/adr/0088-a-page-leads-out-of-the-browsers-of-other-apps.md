# 0088 A page leads out of the browsers of other apps

- Status: Accepted
- Date: 2026-12-31

## Context

A friend who touches an invitation in Instagram or Messenger does not reach their browser: the app opens the page in its own one. There, Google refuses to sign anyone in, Décaps' cannot be installed, and the session stays locked in that browser.

Adrien asked for something that pushes people towards their real browser.

## Decision

- **A page of its own shows first**, on the home and on the link of a profile, with one button that opens the same address in the browser of the phone. Adrien chose this version among three. The public page of a beer stays readable where it is: its button leads to the home, which shows the page.
- **The user agent says which app it is.** Each one has its way out:

  | Where | Address behind the button |
  |---|---|
  | Android | `intent://<address>#Intent;scheme=https;end` |
  | iPhone, Instagram and Threads | `instagram://extbrowser/?url=<address>`, `barcelona://extbrowser/?url=<address>` |
  | iPhone, the others | `x-safari-https://<address>` |

- **None of them is documented by the apps**, and some do nothing in Snapchat or TikTok. When the page is still in front two seconds later, a sheet shows how to leave by hand. "Copy the link" is there from the start.
- **The invitation stays in the address**, so that it follows the visitor.
- "Stay here" leads to the usual page, and the phone remembers it.

## Alternatives ruled out

- **The way out as the main button of the invitation**, or **a strip at the top**: easier to miss, and a member who signs up there cannot install the app.
- **Leaving without a touch**: Instagram and the iPhone only obey a touch, and a page that leaves alone looks broken.

## Consequences

- An app that changes its user agent or its way out makes the page disappear or the sheet appear. Nothing breaks: the usual page stays reachable.
- Never tried automatically in the real apps. The addresses come from what other sites observed in 2025 and 2026.
