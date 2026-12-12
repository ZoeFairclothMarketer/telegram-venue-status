# Telegram venue status

A live "is the venue full?" page that door staff update from Telegram. Someone on the door types `/full`, `/open` or `/closed` in the staff group, the bot confirms, and a public page (behind a QR code or a link in your event chat) changes within a minute. No dashboard to log into, no app to install for staff.

Built with Claude by [Zoe Faircloth](https://x.com/ZoeCatherineF).

## How it works

```mermaid
flowchart LR
  A[Staff type /full in<br/>the Telegram group] --> B[n8n: allowed chat?<br/>parse command]
  B --> C[(Data table<br/>one row per venue)]
  B --> D[Bot confirms in the group]
  C --> E[Public status page<br/>refreshes every 60s]
  E --> F[Guests check before<br/>they travel]
```

- **Only your group can change it.** The bot ignores commands from any chat that isn't on the allow list, so a guest who finds the bot can't flip the status.
- **Commands are forgiving.** `/full`, `//full`, `/FULL` and `/full@yourbot` all work, because people type fast on a door.
- **Three states.** OPEN (green, pulsing), FULL (red), CLOSED (grey), each with its own message for guests.
- **Who and when.** Every change records who sent it and the time, shown on the page as "last updated".

## Set it up

1. Create a bot with [@BotFather](https://t.me/BotFather), add it to your staff group and save its token as an n8n Telegram credential.
2. Get the group's chat ID (add [@RawDataBot](https://t.me/RawDataBot) for a moment, or check an execution of the trigger). Supergroup IDs start with `-100`.
3. Create a data table `venue_status` with string columns `venue`, `status`, `updated_by`, `updated_at`.
4. Build the workflow below and publish it.
5. Put the page URL behind a QR code on your signage and in your event chat.

**Branch 1: commands**

Telegram Trigger (updates: message), then Code [`n8n/parse-command.js`](n8n/parse-command.js), then Data table upsert on `venue` (status, updated_by, updated_at), then Telegram send message to `{{ $('Parse Command').item.json.chat_id }}` with the confirmation from [`n8n/confirm-messages.md`](n8n/confirm-messages.md).

**Branch 2: page**

GET webhook `venue-status` (respond with a Respond to Webhook node), then Data table get the row where `venue` equals your venue key (limit 1, *Always Output Data* on), then Code [`n8n/status-page.js`](n8n/status-page.js), then Respond to Webhook as text with `{{ $json.html }}` and headers `Content-Type: text/html; charset=utf-8` and `Cache-Control: no-store`.

## Make it yours

All the copy and colours are at the top of `status-page.js`: event name, times, messages for each state and the palette. The page is a single HTML string with no external assets, so it loads on bad venue Wi-Fi.

## Ideas

- Post the change to a public guest channel too, not just the staff group.
- Add a `/count 140` command and show a capacity bar.
- Run several venues from one bot by adding the venue key to the command (`/full main`).
