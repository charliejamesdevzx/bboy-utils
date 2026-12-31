# bboy-utils

Lazy TypeScript-friendly utilities for preparing API requests. Deduplicate a stream of records, then batch by count or by a custom budget such as UTF-8 bytes. Zero dependencies. ES modules with bundled declarations.

## Install

[GitHub Packages](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry) requires authentication for npm downloads, including public packages. Map this scope in your project’s `.npmrc`:

```ini
@charliejamesdevzx:registry=https://npm.pkg.github.com
```

Log in with your GitHub username and a classic token with `read:packages` at the password prompt. Keep credentials out of the repository.

```sh
npm login --scope=@charliejamesdevzx --registry=https://npm.pkg.github.com --auth-type=legacy
npm install @charliejamesdevzx/bboy-utils
```

## Stream records into requests

```js
import { uniqueBy, chunk, batchByWeight } from '@charliejamesdevzx/bboy-utils'

const events = [{ id: 1 }, { id: 2 }, { id: 1 }, { id: 3 }]
const records = uniqueBy(events, event => event.id)
console.log([...chunk(records, 2)])
// [[{ id: 1 }, { id: 2 }], [{ id: 3 }]]

const encoder = new TextEncoder()
const size = line => encoder.encode(line + '\n').length
console.log([...batchByWeight(['é', 'ok', '🌍'], 6, size)])
// [['é', 'ok'], ['🌍']]
```

Use `for...of` to process each batch as it arrives. The examples collect all results only for display.

| Function | Behavior |
| --- | --- |
| `uniqueBy(items, keyOf)` | Keeps the first item per key using JavaScript Set equality. Object keys compare by identity. Memory grows with the number of distinct keys. |
| `chunk(items, limit)` | Returns fresh arrays containing at most `limit` items. Yields full chunks without reading ahead. |
| `batchByWeight(items, limit, weightOf)` | Preserves order. Starts a new array when the next item would exceed the remaining capacity. May read one item ahead. |

Inputs are synchronous iterables. Each result is a single-use generator. Budgets and weights must be positive safe integers. Oversized items and invalid numbers raise a RangeError during iteration. Earlier batches may already have been consumed. Weights must include any framing bytes you want to count. Array elements retain their original references.

## Development

Use Node 24 and npm. Run `npm test` for the runtime suite or `npm run build` to check syntax, run tests and create the distribution archive. No install step is needed. With TypeScript available, run `tsc --strict --noEmit --target es2022 --module nodenext test/types.mts`.

Contributions are welcome. Include a small reproducer, the expected output and a regression test. Please discuss API changes first. Report sensitive issues privately through GitHub’s security reporting feature if enabled. Keep credentials and real customer data out of examples.

## Batch an asynchronous stream (unreleased)

Use `chunkAsync` for a paginated feed that yields one record at a time.
The next batch waits until your loop requests it, so a slow upload applies
backpressure to the source.

```js
import { chunkAsync } from '@charliejamesdevzx/bboy-utils'

async function upload(records, send) {
  for await (const batch of chunkAsync(records, 100)) {
    await send(batch)
  }
}
```

The limit must be a positive safe integer. Validation happens on the first
iteration. A clean end flushes the final partial batch. A source error
propagates without sending a partial batch. Earlier uploads are not rolled back.
