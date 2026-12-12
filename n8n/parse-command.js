// n8n Code node: "Parse Command" (mode: run once for all items)
// Input: Telegram Trigger (updates: message).
// Output: one item per valid status command from an allowed chat. Everything else is dropped.

// Only these Telegram chats may change the status. Supergroups start with -100.
// If you upgrade a group to a supergroup its ID changes, so keep both while you switch.
const ALLOWED_CHAT_IDS = ['-100YOUR_STAFF_GROUP_ID'];
const VENUE = 'main'; // row key in the venue_status data table

const out = [];
for (const item of $input.all()) {
  const m = item.json.message || {};
  const text = String(m.text || '').trim();

  // Accepts /full, //full, /FULL and /full@YourBot
  const match = text.match(/^\/{1,2}(full|open|closed)(@\w+)?\b/i);
  if (!match) continue;

  const chat = m.chat || {};
  if (!ALLOWED_CHAT_IDS.includes(String(chat.id))) continue;

  const who = [m.from?.first_name, m.from?.last_name].filter(Boolean).join(' ') || m.from?.username || 'someone';

  out.push({ json: {
    venue: VENUE,
    status: match[1].toUpperCase(),
    updated_by: who,
    updated_at: new Date().toISOString(),
    chat_id: String(chat.id),
    message_id: m.message_id
  } });
}
return out;
