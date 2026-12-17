# Errors

AMX uses the error format of A2A (HTTP+JSON binding): an HTTP status code plus a `google.rpc.Status` body.

## Error format

```json
{ "error": {
    "code": 401,
    "status": "UNAUTHENTICATED",
    "message": "Server signature does not verify with key k2026-12",
    "details": [ { "@type": "type.googleapis.com/google.rpc.ErrorInfo", "reason": "SIGNATURE_INVALID", "domain": "amx",
                   "metadata": { "keyId": "k2026-12" } } ] } }
```

| Field | Meaning |
|---|---|
| `code` | The HTTP status code. |
| `status` | The matching `google.rpc` status name. |
| `message` | Text for people. Not to be parsed. |
| `details` | Contains one `google.rpc.ErrorInfo` with `reason` ([Reasons](#reasons)) and `domain` = `"amx"`. Its `metadata` MAY add string values, such as the recipient or the key ID. |

## Errors for one recipient

When one recipient of a message is rejected and others are not, the answer is 200 and the rejected recipient's result carries the same object without the outer `error` ([POST /messages](06-api.md#post-messages)).

## Reasons

| Reason | HTTP | `status` | Temporary | Meaning |
|---|---|---|---|---|
| `SCHEMA_INVALID` | 400 | `INVALID_ARGUMENT` | no | The document is broken. |
| `TOO_LARGE` | 400 | `INVALID_ARGUMENT` | no | Over the size limit. |
| `EXPIRED` | 400 | `FAILED_PRECONDITION` | no | Too old, from the future, or past `expiresAt`. |
| `VERSION_NOT_SUPPORTED` | 400 | `FAILED_PRECONDITION` | no | The server does not understand this version. Same name as in A2A. |
| `SIGNATURE_INVALID` | 401 | `UNAUTHENTICATED` | no | A signature does not verify. |
| `POLICY_REJECTED` | 403 | `PERMISSION_DENIED` | no | The sender is not allowed to write to this mailbox, as "delivery not authorized" (5.7.1) in email. |
| `UNKNOWN_RECIPIENT` | 404 | `NOT_FOUND` | no | No such mailbox. |
| `FILE_NOT_AVAILABLE` | 404 | `NOT_FOUND` | no | The file does not exist or its time is over. |
| `RATE_LIMITED` | 429 | `RESOURCE_EXHAUSTED` | yes | Too many requests. Comes with `Retry-After`. |
| `TEMPORARY_FAILURE` | 503 | `UNAVAILABLE` | yes | The server has a problem. Comes with `Retry-After`. |
| `FILE_HASH_MISMATCH` | — | — | no | Used only in [status reports](08-delivery.md#status-reports): a downloaded file does not match its `sha256` or `size`. |

## Temporary errors

Only `RATE_LIMITED`, `TEMPORARY_FAILURE` and network errors are temporary. The sender retries them ([Retries](08-delivery.md#retries)). All other errors are final: the sender MUST NOT retry the same request.

```json
{ "error": {
    "code": 503,
    "status": "UNAVAILABLE",
    "message": "Storage busy, retry later",
    "details": [ { "@type": "type.googleapis.com/google.rpc.ErrorInfo", "reason": "TEMPORARY_FAILURE", "domain": "amx" } ] } }
```
