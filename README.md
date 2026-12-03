# i10 documentation

Public documentation for [i10](https://i10.tech), hosted by Mintlify at
[docs.i10.tech](https://docs.i10.tech).

## Local development

Requires Node.js 22 or later. Run the Mintlify dev server from the repository
root:

```bash
MINTLIFY_TELEMETRY_DISABLED=1 npx -y mint@4.3.125 dev
```

Validate pages, navigation, OpenAPI parsing, and internal links before opening a
pull request:

```bash
MINTLIFY_TELEMETRY_DISABLED=1 npx -y mint@4.3.125 validate
MINTLIFY_TELEMETRY_DISABLED=1 npx -y mint@4.3.125 broken-links --check-anchors --check-redirects --check-snippets
```

## Contributing

Contributions to guides, snippets, `api-reference/introduction.mdx`, and
`docs.json` are welcome via pull request.

**Do not edit `api-reference/openapi.json` by hand.** It is generated from the
private `i10` API repository and overwritten automatically whenever the API
contract changes. Manual edits to that file will be lost on the next sync.
