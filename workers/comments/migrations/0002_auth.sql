CREATE TABLE IF NOT EXISTS comment_oauth (
    binding TEXT PRIMARY KEY,
    return_to TEXT NOT NULL,
    expires_ms INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS comment_oauth_expiry ON comment_oauth(expires_ms);

CREATE TABLE IF NOT EXISTS comment_sessions (
    token_hash TEXT PRIMARY KEY,
    github_id TEXT NOT NULL,
    github_login TEXT NOT NULL,
    expires_ms INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS comment_sessions_expiry ON comment_sessions(expires_ms);
