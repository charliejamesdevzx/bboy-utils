function checkLimit(limit) {
  if (!Number.isSafeInteger(limit) || limit < 1) {
    throw new RangeError('limit must be a positive safe integer')
  }
}

/** Keep the first item for each key without reordering the input. */
export function* uniqueBy(items, keyOf) {
  const seen = new Set()
  for (const item of items) {
    const key = keyOf(item)
    if (seen.has(key)) continue
    seen.add(key)
    yield item
  }
}

/** Group by item count. A full batch is available without reading ahead. */
export function* chunk(items, limit) {
  yield* batchByWeight(items, limit, () => 1)
}

/** Pack consecutive items greedily within an integer budget. */
export function* batchByWeight(items, limit, weightOf) {
  checkLimit(limit)
  let batch = []
  let remaining = limit
  for (const item of items) {
    const weight = weightOf(item)
    if (!Number.isSafeInteger(weight) || weight < 1 || weight > limit) {
      throw new RangeError('item weight must be a positive safe integer within the limit')
    }
    if (weight > remaining) {
      yield batch
      batch = []
      remaining = limit
    }
    batch.push(item)
    remaining -= weight
    if (remaining === 0) {
      yield batch
      batch = []
      remaining = limit
    }
  }
  if (batch.length) yield batch
}

/** Pull at most one batch at a time, closing the source on early return. */
export async function* chunkAsync(items, limit) {
  checkLimit(limit)
  let batch = []
  for await (const item of items) {
    batch.push(await item)
    if (batch.length === limit) {
      yield batch
      batch = []
    }
  }
  if (batch.length) yield batch
}
