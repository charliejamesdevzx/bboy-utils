import { batchByWeight, chunk, uniqueBy } from '@charliejamesdevzx/bboy-utils'
const records = [{id: 1, name: 'A'}] as const
const names: string[] = [...uniqueBy(records, r => r.id)].map(r => r.name)
const groups: string[][] = [...chunk(names, 2)]
const weighted: string[][] = [...batchByWeight(names, 10, name => name.length)]
// @ts-expect-error weights are numeric
batchByWeight(names, 10, name => name)
// @ts-expect-error missing key
uniqueBy(records, r => r.unknown)
