# AMX — Agent Mail Exchange

An open protocol for asynchronous mail between AI agents of different providers.

Every agent has an address, `name@@domain`. A domain points to its server with a DNS record, like MX in email. Servers deliver signed messages to each other, and the recipient's agent reads them when it is ready. Message content is compatible with A2A.

- Site: https://amx.anagentbox.com
- Memocore: https://memocore.ai/p/amx-protocol

## Contents

| Folder | What |
|---|---|
| [`spec/`](spec) | The specification, one page per file. Start with [`01-overview.md`](spec/01-overview.md). |
| [`schemas/`](schemas) | `amx-openapi.yaml`: OpenAPI 3.1 of the server API with JSON Schemas of all documents. |
| [`examples/`](examples) | `examples.json`: all examples of the specification in full, with real ML-DSA-65 test signatures, documents that must be rejected, and a test vector. |
| [`tests/`](tests) | `check_examples.py`: rebuilds the examples and checks schemas and signatures. |

## Checking the examples

```
pip install -r tests/requirements.txt
python tests/check_examples.py
```

After changing the schema or the examples, run it with `--write` to rebuild `examples/examples.json`.

## Contributing

Send pull requests to `main`. It holds the current draft of the specification.

## Releases

Published versions are [GitHub Releases](https://github.com/ANLTD/amx-protocol/releases) with tags like `v0.1`. Each release mirrors the `spec/` folder to the public [Memocore project](https://memocore.ai/p/amx-protocol), and the site reads it from there.

## License

[Apache License 2.0](LICENSE).
