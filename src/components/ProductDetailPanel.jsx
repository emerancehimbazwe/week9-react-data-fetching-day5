
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { productDetailOptions } from "../queries/day5QueryOptions"

function findCachedProduct(queryClient, id) {
  const queries = queryClient.getQueryCache().findAll({
    queryKey: ["products"],
  })

  for (const query of queries) {
    const data = query.state.data

    const products = data?.products ??
      data?.pages?.flatMap((page) => page.products ?? []) ??
      []

    const product = products.find((item) => item.id === id)

    if (product) {
      return {
        product,
        updatedAt: query.state.dataUpdatedAt,
      }
    }
  }

  return null
}

export default function ProductDetailPanel({ productId, onClose }) {
  const queryClient = useQueryClient()

  const productQuery = useQuery({
    ...productDetailOptions(productId),

    initialData: () =>
      findCachedProduct(queryClient, productId)?.product,

    initialDataUpdatedAt: () =>
      findCachedProduct(queryClient, productId)?.updatedAt,
  })

  if (productQuery.isPending) {
    return (
      <p className="mt-6 text-center text-gray-600" role="status">
        Loading product details...
      </p>
    )
  }

  if (productQuery.isError && !productQuery.data) {
    return (
      <div
        role="alert"
        className="mt-6 rounded-lg bg-red-50 p-4 text-red-700"
      >
        <p>Could not load product details.</p>

        <button
          type="button"
          onClick={() => productQuery.refetch()}
          className="mt-2 underline"
        >
          Retry
        </button>
      </div>
    )
  }

  const product = productQuery.data

  return (
    <section className="mt-8 rounded-xl border bg-white p-6 shadow">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-900">
          Product Details
        </h2>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border px-4 py-2 hover:bg-gray-100"
        >
          Close
        </button>
      </div>

      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <img
          src={product.thumbnail || "https://placehold.co/300x200"}
          alt={product.title}
          className="h-64 w-full rounded-lg bg-gray-50 object-contain"
        />

        <div>
          <h3 className="text-lg font-bold text-gray-900">
            {product.title}
          </h3>

          <p className="mt-2 font-bold text-green-700">
            ${product.price}
          </p>

          <p className="mt-3 text-gray-600">
            {product.description}
          </p>

          <p className="mt-3 text-sm text-gray-500">
            Category: {product.category}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Rating: {product.rating ?? "Not available"}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Brand: {product.brand || "Not available"}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Stock: {product.stock ?? "Not available"}
          </p>
        </div>
      </div>

      {productQuery.isFetching && (
        <p className="mt-4 text-sm text-gray-500" role="status">
          Updating product information...
        </p>
      )}

      {productQuery.isError && productQuery.data && (
        <p className="mt-4 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800" role="alert">
          Could not refresh product information. Showing cached data.
        </p>
      )}
    </section>
  )
}
