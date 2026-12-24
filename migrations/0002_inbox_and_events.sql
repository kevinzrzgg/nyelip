-- The owner's Studio inbox reads this shape (owner-accounts.md); contact_messages from 0001 stays as it was.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '/',
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Aggregate events from the kit (POST /api/_site/events). sid is empty outside a consented session.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '/',
  props TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  sid TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS shipsite_events_occurred_at ON shipsite_events (occurred_at);
