
import { useEffect, useRef, useState } from "react"
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { fetchProducts } from "./api/products"
import ProductGridSkeleton from "./components/ProductGridSkeleton"
import OrderStatusWidget from "./components/OrderStatusWidget"
import ProductDetailPanel from "./components/ProductDetailPanel"
import useInView from "./hooks/useInView"
import useToggleFavourite from "./hooks/useToggleFavourite"

import {
  productListOptions,
  categoryOptions,
} from "./queries/day5QueryOptions"

const PAGE_SIZE = 12

const numberedKeys = {
  list: (page) => ["products", "numbered", { page, limit: PAGE_SIZE }],
}

const infiniteKeys = {
  loadMore: ["products", "load-more", { limit: PAGE_SIZE }],
  automatic: ["products", "infinite-scroll", { limit: PAGE_SIZE }],
}

function ProductCard({ product, onSelect }) {
  const favouriteMutation = useToggleFavourite()
  const isFavourite = Boolean(product.isFavourite)

  function toggleFavourite() {
    favouriteMutation.mutate({
      id: product.id,
      isFavourite: !isFavourite,
    })
  }

  return (
    <article className="relative rounded-xl bg-white p-4 shadow transition hover:-translate-y-1 hover:shadow-lg">
      <button
        type="button"
        onClick={toggleFavourite}
        disabled={favouriteMutation.isPending}
        aria-pressed={isFavourite}
        aria-label={
          isFavourite
            ? `Remove ${product.title} from favourites`
            : `Add ${product.title} to favourites`
        }
        className="absolute right-5 top-5 z-10 rounded-full bg-white px-3 py-2 text-2xl shadow hover:bg-red-50 disabled:opacity-50"
      >
        <span className={isFavourite ? "text-red-600" : "text-gray-400"}>
          {isFavourite ? "♥" : "♡"}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelect(product.id)}
        className="block w-full text-left"
        aria-label={`View details for ${product.title}`}
      >
        <img
          src={product.thumbnail || "https://placehold.co/300x200"}
          alt={product.title}
          loading="lazy"
          className="mb-3 h-44 w-full object-contain"
        />

        <h3 className="font-semibold text-gray-800">
          {product.title}
        </h3>

        <p className="mt-2 font-bold text-green-700">
          ${product.price}
        </p>

        <p className="mt-1 text-sm text-gray-500">
          {product.category}
        </p>

        <span className="mt-3 inline-block text-sm font-semibold text-indigo-600">
          View Details
        </span>
      </button>

      {favouriteMutation.isError && (
        <p className="mt-2 text-xs text-red-600" role="alert">
          Favourite update failed. Please try again.
        </p>
      )}
    </article>
  )
}

function ProductGrid({ products, onSelect }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

function LoadingState() {
  return (
    <div>
      <ProductGridSkeleton />
      <p className="mt-4 text-center text-gray-600" role="status">
        Loading products...
      </p>
    </div>
  )
}

function ErrorState({ error, onRetry }) {
  return (
    <div className="rounded-lg bg-red-50 p-6 text-center" role="alert">
      <h2 className="font-semibold text-red-800">
        Could not load products
      </h2>

      <p className="mt-2 text-red-700">
        {error?.message || "Something went wrong."}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-white"
        >
          Retry
        </button>
      )}
    </div>
  )
}

function getPageNumbers(current, total) {
  const pages = new Set([
    1,
    total,
    current - 1,
    current,
    current + 1,
  ])

  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b)

  const result = []

  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) {
      result.push("…")
    }

    result.push(page)
  })

  return result
}

function Pagination({ page, totalPages, onPageChange, disabled }) {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1 || disabled}
        aria-label="Previous page"
        className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
      >
        Previous
      </button>

      {getPageNumbers(page, totalPages).map((number, index) =>
        number === "…" ? (
          <span key={`gap-${index}`} className="px-2 text-gray-500">
            …
          </span>
        ) : (
          <button
            key={number}
            type="button"
            onClick={() => onPageChange(number)}
            disabled={disabled}
            aria-current={number === page ? "page" : undefined}
            className={`rounded-lg px-3 py-2 ${
              number === page
                ? "bg-indigo-600 text-white"
                : "border bg-white text-gray-800 hover:bg-gray-100"
            }`}
          >
            {number}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages || disabled}
        aria-label="Next page"
        className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  )
}

function getInitialPage() {
  const value = Number(
    new URLSearchParams(window.location.search).get("page"),
  )

  return Number.isInteger(value) && value > 0 ? value : 1
}

function NumberedPagination({ onSelect }) {
  const [page, setPage] = useState(getInitialPage)
  const queryClient = useQueryClient()
  const headingRef = useRef(null)
  const previousPage = useRef(page)

  useEffect(() => {
    function handlePopState() {
      setPage(getInitialPage())
    }

    window.addEventListener("popstate", handlePopState)

    return () => {
      window.removeEventListener("popstate", handlePopState)
    }
  }, [])

  useEffect(() => {
    if (previousPage.current !== page) {
      headingRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })

      headingRef.current?.focus({ preventScroll: true })
      previousPage.current = page
    }
  }, [page])

  const productsQuery = useQuery({
    ...productListOptions(
      PAGE_SIZE,
      (page - 1) * PAGE_SIZE,
    ),
    queryKey: numberedKeys.list(page),
    placeholderData: keepPreviousData,
  })

  const data = productsQuery.data
  const products = data?.products ?? []
  const total = data?.total ?? 0
  const totalPages = Math.ceil(total / PAGE_SIZE)

  useEffect(() => {
    if (
      data &&
      !productsQuery.isPlaceholderData &&
      page < totalPages
    ) {
      queryClient.prefetchQuery({
        ...productListOptions(
          PAGE_SIZE,
          page * PAGE_SIZE,
        ),
        queryKey: numberedKeys.list(page + 1),
      })
    }
  }, [
    data,
    page,
    totalPages,
    productsQuery.isPlaceholderData,
    queryClient,
  ])

  function changePage(nextPage) {
    if (
      nextPage < 1 ||
      (totalPages > 0 && nextPage > totalPages) ||
      nextPage === page
    ) {
      return
    }

    const url = new URL(window.location.href)
    url.searchParams.set("page", String(nextPage))

    window.history.pushState(null, "", url)
    setPage(nextPage)
  }

  if (productsQuery.isPending) return <LoadingState />

  if (productsQuery.isError && !data) {
    return (
      <ErrorState
        error={productsQuery.error}
        onRetry={productsQuery.refetch}
      />
    )
  }

  if (products.length === 0) {
    return (
      <p className="rounded-lg bg-white p-8 text-center">
        No products found.
      </p>
    )
  }

  const firstItem = (page - 1) * PAGE_SIZE + 1
  const lastItem = Math.min(page * PAGE_SIZE, total)

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold outline-none"
        >
          Numbered Pagination
        </h2>

        <p className="text-sm text-gray-600">
          Showing {firstItem}–{lastItem} of {total} products
        </p>
      </div>

      {productsQuery.isError && (
        <p className="mb-4 rounded bg-yellow-50 p-3 text-yellow-800" role="alert">
          Refresh failed. Showing previously loaded products.
        </p>
      )}

      <div
        className={`transition-opacity duration-200 ${
          productsQuery.isPlaceholderData ? "opacity-50" : "opacity-100"
        }`}
        aria-busy={productsQuery.isFetching}
      >
        <ProductGrid products={products} onSelect={onSelect} />
      </div>

      {productsQuery.isFetching && (
        <p className="mt-3 text-center text-sm text-gray-500" role="status">
          Loading the selected page...
        </p>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={changePage}
        disabled={productsQuery.isPlaceholderData}
      />
    </section>
  )
}

function useInfiniteProducts(queryKey) {
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      fetchProducts({
        limit: PAGE_SIZE,
        skip: pageParam,
        signal,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const nextOffset = lastPage.skip + lastPage.limit

      return nextOffset < lastPage.total
        ? nextOffset
        : undefined
    },
    staleTime: 2 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  })
}

function LoadMoreProducts({ onSelect }) {
  const productsQuery = useInfiniteProducts(infiniteKeys.loadMore)

  if (productsQuery.isPending) return <LoadingState />

  if (productsQuery.isError) {
    return (
      <ErrorState
        error={productsQuery.error}
        onRetry={productsQuery.refetch}
      />
    )
  }

  const products = productsQuery.data.pages.flatMap(
    (page) => page.products,
  )

  const total = productsQuery.data.pages[0]?.total ?? 0

  return (
    <section>
      <h2 className="mb-5 text-xl font-bold">
        Load More
      </h2>

      <p className="mb-5 text-sm text-gray-600" aria-live="polite">
        Loaded {products.length} of {total} products
      </p>

      <ProductGrid products={products} onSelect={onSelect} />

      <div className="mt-8 text-center">
        {productsQuery.hasNextPage ? (
          <button
            type="button"
            onClick={() => productsQuery.fetchNextPage()}
            disabled={productsQuery.isFetchingNextPage}
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {productsQuery.isFetchingNextPage
              ? "Loading more..."
              : "Load More Products"}
          </button>
        ) : (
          <p className="font-medium text-gray-600" role="status">
            You've seen all {products.length} products.
          </p>
        )}
      </div>

      {productsQuery.isFetchNextPageError && (
        <div className="mt-4 text-center" role="alert">
          <p className="text-red-700">Could not load more products.</p>
          <button
            type="button"
            onClick={() => productsQuery.fetchNextPage()}
            className="mt-2 rounded bg-red-700 px-4 py-2 text-white"
          >
            Retry
          </button>
        </div>
      )}
    </section>
  )
}

function InfiniteScrollProducts({ onSelect }) {
  const productsQuery = useInfiniteProducts(infiniteKeys.automatic)
  const [sentinelRef, inView] = useInView("400px")

  useEffect(() => {
    if (
      inView &&
      productsQuery.hasNextPage &&
      !productsQuery.isFetchingNextPage
    ) {
      productsQuery.fetchNextPage()
    }
  }, [
    inView,
    productsQuery.hasNextPage,
    productsQuery.isFetchingNextPage,
    productsQuery.fetchNextPage,
  ])

  if (productsQuery.isPending) return <LoadingState />

  if (productsQuery.isError) {
    return (
      <ErrorState
        error={productsQuery.error}
        onRetry={productsQuery.refetch}
      />
    )
  }

  const products = productsQuery.data.pages.flatMap(
    (page) => page.products,
  )

  const total = productsQuery.data.pages[0]?.total ?? 0

  return (
    <section>
      <h2 className="mb-5 text-xl font-bold">
        Infinite Scroll
      </h2>

      <p className="mb-5 text-sm text-gray-600" aria-live="polite">
        Loaded {products.length} of {total} products
      </p>

      <ProductGrid products={products} onSelect={onSelect} />

      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="h-8"
      />

      {productsQuery.isFetchingNextPage && (
        <p className="my-5 text-center text-gray-600" role="status">
          Loading more products...
        </p>
      )}

      {productsQuery.isFetchNextPageError && (
        <p className="my-4 text-center text-red-700" role="alert">
          Could not load the next group of products.
        </p>
      )}

      <div className="mt-5 text-center">
        {productsQuery.hasNextPage ? (
          <button
            type="button"
            onClick={() => productsQuery.fetchNextPage()}
            disabled={productsQuery.isFetchingNextPage}
            className="rounded-lg border border-indigo-600 px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
          >
            {productsQuery.isFetchingNextPage
              ? "Loading..."
              : "Load More Products"}
          </button>
        ) : (
          <p className="font-medium text-gray-600" role="status">
            That's everything! You've seen all {products.length} products.
          </p>
        )}
      </div>
    </section>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState("numbered")
  const [selectedProductId, setSelectedProductId] = useState(null)

  const categoriesQuery = useQuery(categoryOptions())

  const tabs = [
    { id: "numbered", label: "Numbered Pagination" },
    { id: "load-more", label: "Load More" },
    { id: "infinite", label: "Infinite Scroll" },
  ]

  function selectProduct(id) {
    setSelectedProductId(id)
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-600">
            Week 9 · Day 5
          </p>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Caching, Refetching & Stale Data
          </h1>

          <p className="mt-3 text-gray-600">
            Explore product browsing, cached data, optimistic favourites,
            and automatic updates.
          </p>

          {categoriesQuery.data && (
            <p className="mt-2 text-sm text-gray-500">
              {categoriesQuery.data.length} product categories available
            </p>
          )}
        </header>

        <div className="mb-8">
          <OrderStatusWidget />
        </div>

        <nav
          aria-label="Product browsing patterns"
          className="mb-8 flex flex-wrap justify-center gap-2"
          role="tablist"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                setSelectedProductId(null)
              }}
              className={`rounded-lg px-4 py-3 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow"
                  : "bg-white text-gray-700 hover:bg-indigo-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="rounded-xl bg-white p-4 shadow sm:p-6">
          {activeTab === "numbered" && (
            <NumberedPagination onSelect={selectProduct} />
          )}

          {activeTab === "load-more" && (
            <LoadMoreProducts onSelect={selectProduct} />
          )}

          {activeTab === "infinite" && (
            <InfiniteScrollProducts onSelect={selectProduct} />
          )}

          {selectedProductId !== null && (
            <ProductDetailPanel
              productId={selectedProductId}
              onClose={() => setSelectedProductId(null)}
            />
          )}
        </div>

        <footer className="mt-8 text-center text-sm text-gray-500">
          Built with React, TanStack Query v5, and the DummyJSON API.
        </footer>
      </div>
    </main>
  )
}

export default App
