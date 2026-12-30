/** Yield the first record for each distinct key, using Set equality. */
export declare function uniqueBy<T, K>(items: Iterable<T>, keyOf: (item: T) => K): Generator<T, void, unknown>
/** Yield fresh arrays of up to limit items, preserving order. */
export declare function chunk<T>(items: Iterable<T>, limit: number): Generator<T[], void, unknown>
/** Greedy ordered batches. Each weight must be a positive safe integer <= limit. */
export declare function batchByWeight<T>(items: Iterable<T>, limit: number, weightOf: (item: T) => number): Generator<T[], void, unknown>
