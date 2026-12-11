import { getBackend, productPhoto, readProducts } from './backend.js'

export async function loadCatalog() {
  const backend = getBackend()
  if (!backend) return { enabled: false }
  try {
    const products = await readProducts(backend, true)
    return {
      enabled: true,
      products: products.map(product => ({
        id: product.sku,
        name: product.name,
        category: product.category,
        volume: product.volume,
        price: product.price_cents / 100,
        description: product.description,
        usage: product.usage,
        features: [],
        image: productPhoto(backend, product),
        photoFit: product.photo_fit,
        photoPosition: [product.photo_position_x ?? 50, product.photo_position_y ?? 50].map(value => value + '%').join(' ')
      }))
    }
  } catch (error) {
    console.error('Falha ao carregar o catálogo', error)
    return { enabled: true, products: [], failed: true }
  }
}
