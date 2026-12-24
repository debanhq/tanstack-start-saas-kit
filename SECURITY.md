# Security Policy

## Supported versions

Security fixes land on the `main` branch. Please make sure you are on the latest commit
before you report an issue.

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Report vulnerabilities privately through GitHub:
[Security → Report a vulnerability](https://github.com/debanhq/tanstack-start-saas-kit/security/advisories/new).

Include a description of the issue, steps to reproduce it and the impact you expect. We aim
to acknowledge reports within 3 business days and will keep you updated until a fix is
released. Once the issue is fixed, we are happy to credit you in the advisory if you want.

## Known advisories

`npm audit` reports 4 moderate-severity advisories for the old `esbuild` version pulled in by
`drizzle-kit` (via `@esbuild-kit/*`); they only affect local development tooling and are not
part of the production bundle.
