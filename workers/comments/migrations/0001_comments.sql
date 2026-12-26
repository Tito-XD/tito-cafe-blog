CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    thread TEXT NOT NULL,
    parent_id TEXT,
    name TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    github_id TEXT,
    github_login TEXT,
    source_url TEXT,
    reactions TEXT,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published','pending','hidden'))
);
CREATE INDEX IF NOT EXISTS comments_thread ON comments(thread, status, created_at);
CREATE INDEX IF NOT EXISTS comments_parent ON comments(parent_id);

-- Only short-lived, keyed digests belong here. Never persist raw IPs or challenge tokens.
CREATE TABLE IF NOT EXISTS comment_receipts (
    id TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    visitor TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    challenge TEXT,
    rejection TEXT
);
CREATE INDEX IF NOT EXISTS receipt_expiry ON comment_receipts(created_at);
CREATE INDEX IF NOT EXISTS receipt_rate ON comment_receipts(visitor, created_at);
CREATE INDEX IF NOT EXISTS receipt_fingerprint ON comment_receipts(fingerprint);
CREATE INDEX IF NOT EXISTS receipt_challenge ON comment_receipts(challenge);
