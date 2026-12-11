import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'

const env = ['BLACK_BLUE_SUPABASE_URL', 'BLACK_BLUE_SUPABASE_KEY']
const define = Object.fromEntries(env.map(name => ['process.env.' + name, JSON.stringify(process.env[name] || '')]))
if (env.filter(name => process.env[name]).length === 1) throw new Error('Configure a URL e a chave publicável do Supabase juntas.')

await mkdir('dist/admin', { recursive: true })
await Promise.all([
  build({
    entryPoints: { 'admin/painel': 'src/admin.js', catalogo: 'src/catalog.js' },
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'es2022',
    outdir: 'dist',
    define
  }),
  copyFile('src/product-photos.css', 'dist/fotos-produtos.css'),
  ...['index.html', 'painel.css', 'modelo.csv'].map(file => copyFile('admin/' + file, 'dist/admin/' + file))
])

const index = await readFile('index.html', 'utf8')
const samplePhotoIds = [
  'v-floc-500', 'v-mol-500', 'sintra-fast-500', 'blend-spray-500', 'shiny-500',
  'delet-500', 'strike-500', 'prizm-500', 'intense-500', 'izer-500'
]
const assetsStart = index.indexOf('window.__blackBlueAssets=') + 'window.__blackBlueAssets='.length
const assetsEnd = index.indexOf(';\n', assetsStart)
const assets = JSON.parse(index.slice(assetsStart, assetsEnd))
await mkdir('dist/fotos-amostra', { recursive: true })
await Promise.all(samplePhotoIds.map(id => {
  const photo = assets['assets/products/' + id + '.webp']
  const prefix = 'data:image/webp;base64,'
  if (!photo?.startsWith(prefix)) throw new Error('Foto de amostra indisponível: ' + id)
  return writeFile('dist/fotos-amostra/' + id + '.webp', Buffer.from(photo.slice(prefix.length), 'base64'))
}))
function replaceOnce(html, needle, replacement) {
  const offset = html.indexOf(needle)
  if (offset < 0 || html.indexOf(needle, offset + needle.length) >= 0) {
    throw new Error('A vitrine mudou. Revise a integração para ' + needle)
  }
  return html.replace(needle, () => replacement)
}

let storefront = replaceOnce(index, '<script type="module">(function()', '<script type="module">import { loadCatalog } from "./catalogo.js"; (function()')
storefront = replaceOnce(storefront, '</head>', '<link rel="stylesheet" href="./fotos-produtos.css"></head>')
storefront = replaceOnce(storefront, 'const Ie=P1,vu=', 'const blackBlueCatalog=await loadCatalog(),Ie=blackBlueCatalog.enabled?blackBlueCatalog.products:P1,vu=')
const categoryList = /Ki=\["Todos os produtos"[^\]]+\]/
const originalCategories = storefront.match(categoryList)?.[0]
if (!originalCategories) throw new Error('A lista de categorias da vitrine mudou.')
storefront = replaceOnce(storefront, originalCategories, 'Ki=blackBlueCatalog.enabled?["Todos os produtos",...new Set(Ie.map(product=>product.category))]:' + originalCategories.slice(3))
storefront = replaceOnce(storefront, 'return!T.image||U?c.jsxs("div",{className:"photo-error bb-art"', 'return!T.image||U?blackBlueCatalog.enabled?c.jsx("div",{className:"photo-error",children:"Foto indisponível"}):c.jsxs("div",{className:"photo-error bb-art"')
storefront = replaceOnce(storefront, 'className:"product-photo",children:[', 'className:"product-photo","data-photo-fit":S.photoFit,style:{"--photo-position":S.photoPosition},children:[')
storefront = replaceOnce(storefront, 'c.jsx("div",{className:"product-grid",children:zl.slice', 'zl.some(product=>product.id.startsWith("AMOSTRA-"))&&c.jsx("p",{className:"subtle demo-prices",children:"Produtos com selo Amostra têm preços ilustrativos."}),c.jsx("div",{className:"product-grid",children:zl.slice')
storefront = replaceOnce(storefront, 'c.jsx("span",{className:"eyebrow",children:S.category}),c.jsx("h3"', 'c.jsx("span",{className:"eyebrow",children:S.category}),S.id.startsWith("AMOSTRA-")&&c.jsx("span",{className:"sample-product-label",children:"Amostra"}),c.jsx("h3"')
storefront = replaceOnce(storefront, 'className:"product-grid",children:zl.slice', 'className:zl.length===1?"product-grid product-grid--single":"product-grid",children:zl.slice')
storefront = replaceOnce(storefront, 'children:[zl.length," produtos ",', 'children:[zl.length,zl.length===1?" produto ":" produtos ",')
storefront = replaceOnce(storefront, 'c.jsx("p",{children:S.description}),c.jsxs("div",{className:"price-row"', 'S.description?.trim()&&c.jsx("p",{children:S.description}),c.jsxs("div",{className:"price-row"')
storefront = storefront.replaceAll('children:"Preço demonstrativo"', 'children:blackBlueCatalog.enabled?"Preço":"Preço demonstrativo"')
storefront = storefront.replaceAll('children:"PREÇOS ILUSTRATIVOS"', 'children:blackBlueCatalog.enabled?"CATÁLOGO BLACK BLUE":"PREÇOS ILUSTRATIVOS"')
storefront = replaceOnce(storefront, 'Vo="Catálogo demonstrativo.', 'Vo=blackBlueCatalog.enabled?"Preços e disponibilidade sujeitos à confirmação no orçamento.":"Catálogo demonstrativo.')
storefront = replaceOnce(storefront, 'render(c.jsx(ey,{}));', 'render(c.jsx(ey,{})); if(blackBlueCatalog.failed){const node=document.createElement("div");node.textContent="O catálogo está temporariamente indisponível. Atualize a página para tentar novamente.";node.setAttribute("role","status");node.style.cssText="position:fixed;bottom:12px;left:12px;right:12px;z-index:9999;padding:12px;background:#142644;color:white";document.body.append(node);}')
await writeFile('dist/index.html', storefront)
