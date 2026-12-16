
# Day 5 — Caching, Refetching and Stale Data

## 1. TanStack Query Cache Defaults

| Setting | Value |
|---|---|
| staleTime | 1 minute |
| gcTime | 5 minutes |
| retry | 2 |
| refetchOnWindowFocus | true |
| refetchOnReconnect | true |
| refetchOnMount | true |

## 2. Query Freshness Policy

| Query | staleTime | gcTime |
|---|---:|---:|
| Product lists | 2 minutes | 30 minutes |
| Product details | 5 minutes | 30 minutes |
| Categories | 60 minutes | 24 hours |
| Order status | 0 seconds | 5 minutes |

## 3. Query Lifecycle

1. Fresh: cached data is considered current.
2. Stale: cached data remains available but can be refetched.
3. Inactive: no component is using the query.
4. Garbage collected: inactive cached data is removed after gcTime.

## 4. Automatic Refetching

The application configures:

- Refetch on component mount.
- Refetch when the browser window receives focus.
- Refetch after network reconnection.
- Order status polling every five seconds.
- Polling stops when the order reaches delivered.

## 5. Query Keys and Query Options

Query keys identify cached data.

The application uses query-key factories and queryOptions for product lists, product details, and categories.

## 6. Optimistic Favourite Updates

When a user changes a favourite:

1. The cached product list and detail data are updated immediately.
2. Previous cache values are saved.
3. If the API request fails, the previous cache values are restored.
4. On settlement, related queries are invalidated.
5. Successful updates are reapplied because DummyJSON simulates product updates rather than permanently saving them.

## 7. Initial Data

Product details use initialData from an existing cached product list when available.

This allows details to appear immediately while fresh data is requested in the background.

## 8. HTTP and Browser Caching

Caching can also occur outside TanStack Query:

- Browser memory cache.
- Browser disk cache.
- HTTP Cache-Control response headers.
- Content delivery network (CDN) caches.
- Service worker caches.

These caching layers operate independently of the React Query cache.

## 9. Cache Persistence

Persisting a query cache can preserve selected cached data across page reloads. It requires a persistence provider or persister and an appropriate storage mechanism.

## 10. Important Difference

- staleTime controls how long cached data remains fresh.
- gcTime controls how long inactive cached data remains in memory.
- invalidateQueries marks matching data stale and can trigger refetching.
- setQueryData updates cached data directly.
- Optimistic updates show changes before the server confirms them.
