# Confirmation message

Paste this into the Telegram node's *Text* field (parse mode: HTML). Replace the URL with your page's production webhook URL.

```
{{ {
  FULL: '🔴 The venue is now <b>FULL</b>.\nGuests are advised to wait until the status changes.',
  OPEN: '🟢 The venue is now <b>OPEN</b>.\nGuests are welcome to come in.',
  CLOSED: '⚫ The venue is now <b>CLOSED</b>.\nCome back during opening hours.'
}[$('Parse Command').item.json.status] }}

Live status: https://YOUR-N8N-HOST/webhook/venue-status
```
