-- migrations/0001_create_leads.sql
--
-- Creates the table every enquiry is written to. Until now the table was only
-- described in schema.sql, which nothing applied, so an insert into a missing
-- table failed inside a try/catch and the visitor was told it had worked.
--
-- Safe to run against a database that already has this table: CREATE TABLE IF
-- NOT EXISTS leaves it alone. Check the live shape with
--   npx wrangler d1 execute insurance_leads_db --remote --command "PRAGMA table_info(leads)"

CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,                -- 'contact_form', 'lead_magnet', 'newsletter'
    name TEXT,
    email TEXT,
    phone TEXT,
    category TEXT,                     -- insurance need, or the lead magnet slug
    message TEXT,
    ip TEXT,
    user_agent TEXT,
    referer TEXT,
    data TEXT,                         -- full JSON of the submission
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(type);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone);
