import { createClient } from '@supabase/supabase-js'

export const productsTable = 'black_blue_catalog_products'
export const adminsTable = 'black_blue_catalog_admins'
export const photoBucket = 'black-blue-catalog-photos'

export function getBackend({ admin = false } = {}) {
  if (!process.env.BLACK_BLUE_SUPABASE_URL || !process.env.BLACK_BLUE_SUPABASE_KEY) return null
  return createClient(process.env.BLACK_BLUE_SUPABASE_URL, process.env.BLACK_BLUE_SUPABASE_KEY, {
    auth: {
      storageKey: 'black-blue-catalog-auth',
      persistSession: admin,
      autoRefreshToken: admin,
      detectSessionInUrl: false
    }
  })
}

export async function readProducts(backend, publicOnly = false) {
  const pageSize = 200
  const products = []
  for (let offset = 0; ; offset += pageSize) {
    let query = backend.from(productsTable).select('*').order('sku').range(offset, offset + pageSize - 1)
    if (publicOnly) query = query.eq('published', true)
    const { data, error } = await query
    if (error) throw error
    products.push(...data)
    if (data.length < pageSize) return products
  }
}

export function productPhoto(backend, product) {
  if (product.photo_path) return backend.storage.from(photoBucket).getPublicUrl(product.photo_path).data.publicUrl
  try {
    const photo = new URL(product.photo_url)
    if (photo.protocol === 'https:') return photo.href
  } catch {
    // Produces the catalog's photo fallback.
  }
  return ''
}
