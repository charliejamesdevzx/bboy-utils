import test from 'node:test'
import assert from 'node:assert/strict'
import { batchByWeight, chunk, uniqueBy } from '@charliejamesdevzx/bboy-utils'

const identity = value => value

test('empty input yields nothing', () => {
  for (const it of [chunk([], 2), uniqueBy([], identity), batchByWeight([], 1, identity)]) {
    assert.deepEqual([...it], [])
  }
})

test('deduplication preserves the first record and leaves input intact', () => {
  const rows = Object.freeze([{id: 2}, {id: 1}, {id: 2}])
  const result = [...uniqueBy(rows, r => r.id)]
  assert.equal(result.length, 2)
  assert.equal(result[0], rows[0])
  assert.equal(result[1], rows[1])
})

test('keys use Set equality including NaN, object identity and special strings', () => {
  const a = {}, b = {}
  assert.deepEqual([...uniqueBy([a,b,a,NaN,NaN,'__proto__','__proto__'], identity)], [a,b,NaN,'__proto__'])
})

test('chunks close iterators on early return without reading ahead', () => {
  let closed = false
  function* input() {
    try { yield 1; yield 2; assert.fail('read ahead') }
    finally { closed = true }
  }
  for (const pair of chunk(input(), 2)) {
    assert.deepEqual(pair, [1,2])
    break
  }
  assert.ok(closed)
})

test('chunks handle partial and exact final batches', () => {
  assert.deepEqual([...chunk('abc', 2)], [['a','b'],['c']])
  assert.deepEqual([...chunk(new Set([1,2]), 1)], [[1],[2]])
})

test('invalid budgets reject even for empty inputs', () => {
  for (const n of [0,-1,0.5,Infinity,NaN,2**53,'3',null]) {
    assert.throws(() => [...chunk([], n)], RangeError)
  }
})

test('invalid weights and oversized items fail explicitly', () => {
  for (const n of [0,-1,0.5,Infinity,NaN,3,'2']) {
    assert.throws(() => [...batchByWeight([n], 2, identity)], RangeError)
  }
})

test('caller errors propagate', () => {
  const error = new Error('invalid record')
  assert.throws(() => [...uniqueBy([1], () => { throw error })], e => e === error)
})

test('large safe weights preserve exact remaining capacity', () => {
  const n = Number.MAX_SAFE_INTEGER
  assert.deepEqual([...batchByWeight([n-1, 1, n], n, identity)], [[n-1,1],[n]])
})

test('UTF-8 batches count the newline after each record', () => {
  const encoder = new TextEncoder()
  const size = line => encoder.encode(line + '\n').length
  assert.deepEqual([...batchByWeight(['é','ok','🌍'], 6, size)], [['é','ok'],['🌍']])
})

test('all 1024 five-item sequences preserve order, budget and greedy boundaries', () => {
  for (let n = 0; n < 1024; n++) {
    const input = Array.from({length: 5}, (_, i) => 1 + ((n >> (2*i)) & 3))
    let calls = 0
    const batches = [...batchByWeight(input, 5, x => { calls++; return x })]
    assert.equal(calls, input.length)
    assert.deepEqual(batches.flat(), input)
    batches.forEach((batch, i) => {
      const total = batch.reduce((a,b) => a+b, 0)
      assert.ok(total > 0 && total <= 5)
      if (i+1 < batches.length) assert.ok(total + batches[i+1][0] > 5)
    })
  }
})
