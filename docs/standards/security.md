# Security

Use [OWASP ASVS 5](https://asvs.owasp.org/) as the checklist for any system with accounts or personal data, and the [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/) for implementation details. This page contains the rules that always apply.

## Principles

- Deny by default. Grant the smallest permission that works, to people, services and tokens.
- The browser is under the user's control. Every check in the browser is for convenience and must be repeated on the server.
- Collect only the personal data you need. Data you do not store cannot leak.
- Use proven libraries for security features. Never design your own.

## Input and output

- Check type, length, format and range of all input on the server. Reject what does not match, instead of repairing it.
- Use parameterized queries. Never build a query, shell command or file path from input.
- Let the framework escape output. Treat every use of raw HTML as a security review item.
- Allow redirects and server-side requests only to destinations on a list.
- For uploads: limit the size, detect the type from the content, generate the file name, and serve them from a separate origin. [Data](data.md#files-and-uploads) explains how to store and process them.

## Login and sessions

- Prefer passkeys or an established identity provider over passwords.
- If you store passwords: hash them with Argon2id, at least 19 MiB memory, 2 iterations and parallelism 1 ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)).
- Require at least 15 characters when the password is the only factor, and at least 8 with a second factor. Reject passwords from known leaks. Do not require character types or regular changes ([NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html)).
- Keep the session in a cookie with the `__Host-` prefix, `Secure`, `HttpOnly` and `SameSite=Lax` or `Strict`. Never store session tokens in browser storage.
- Create a new session identifier at login and at every permission change. End the session on the server at logout.
- Set two session limits, and enforce them on the server: time since login and time without activity. [NIST](https://pages.nist.gov/800-63-4/sp800-63b/aal/) recommends at most 30 days since login. With a second factor, it recommends at most 24 hours, and 1 hour without activity.
- Let users end all their sessions. End all other sessions when the password changes.
- Ask the user to log in again before sensitive actions: changing the password, email address or login method, and deleting the account.
- Limit attempts per account and per address. Give the same answer, in the same time, whether or not an account exists. This includes sign-up and password reset.

## Email verification and password reset

- An email address belongs to a user only after they confirm it. Do not connect accounts or give access because of an unconfirmed address.
- Create tokens with a secure random generator, with at least 128 bits. Store only a hash, so a leaked database contains no working links.
- A token works once and expires. Start with 1 hour for a reset and 24 hours for a verification. A new token replaces the old one.
- Opening the link must not use the token, because mail scanners open links. Show a page with a button that sends the request.
- Build the link from the configured site address, never from the request's `Host` header. An attacker can change that header.
- After a reset, end all sessions, notify the user by email and let them log in normally.
- When the email address changes, confirm the new address first, and notify the old one.

Source: [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html). The expiry times are our defaults.

## Permissions

- Check permission on the server, in the function that reads or changes the data. Hiding a button or protecting a page is not access control.
- Check the specific record, not only the role: may this user see this order?
- Keep permission rules for a feature in one place, and test that forbidden access fails.
- In systems with several customers, add the customer to every query. Use database row-level rules as a second layer. In PostgreSQL, table owners [bypass them](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) unless you use `FORCE ROW LEVEL SECURITY`.

## Requests from other sites

Protect every request that changes data: `SameSite` cookies, plus a check of `Sec-Fetch-Site` with `Origin` as the fallback ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)). Confirm that your framework does this. Do not assume it.

Browsers block other sites from reading your responses. Cross-origin resource sharing (CORS) headers remove that protection, so send none by default. If another site needs access:

- Allow exact origins from a list. Never copy the request's `Origin` into the answer without checking it.
- Allow cookies only for origins you control.
- Keep every permission check. CORS limits browsers, not other programs.

## Rate limits

Limit every public operation that costs money, sends a message, stores data or is slow: forms, sign-up, email, search, uploads and exports.

- Count per account after login, and per address before it. Many people can share one address, so set that limit higher.
- For email and text messages, also count per recipient.
- Answer with status 429 and `Retry-After`.
- Read the visitor's address from a forwarding header only when your own proxy sets it. Anyone can send that header.

## Browser protection

Send these headers on every response:

- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- `Content-Security-Policy` that allows scripts only from your origin, plus hashes for static pages or nonces for rendered pages. Never use `unsafe-inline` for scripts.
- `frame-ancestors 'none'` in that policy, or a list of sites that may embed the page. Otherwise another site can show your page in a hidden frame and trick users into clicking. Browsers ignore this directive in a `<meta>` element.

Every third-party script can read everything on the page. Add one only with a decision record.

## Secrets

- Secrets come from the environment, never from the repository. Commit an example file with explained, empty values.
- Know which variables your build tool copies into browser code. Never give a secret that prefix.
- If a secret was exposed, replace it first and investigate second. Deleting the commit is not enough.

## Supply chain

- Commit the lockfile, and install exactly from it in CI.
- Wait a few days before installing new releases, and block install scripts that you did not approve.
- Pin CI actions to a full commit hash. Give CI tokens read access only, and add more per job.
- Never run code from an unknown pull request with access to secrets.

## Logs

Record login results, denied access and changes to permissions. Never record passwords, tokens, session identifiers or payment data.
