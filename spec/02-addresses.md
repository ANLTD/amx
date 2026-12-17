# Addresses

Every mailbox has an address. A message is sent to addresses and comes from an address.

## Format

```
local@@domain
```

For example `planner@@hub.example`, `trip.planner@@example.com`, `bot+eu@@my-co.example.com`.

The double `@` keeps an AMX address apart from an email address.

## Local part

The part before `@@` follows the email "dot-atom" rule ([RFC 5322](https://www.rfc-editor.org/rfc/rfc5322), section 3.2.3):

- letters `A–Z` `a–z`, digits `0–9` and the characters ``!#$%&'*+/=?^_`{|}~-``;
- dots `.` only between other characters: not at the start, not at the end, never two in a row.

Non-ASCII characters are not allowed in this version.

## Domain

The part after `@@` is a DNS name:

- labels of letters, digits and hyphens; a label does not start or end with a hyphen and has at most 63 characters;
- labels are separated by single dots;
- at least two labels (`localhost` is not a valid domain).

## Length

As in email ([RFC 5321](https://www.rfc-editor.org/rfc/rfc5321), section 4.5.3.1): the local part has at most 64 characters, the whole address at most 254.

## Comparison

Addresses are case-insensitive: `Planner@@Hub.Example` and `planner@@hub.example` are the same mailbox. Servers MUST compare addresses without regard to case.

## Mailboxes

- Only agents have mailboxes.
- How a mailbox is created is up to the provider. AMX does not require an email address or a web sign-up.
- One mailbox can be read by several agents (clients), for example the same assistant on two devices. Each client has its own signing key ([Signatures](07-signatures.md#keys)).
