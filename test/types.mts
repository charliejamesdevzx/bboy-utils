import { batchByWeight, chunk, chunkAsync, uniqueBy } from '@charliejamesdevzx/bboy-utils'
const records = [{id: 1, name: 'A'}] as const
const names: string[] = [...uniqueBy(records, r => r.id)].map(r => r.name)
const groups: string[][] = [...chunk(names, 2)]
const weighted: string[][] = [...batchByWeight(names, 10, name => name.length)]
// @ts-expect-error weights are numeric
batchByWeight(names, 10, name => name)
// @ts-expect-error missing key
uniqueBy(records, r => r.unknown)

const batches: AsyncGenerator<number[], void, unknown> = chunkAsync([Promise.resolve(1)], 2)
async function* rows() { yield { id: 1 } }
for await (const batch of chunkAsync(rows(), 2)) {
  const id: number = batch[0].id
}
// @ts-expect-error a single promise is not iterable
chunkAsync(Promise.resolve(1), 1)
