import { createContext, use, useRef, useSyncExternalStore } from 'react'

import type { ChatService, ChatSnapshot } from '@fubaritico/behaviors'

/** What `<Chat>` hands down to its parts. */
interface ChatContextValue {
  /** The behaviour service — draft, sending, scroll following, announcements and ARIA live there. */
  service: ChatService
}

/**
 * Carries the service INSTANCE, not its state: state travels through the subscription, so a
 * streamed token re-renders the subscribed parts only, never the whole subtree.
 */
export const ChatContext = createContext<ChatContextValue | null>(null)

/**
 * Reads the surrounding `<Chat>`.
 *
 * @returns The service.
 * @throws Error when used outside `<Chat>`.
 */
export function useChatContext(): ChatContextValue {
  const context = use(ChatContext)
  if (!context) {
    throw new Error('Chat compound components must be used within <Chat>')
  }
  return context
}

/**
 * Subscribes to the service's whole snapshot. `getState` is pure and DOM-free, so it doubles as the
 * server snapshot.
 *
 * @param service - The chat service.
 * @returns The current snapshot.
 */
export function useChatSnapshot(service: ChatService): ChatSnapshot {
  return useSyncExternalStore(
    service.subscribe,
    service.getState,
    service.getState
  )
}

/**
 * Subscribes to one slice of the snapshot: the component re-renders only when the slice changes.
 * The selector MUST return a primitive — a fresh object would differ on every read and make React
 * re-render forever.
 *
 * @param service - The chat service.
 * @param select - Picks a primitive out of the snapshot.
 * @returns The selected slice.
 */
export function useChatSelector<T extends string | number | boolean | null>(
  service: ChatService,
  select: (snapshot: ChatSnapshot) => T
): T {
  const read = () => select(service.getState())
  return useSyncExternalStore(service.subscribe, read, read)
}

/**
 * Whether two flat objects hold the same values, key by key.
 *
 * @param a - One object.
 * @param b - The other.
 * @returns `true` when every key has the same value in both.
 */
function shallowEqual<T extends object>(a: T, b: T): boolean {
  const keys = Object.keys(a) as (keyof T)[]
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.is(a[key], b[key]))
  )
}

/**
 * Subscribes to a few fields of the snapshot at once: the component re-renders only when one of
 * them changes (shallow comparison), not on every streamed token.
 *
 * @param service - The chat service.
 * @param select - Picks a flat object of fields out of the snapshot.
 * @returns The selected fields — the same reference while they hold the same values.
 */
export function useChatSlice<T extends object>(
  service: ChatService,
  select: (snapshot: ChatSnapshot) => T
): T {
  // The last slice returned: handed back while the values are unchanged, so React sees no change.
  // Written from `getSnapshot`, during render — idempotent (same input, same result), the pattern of
  // React's own `useSyncExternalStoreWithSelector`.
  const cache = useRef<T | null>(null)
  const read = () => {
    const next = select(service.getState())
    if (cache.current && shallowEqual(cache.current, next)) return cache.current
    cache.current = next
    return next
  }
  return useSyncExternalStore(service.subscribe, read, read)
}
