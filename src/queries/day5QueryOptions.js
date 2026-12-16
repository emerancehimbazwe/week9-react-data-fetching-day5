
import { queryOptions } from "@tanstack/react-query"
import {
  fetchProducts,
  fetchProduct,
  fetchCategories,
} from "../api/products"

export const day5QueryKeys = {
  all: ["day5-products"],

  lists: () => [...day5QueryKeys.all, "list"],
  list: (limit = 12, skip = 0) => [
    ...day5QueryKeys.lists(),
    { limit, skip },
  ],

  details: () => [...day5QueryKeys.all, "detail"],
  detail: (id) => [...day5QueryKeys.details(), id],

  categories: () => ["categories"],
}

export const productListOptions = (limit = 12, skip = 0) =>
  queryOptions({
    queryKey: day5QueryKeys.list(limit, skip),
    queryFn: ({ signal }) =>
      fetchProducts({ limit, skip, signal }),
    staleTime: 2 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  })

export const productDetailOptions = (id) =>
  queryOptions({
    queryKey: day5QueryKeys.detail(id),
    queryFn: ({ signal }) => fetchProduct(id, { signal }),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  })

export const categoryOptions = () =>
  queryOptions({
    queryKey: day5QueryKeys.categories(),
    queryFn: ({ signal }) => fetchCategories({ signal }),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  })
