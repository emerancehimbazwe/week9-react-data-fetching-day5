
import api from "./client"

// Fetch a paginated list of products.
export async function fetchProducts({
  limit = 12,
  skip = 0,
  signal,
} = {}) {
  const response = await api.get("/products", {
    params: {
      limit,
      skip,
    },
    signal,
  })

  return response.data
}

// Fetch one product by its ID.
export async function fetchProduct(id, { signal } = {}) {
  const response = await api.get(`/products/${id}`, {
    signal,
  })

  return response.data
}

// Fetch all product categories.
export async function fetchCategories({ signal } = {}) {
  const response = await api.get("/products/categories", {
    signal,
  })

  return response.data
}

// Update a product, including its simulated favourite status.
export async function updateProduct(id, updates) {
  const response = await api.put(`/products/${id}`, updates)

  return response.data
}

// Create a new product.
export async function createProduct(product) {
  const response = await api.post("/products/add", product)

  return response.data
}

// Delete a product by its ID.
export async function deleteProduct(id) {
  const response = await api.delete(`/products/${id}`)

  return response.data
}
