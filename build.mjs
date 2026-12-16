import { copyFile, cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import {createHash} from 'node:crypto'
import {fastModelUrl,fastModelHash} from './src/fast-model.js'

// bg0 0.1.1 uses DOM canvases in only its mask export. Adapt that function
// at build time so the pinned library can run safely inside the dedicated worker.
const workerCanvases={name:'bg0-offscreen-canvas',setup(build){
  build.onLoad({filter:/[\\/]@bg0[\\/]browser[\\/]dist[\\/]image\.js$/},async ({path})=>{
    const source=await readFile(path,'utf8')
    if(!source.includes("document.createElement('canvas')")||!source.includes('output.toBlob'))throw new Error('Revise a adaptação de canvas após atualizar bg0.')
    const contents=source.replaceAll("document.createElement('canvas')",'new OffscreenCanvas(1,1)').replace(/return new Promise\(\(resolve, reject\) => \{\s*output\.toBlob[\s\S]*?\n    \}\);/,"return output.convertToBlob({type:'image/png'});")
    if(contents.includes('output.toBlob'))throw new Error('Não foi possível adaptar a exportação de imagem do bg0.')
    return {contents,loader:'js'}
  })
}}

const env = ['BLACK_BLUE_SUPABASE_URL', 'BLACK_BLUE_SUPABASE_KEY']
const define = Object.fromEntries(env.map(name => ['process.env.' + name, JSON.stringify(process.env[name] || '')]))
if (env.filter(name => process.env[name]).length === 1) throw new Error('Configure a URL e a chave publicável do Supabase juntas.')

await mkdir('dist/admin/ort', { recursive: true })
await mkdir('dist/admin/models', { recursive: true })
async function stageFastModel(){
  try{
    const response=await fetch(fastModelUrl,{signal:AbortSignal.timeout(45000)})
    if(!response.ok)throw new Error('HTTP '+response.status)
    const data=Buffer.from(await response.arrayBuffer())
    if(createHash('sha256').update(data).digest('hex')!==fastModelHash)throw new Error('Hash inválido')
    await writeFile('dist/admin/models/u2netp.onnx',data)
  }catch(error){
    console.warn('O modelo rápido será baixado diretamente pelo navegador:',error.message)
  }
}
await Promise.all([
  stageFastModel(),
  build({
    entryPoints: { 'admin/painel': 'src/admin.js', 'admin/photo-worker': 'src/photo-worker.js', catalogo: 'src/catalog.js', site: 'src/site.js' },
    bundle: true,
    plugins: [workerCanvases],
    minify: true,
    format: 'esm',
    target: 'es2022',
    outdir: 'dist',
    define
  }),
  ...['ort-wasm-simd-threaded.jsep.mjs','ort-wasm-simd-threaded.jsep.wasm'].map(file=>
    copyFile('node_modules/@huggingface/transformers/dist/'+file,'dist/admin/ort/'+file)),
  ...['webp_enc.wasm','webp_enc_simd.wasm'].map(file =>
    copyFile('node_modules/@jsquash/webp/codec/enc/' + file,'dist/admin/' + file)),
  copyFile('index.html', 'dist/index.html'),
  cp('src/loja', 'dist/loja', {recursive:true}),
  ...['index.html', 'painel.css', 'modelo.csv', 'site.html', 'site.css'].map(file => copyFile('admin/' + file, 'dist/admin/' + file))
])

// Import only product photography. The original page
// is a build input. No legacy HTML, scripts or portrait are served.
const source = await readFile('src/midia-original.dat', 'utf8')
const marker = 'window.__blackBlueAssets='
const start = source.indexOf(marker) + marker.length
const assets = JSON.parse(source.slice(start, source.indexOf(';\n', start)))
async function exportMedia(key, destination) {
  const value = assets[key]
  if (!value?.startsWith('data:') || !value.includes(';base64,')) {
    throw new Error('Mídia indisponível: ' + key)
  }
  await writeFile('dist/' + destination, Buffer.from(value.split(';base64,')[1], 'base64'))
}
const samplePhotoIds = [
  'v-floc-500', 'v-mol-500', 'sintra-fast-500', 'blend-spray-500', 'shiny-500',
  'delet-500', 'strike-500', 'prizm-500', 'intense-500', 'izer-500'
]
await mkdir('dist/fotos-amostra', { recursive: true })
await Promise.all([
  ...samplePhotoIds.map(id => exportMedia('assets/products/' + id + '.webp', 'fotos-amostra/' + id + '.webp'))
])

// Preserve the offline demo selection only for builds without a configured catalog.
if (!process.env.BLACK_BLUE_SUPABASE_URL) {
  const from = source.indexOf('const P1=') + 'const P1='.length
  const to = source.indexOf('],Kt=T=>', from) + 1
  const rows = JSON.parse(source.slice(from, to).replace(/([,{])([a-zA-Z]+):/g, '$1"$2":'))
  await mkdir('dist/assets/products', { recursive:true })
  for (const item of rows) {
    if (item.image?.startsWith('data:image/webp;base64,')) {
      const dest = 'assets/products/' + item.id + '.webp'
      await writeFile('dist/' + dest, Buffer.from(item.image.split(',')[1], 'base64'))
      item.image = dest
    } else if (/^assets\/products\/[\w.-]+$/.test(item.image) && assets[item.image]) {
      if (assets[item.image].includes(';base64,')) await exportMedia(item.image, item.image)
      else if (assets[item.image].startsWith('data:image/svg+xml,')) {
        await writeFile('dist/' + item.image, decodeURIComponent(assets[item.image].split(',').slice(1).join(',')))
      }
    }
  }
  await writeFile('dist/amostra.js', 'export default ' + JSON.stringify(rows))
}

