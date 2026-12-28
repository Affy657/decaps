# 0030 Send a beer to a friend

- Status: Accepted
- Date: 2026-12-25

## Context

At a party, a member tastes a good beer and wants a friend to discover it. The public link of a beer leaves the app and says nothing about who sends it. Adrien asked for a way to send it from inside the app, because what happens between members is what makes them come back. The version chosen is the one with the return: the sender learns that the friend tried it.

A message between members can also be used to harass or to spam, and nothing in the app may push to drink.

## Decision

- **A member sends a beer of their collection**, to one or several members at once.
- **Only to the members who follow them.** Following is the consent, and unfollowing is the way out: the beers already sent by this member disappear from the activity and the beer pages.
- **Once per friend and per beer, and 20 a day at most**, counted by friend over the last 24 hours. A friend who already has the beer cannot receive it.
- **No free text.** The sender picks one of four words, and the database keeps its code. There is no message to moderate, and each member reads it in their own language.
- **Adding the beer is the return.** The first time that the friend adds it to their collection, the members who sent it are told. Nobody has to answer them, and a scan that adds nothing tells nobody.
- **A card stays in the activity for 7 days**, a received beer until the friend adds it. The beer page says who sent it until the friend has the beer, as long as the sender keeps it in their collection.
- **Two more notifications**: a beer received, and a sent beer that a friend tried. A friend chose both, which is why they do not contradict [0024](0024-notifications-by-web-push.md), where the beers of the friends send none. **The name of a beer that nobody checked yet stays out of the notification**, because a member typed it. A new beer can still be sent, since it is often the one to show to a friend.
- **No XP and no counter**, neither for sending nor for trying what was sent.

## Alternatives ruled out

- **A message with a free text**: it needs a report, a block and a moderator.
- **Sending to any member**: a stranger could write to everybody.
- **A simple send, without the return**: shorter to build, but the exchange stops as soon as the beer arrives.
- **XP for the sender**: it would reward sending to everybody, and making a friend drink.

## Consequences

- A friend cannot add a beer that was sent to them without the sender knowing it. Collections are already visible to every member, so this reveals nothing new, and the privacy page says it.
- An addition that answers a sent beer waits for the services of the notifications, usually under a second and 5 seconds at most.
- Merging two beers moves what was sent to the one that stays, with the day it was tried.
- A beer that enters a collection through a disputed code does not answer the friend who sent it.
- Deleting an account erases what it sent and received.
