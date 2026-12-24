# Data

## Database

- Start with one relational database. Use an embedded one when a single server writes and the load is moderate. SQLite describes [when it fits](https://sqlite.org/whentouse.html). Use a client-server database when several machines write, or when you need roles and row-level rules.
- Put rules in the schema: types, `NOT NULL`, unique, foreign keys, checks. Application code can be bypassed, and constraints cannot.
- Store money as integers in the smallest unit, with the currency.
- Use migrations that are committed and run automatically. Never edit a migration that has run.
- Change a live schema in steps: add the new column, write to both, copy old data, read from the new one, then remove the old one. Each step works with the previous release, so you can roll back.
- Add an index for a query that you have, and confirm it with the query plan.
- Limit every list query. Use the last seen key, not an offset, to page through large lists.
- Run writes that belong together in one transaction. Never call an external service inside a transaction.
- Only the data access code of a feature contains its queries. It returns plain objects, and only the fields that the caller needs.

## Dates and times

| Kind                                           | Store                                       | Show                                   |
| ---------------------------------------------- | ------------------------------------------- | -------------------------------------- |
| A moment: created, paid, sent                  | UTC                                         | In the reader's time zone              |
| A date without a time: birthday, holiday       | A date type, never a timestamp              | Unchanged. Conversion can move the day |
| A future local time: appointment, opening hour | Local time and zone name, as `Asia/Jakarta` | In that zone, with the zone name       |

- Pass the time zone to every formatting call. The server and the browser often have different defaults.
- Decide which time zone defines "today" in reports and deadlines, and write it down.

## Public identifiers

Use random identifiers, such as UUIDs, in URLs and APIs. Sequential numbers are easy to guess and show how many records exist. Public content can use a readable name instead.

A random identifier does not replace the [permission check](security.md#permissions).

## Concurrent edits

Two people can open the same record, and the second save then silently removes the first change.

- Store a version number with the record, and send it with the form. Save only if the version is still the same, and increase it in the same statement.
- If it changed, save nothing. Tell the user, keep their input and show the current data.
- Change counters and stock in one statement that also checks the limit. Do not read the value, calculate and write it back.

## Deleting data

Delete permanently by default. Hidden records complicate every query. Mark a record as deleted only when users need to undo it.

- Exclude deleted records in one place, and make unique rules apply only to active records.
- Remove marked records permanently after a fixed period, with a scheduled job.
- Use a status, such as `cancelled`, for records that others still refer to, such as orders. That is not deletion.
- Also remove the files that belong to the record, and copies in search indexes and caches.

## Files and uploads

Store files in object storage, not on the disk of the [application server](operations.md#growth-path). Store only the key, owner, size and type in the database. The [upload checks](security.md#input-and-output) always apply.

| Situation                                                | Use                                                            |
| -------------------------------------------------------- | -------------------------------------------------------------- |
| Small files, such as a profile photo                     | One request through your server                                |
| Larger files, or many uploads at the same time           | Upload from the browser directly to storage, with a signed URL |
| About 100 MB or more, or users on unreliable connections | Upload in parts that can be retried and resumed one at a time  |

The 100 MB limit is the [recommendation of Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html). For uploads in parts, use the storage provider's method or an existing protocol such as [tus](https://tus.io/protocols/resumable-upload). Do not design your own.

**Direct uploads**

- Check permission first. Then sign a URL for one generated key, valid for a few minutes.
- The file never passes through your server, so check its real size and type in storage afterwards. Treat it as untrusted until then.
- Allow only your own site in the CORS settings of the storage.

**Processing**

- Resize images, convert video and scan files in a [background job](#background-jobs). Show the user that the file is being processed.
- Create the image sizes that the interface needs, in a modern format, and remove metadata such as the location. Keep the original only if you need to create other sizes later.
- Shrink large photos in the browser before the upload when users are often on mobile networks. The server still checks and converts them.
- Compress text formats, such as CSV, JSON and SVG. Do not compress JPEG, WebP, MP4, ZIP or most PDF files again. It costs time and saves almost nothing.
- Limit the pixel size of images and the unpacked size of archives. A small file can become very large in memory.

**Access and cleanup**

- Keep storage private by default. For a private file, check permission on each request, then return a signed URL that expires within minutes. Anyone who has the URL can use it until then.
- Give each new version of a file a new key, so caches never show the old one.
- Delete unfinished parts and files that no record refers to after a fixed time, such as one day. Most storage providers can do this for unfinished parts.

## Lists and filters

Filter, sort and page on the server by default, so the browser receives only the rows it shows.

Do it in the browser only when all of these are true:

- The page already needs the complete list.
- The list is small, at most a few hundred rows, and will not grow much.
- The user may see every row. Hiding a row in the browser does not protect it.

Never filter or sort one page of a longer list in the browser. The result ignores all other pages.

- Keep filters [in the URL](architecture.md#state), and return to the first page when a filter changes.
- For search while typing, wait for a short pause, and ignore answers to older requests.

## APIs

- Use the framework's typed calls between your own interface and server. Create a public HTTP API only when someone else must call it.
- Every callable function on the server is a public endpoint. Check input and permission inside it, even if only your interface calls it.
- Reads never change data. Use GET for reads and POST, PUT, PATCH or DELETE for changes.
- A client may repeat a request after a lost connection. Accept an idempotency key for operations that must happen once, such as payments and orders.
- Return errors in one format. For public HTTP APIs, use `application/problem+json` ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)).
- A public API is a promise. Add fields freely, but never remove or change one without a new version and a notice period.

## Webhooks

A webhook is a request that another system sends when something happens there.

- Verify the signature on the unchanged request body, before you parse it. Reject old timestamps, so nobody can send a recorded request again.
- Save the event, answer with success, and process it in a [background job](#background-jobs). Slow answers make the sender try again.
- The same event can arrive twice. Store its identifier with a unique rule. If it exists, answer with success and do nothing.
- Events can arrive in the wrong order. Load the current state from the sender instead of trusting the order.
- Events can get lost. For important data, such as payments, compare with the sender on a schedule.

## Rendering pages

Choose for each page, not for the whole application. Pick the first option that fits:

| Option                                                   | Choose it when                                                      | Examples                         |
| -------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------- |
| 1. **Static** (SSG)                                      | Content is the same for everyone and changes only with a build      | Landing page, article, help page |
| 2. **Cached on the server** (ISR, or SSR behind a cache) | Same content for everyone, but too many pages or changes to rebuild | Large product catalog, news      |
| 3. **Per request** (SSR)                                 | Content depends on the user or must be current                      | Account page, order status       |
| 4. **In the browser** (CSR)                              | Private, highly interactive screens that search engines do not need | Editor, map, live dashboard      |

```mermaid
flowchart TD
  private{"Private, highly interactive, and not needed by search engines?"} -->|yes| csr["In the browser (CSR)"]
  private -->|no| same{"Same content for everyone, and may it be slightly old?"}
  same -->|no| ssr["Per request (SSR)"]
  same -->|yes| rebuild{"Can a build create every page, each time content changes?"}
  rebuild -->|yes| ssg["Static (SSG)"]
  rebuild -->|no| isr["Cached on the server (ISR)"]
```

If only a small part depends on the user, keep the page static or cached, and load that part in the browser. An example is the cart count on a product page.

## Caching

Cache only after you measure a slow path. Before you add a cache, answer: how old may the data be, what removes it, and what happens when it is empty?

| Content                               | `Cache-Control`                                  |
| ------------------------------------- | ------------------------------------------------ |
| Files with a content hash in the name | `public, max-age=31536000, immutable`            |
| Static pages                          | `no-cache` (stored, but checked on every use)    |
| Shared pages that may be slightly old | `public, max-age=60, stale-while-revalidate=600` |
| Anything that depends on the user     | `private, no-store`                              |

- Include everything that changes the result in the cache key: language, currency, permissions.
- Never store a response for one user in a shared cache.
- The system must work correctly with an empty cache.

The directives are defined on [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control).

### When data changes

Prefer a short lifetime. Remove entries on change only when the delay is not acceptable:

- Remove them after the change is saved. If you do it before, another request can store the old data again.
- Remove everything that shows the data: its page, lists, search results and the home page. Use tags if the cache supports them.
- Keep a lifetime as well, because a removal can fail.
- You cannot remove a response from a visitor's browser. Give browsers a short `max-age`, and shared caches a longer `s-maxage`.
- After a user saves something, load the affected data again, so they see their own change immediately.

## Background jobs

Move work out of the request when it is slow, can fail independently, or must run on a schedule.

- Save the job in the same transaction as the change that causes it. Otherwise a crash loses one of them.
- A job can run twice. Make the second run harmless.
- Set a time limit, a maximum number of attempts and growing delays. Keep jobs that failed permanently, and alert someone.
- A database table is enough at first. In PostgreSQL, [`FOR UPDATE SKIP LOCKED`](https://www.postgresql.org/docs/current/sql-select.html) lets several workers take different jobs.

## Real-time updates

Choose the simplest option that meets the required delay:

1. Refresh when the user returns to the page.
2. Ask the server every few seconds. This is enough for most dashboards.
3. Server-sent events, when the server must push updates.
4. WebSockets, when both sides send messages often, such as in chat or shared editing.

Options 3 and 4 keep a connection open for each user. Measure the memory per connection, and handle reconnects and missed messages.
