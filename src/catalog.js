// Anonymous storefront only. The admin continues to use its own authenticated client.
const origin = process.env.BLACK_BLUE_SUPABASE_URL
const key = process.env.BLACK_BLUE_SUPABASE_KEY
const bucket = 'black-blue-catalog-photos'
const fields = 'sku,name,category,volume,price_cents,description,usage,photo_url,photo_path,photo_fit,photo_position_x,photo_position_y'
function product(p) {
  const image = p.photo_path
    ? new URL('/storage/v1/object/public/' + bucket + '/' + p.photo_path.split('/').map(encodeURIComponent).join('/'), origin).href
    : /^https:\/\//i.test(p.photo_url) ? p.photo_url : ''
  return {
    id:p.sku, name:p.name, category:p.category, volume:p.volume, price:p.price_cents/100,
    description:p.description, usage:p.usage, features:[], image, photoFit:p.photo_fit,
    photoPosition:[p.photo_position_x ?? 50,p.photo_position_y ?? 50].map(v=>v+'%').join(' ')
  }
}
export const cacheKey = origin && key ? 'blackblue-public-v2:' + new URL(origin).host : ''
export async function loadCatalog(signal) {
  if (!cacheKey) return {enabled:false}
  const url = new URL('/rest/v1/black_blue_catalog_products', origin)
  const size = 500, products = []
  for (;;) {
    url.search = new URLSearchParams({select:fields,published:'eq.true',order:'sku.asc',limit:size,offset:products.length})
    const headers = {apikey:key, Prefer:'count=exact'}
    if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key
    const response = await fetch(url, {headers,signal,cache:'no-store'})
    if (!response.ok) throw Error('Catálogo indisponível')
    const page = await response.json()
    const total = Number(response.headers.get('Content-Range')?.split('/')[1])
    products.push(...page.map(product))
    if (!page.length || (Number.isFinite(total) ? products.length>=total : page.length<size)) break
  }
  return { enabled:true,products }
}
