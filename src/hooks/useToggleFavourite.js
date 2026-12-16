
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { updateProduct } from "../api/products"

function updateFavourite(data, id, isFavourite) {
  if (!data) return data

  // Product detail cache
  if (data.id === id) {
    return { ...data, isFavourite }
  }

  // Normal product list cache
  if (Array.isArray(data.products)) {
    return {
      ...data,
      products: data.products.map((product) =>
        product.id === id ? { ...product, isFavourite } : product,
      ),
    }
  }

  // Infinite query cache
  if (Array.isArray(data.pages)) {
    return {
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        products: page.products.map((product) =>
          product.id === id ? { ...product, isFavourite } : product,
        ),
      })),
    }
  }

  return data
}

export default function useToggleFavourite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, isFavourite }) =>
      updateProduct(id, { isFavourite }),

    onMutate: async ({ id, isFavourite }) => {
      await queryClient.cancelQueries({ queryKey: ["products"] })
      await queryClient.cancelQueries({ queryKey: ["day5-products"] })

      const previousProducts = queryClient.getQueriesData({
        queryKey: ["products"],
      })

      const previousDay5Products = queryClient.getQueriesData({
        queryKey: ["day5-products"],
      })

      queryClient.setQueriesData(
        { queryKey: ["products"] },
        (old) => updateFavourite(old, id, isFavourite),
      )

      queryClient.setQueriesData(
        { queryKey: ["day5-products"] },
        (old) => updateFavourite(old, id, isFavourite),
      )

      return {
        previousProducts,
        previousDay5Products,
      }
    },

    onError: (_error, _variables, context) => {
      context?.previousProducts?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })

      context?.previousDay5Products?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
    },

    onSettled: async (_data, _error, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["products"],
      })

      await queryClient.invalidateQueries({
        queryKey: ["day5-products"],
      })

      // DummyJSON simulates updates but does not permanently save them.
      // Reapply the favourite state after refetching.
      if (!_error) {
        const { id, isFavourite } = variables

        queryClient.setQueriesData(
          { queryKey: ["products"] },
          (old) => updateFavourite(old, id, isFavourite),
        )

        queryClient.setQueriesData(
          { queryKey: ["day5-products"] },
          (old) => updateFavourite(old, id, isFavourite),
        )
      }
    },
  })
}
