# brig·id waymarks

Waymarks: lists that brig·id servers may choose to follow, as a hiker follows the marks on
the trees of a trail. Today, one:
**multi-identity services** (spec `security-model.md` §8, `model.md` §4).

A multi-identity service sees several identities of a person together, and so learns that
they are one person. A server offers that only to the services its operator allows. These
lists spare an operator from judging each service alone:

- **allow**: services that may receive a projection;
- **block**: services that must not.

A server follows them **only if its operator says so**: automatically, as suggestions shown
to its administrator, or not at all. The operator's own decision always wins over a list,
both ways. When the lists cannot be read, a server keeps its last valid copy.

## The criteria

A service is **allowed** when all of these hold:

1. It is a multi-identity service: it declares `brigid_multi_identity` in its client
   document (or is registered so), and its use of several identities serves the person
   (one place for several accounts, something shared across identities they chose).
2. It says, in a public page linked from the entry, what it does with the identities it is
   shown together, and that it does not show to anyone else that they are one person.
3. Someone answers for it: the entry names who runs it and how to reach them.
4. It works with one identity too.

A service is **blocked** when it was seen to link identities beyond what the person ticked,
to show that they are one person to others, or to impersonate another service.

Neither list says that a service is safe: an allowed service is one that states what it
does and that someone answers for.

## Adding, changing, disputing an entry

One pull request per entry, changing `multi-identity.json`. Each entry:

```json
{
  "client_id": "https://chat.example/oauth-client-metadata.json",
  "name": "Example Chat",
  "reason": "Criteria 1-4: https://chat.example/brigid",
  "contact": "brigid@chat.example",
  "since": "2026-12-01"
}
```

- `client_id` is the service's **exact** `client_id` (the URL of its document): a
  look-alike address gains nothing.
- `reason` says which criteria it meets, or why it is blocked, with a link to the evidence.
- To dispute an entry, open an issue or a pull request removing it, with the reason. The
  service's contact is told in the pull request.

The check of each pull request keeps the file well formed: entries sorted by `client_id`,
no entry in both lists, every field present.

## Publishing

Nothing in this repository is read by servers until it is **published**: the workflow
`publish` signs `multi-identity.json` with the project's key and puts the signed file at

    https://brig-id.github.io/waymarks/multi-identity.jws

Publishing needs the approval of an owner of the organisation (the environment `signing`):
merging an entry is not enough. The key's private half is a secret of that environment
only; its public half is in [`keys/`](keys/), and every brig·id server carries it.

## The signed file

A JWS in compact form, `EdDSA` (Ed25519), header `{"alg":"EdDSA","typ":"brigid-list+jws",
"kid":"lists-2026-11"}`. Its payload:

```json
{
  "list": "multi-identity",
  "version": 3,
  "issued_at": 1796074000,
  "allow": [ … ],
  "block": [ … ]
}
```

`version` only grows: a server refuses a file older than the one it holds, so an old file
cannot be served again to undo a block. Check one yourself:

```sh
node scripts/verify.mjs multi-identity.jws
```

## Licence

The lists are dedicated to the public domain (CC0 1.0); the scripts are under the same
terms.
