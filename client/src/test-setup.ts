import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Node 26 exposes localStorage as undefined (experimental, requires --localstorage-file).
// Override it so tests can use it, since the browser environment can't reassign
// the non-configurable Node global.
const _store: Record<string, string> = {}
vi.stubGlobal('localStorage', {
  getItem:    (k: string): string | null  => k in _store ? (_store[k] as string) : null,
  setItem:    (k: string, v: string): void => { _store[k] = String(v) },
  removeItem: (k: string): void           => { delete _store[k] },
  clear:      (): void                    => { for (const k in _store) delete _store[k] },
  get length(): number                     { return Object.keys(_store).length },
  key:        (n: number): string | null  => Object.keys(_store)[n] ?? null,
})
