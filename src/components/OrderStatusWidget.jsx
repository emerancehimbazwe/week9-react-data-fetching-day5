
import { useQuery } from "@tanstack/react-query"

const orderKey = ["day5", "order-status", 1001]

async function fetchOrderStatus() {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const current = Number(
    sessionStorage.getItem("day5-order-progress") || 0,
  )

  const next = Math.min(current + 1, 4)

  sessionStorage.setItem("day5-order-progress", String(next))

  const statuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
  ]

  return {
    orderId: 1001,
    status: statuses[next],
    updatedAt: new Date().toLocaleTimeString(),
  }
}

export default function OrderStatusWidget() {
  const orderQuery = useQuery({
    queryKey: orderKey,
    queryFn: fetchOrderStatus,
    staleTime: 0,
    gcTime: 5 * 60 * 1000,
    refetchInterval: (query) =>
      query.state.data?.status === "delivered" ? false : 5000,
    refetchIntervalInBackground: false,
  })

  if (orderQuery.isPending) {
    return (
      <p className="text-gray-600" role="status">
        Checking order status...
      </p>
    )
  }

  if (orderQuery.isError) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-700">
        Could not load order status.
        <button
          type="button"
          onClick={() => orderQuery.refetch()}
          className="ml-3 underline"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <section className="rounded-xl border bg-white p-5 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900">
        Order Status
      </h3>

      <p className="mt-2 text-sm text-gray-600">
        Order #{orderQuery.data.orderId}
      </p>

      <p className="mt-3 text-xl font-semibold capitalize text-indigo-700">
        {orderQuery.data.status}
      </p>

      <p className="mt-2 text-xs text-gray-500">
        Last updated: {orderQuery.data.updatedAt}
      </p>

      <p className="mt-3 text-sm text-gray-600" role="status">
        {orderQuery.data.status === "delivered"
          ? "Order delivered. Automatic polling stopped."
          : "Checking for updates every 5 seconds..."}
      </p>
    </section>
  )
}
