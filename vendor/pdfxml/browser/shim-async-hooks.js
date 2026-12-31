// Browser stand-in for node:async_hooks (only AsyncLocalStorage is used, to carry the resource policy).
export class AsyncLocalStorage {
  #store;
  run(store, fn) { const prev = this.#store; this.#store = store; try { return fn(); } finally { /* async: keep store for the call's lifetime */ this.#store = prev === undefined ? store : prev; } }
  getStore() { return this.#store; }
}
