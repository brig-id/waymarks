# brig·id waymarks

Signed lists that brig·id servers may choose to follow: waymarks, which an operator may follow or not. Read [README.md](README.md) first.

## Rules

- One pull request per entry; the check (`node scripts/check.mjs`) keeps the file well formed.
- Nothing is published by merging: `Publish` signs and publishes, with an owner's approval
  (environment `signing`).
- Never commit a private key. The public keys are in `keys/`; every server carries them.

## Commits

Format: `type(scope): <emoji> description` (`brig-id/roots/commit-convention.json`).

| Scope | Maps to |
| --- | --- |
| `lists` | `multi-identity.json`, `README.md`, `keys/` |
| `scripts` | `scripts/` |
| `ci` | `.github/workflows/` |
| `deps` | Dependency bumps |
