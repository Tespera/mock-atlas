# Security Policy

## Supported versions

MockAtlas is a website, so only the live version at [atlas.are.ink](https://atlas.are.ink/en/) and the `main` branch receive fixes.

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Report privately through [GitHub private vulnerability reporting](https://github.com/Tespera/mock-atlas/security/advisories/new). Include:

- what an attacker can do, and how;
- steps to reproduce, or a proof of concept;
- the page URL and browser where you saw it.

You should get an initial response within 7 days.

## Scope

MockAtlas is a static site with no backend and no user accounts. Data is generated in the browser, and saved history lives in the browser's local storage. Relevant reports include script injection on the site, a service worker that serves tampered or stale-forever content, or anything that leaks a visitor's saved history.

Generated ID and card numbers are fictional by design. A generated number that happens to pass a format check is expected behaviour, not a vulnerability. If you find one that matches a real, issued number, please report it privately as above.
