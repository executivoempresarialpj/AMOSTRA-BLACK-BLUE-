import { webp } from './webp.js'
let backend
const table = 'black_blue_site_settings'
const bucket = 'black-blue-site-media'
const $ = id => document.getElementById(id)
const form = $('site-form')
const message = $('site-message')
const submitMessage = $('save-status')
const imageSlots = new Set(['logo','heroDesktop','heroMobile','heroSecondary','aboutImage','category_lavagem','category_pintura','category_interior','category_pneus','category_vidros','category_plasticos'])
let content = { copy: {}, appearance: {}, media: {} }
let authorized = false

function status(text, bad = false, el = message) {
  el.textContent = text
  el.style.color = bad ? '#ffb7b7' : ''
  el.hidden = !text
}
function mediaUrl(path) {
  return path ? backend.storage.from(bucket).getPublicUrl(path).data.publicUrl : ''
}
function preview(slot, path) {
  const target = document.querySelector('[data-preview="' + slot + '"]')
  target.replaceChildren()
  if (!path) { target.textContent = 'Nenhum arquivo personalizado'; return }
  const url = path.startsWith('blob:') ? path : mediaUrl(path)
  const element = imageSlots.has(slot) ? document.createElement('img') : document.createElement('video')
  element.src = url
  if (element.tagName === 'VIDEO') { element.controls = true; element.preload = 'metadata' }
  target.append(element)
}
function fill() {
  for (const el of form.querySelectorAll('[data-scope]')) {
    const saved = content[el.dataset.scope]?.[el.name]
    if (saved !== undefined && saved !== null) el.value = saved
  }
  for (const el of form.querySelectorAll('[data-media]')) preview(el.dataset.media, content.media?.[el.dataset.media])
}
let loading = false
export async function openSite(client) {
  if (authorized || loading) return
  backend = client
  loading = true
  $('retry-site').hidden = true
  status('Carregando configurações…')
  try {
    const { data, error } = await backend.from(table).select('content').eq('id',1).single()
    if (error) throw error
    content = { copy: data.content?.copy || {}, appearance: data.content?.appearance || {}, media: data.content?.media || {} }
    fill()
    authorized = true
    form.hidden = false
    status('')
  } catch {
    status('Não foi possível abrir as configurações do site.', true)
    $('retry-site').hidden = false
  } finally { loading = false }
}
async function optimizeImage(file,slot) {
  if (file.size > 40 * 1024 * 1024) throw new Error('Envie imagens de até 40 MB.')
  let bitmap
  try { bitmap = await createImageBitmap(file) } catch { throw new Error('Imagem inválida. Use JPG, PNG ou WebP.') }
  try {
    const [w,h] = ({
      heroDesktop:[1920,1080], heroMobile:[1080,1920], heroSecondary:[1920,1080],
      logo:[800,800], aboutImage:[1440,1080]
    })[slot] || [960,720]
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    const fit = Math.min(w/bitmap.width,h/bitmap.height)
    const fill = Math.max(w/bitmap.width,h/bitmap.height)
    function draw(scale) {
      const width=bitmap.width*scale, height=bitmap.height*scale
      ctx.drawImage(bitmap,(w-width)/2,(h-height)/2,width,height)
    }
    if (slot === 'logo') {
      draw(fit*.7) // keep rectangular marks within the circular frame
    } else if (fill/fit < 1.04) {
      draw(fill)
    } else {
      // Extend the background without stretching or cropping the original.
      ctx.fillStyle='#0b1425'
      ctx.fillRect(0,0,w,h)
      ctx.save()
      ctx.globalAlpha=.48
      if ('filter' in ctx) {
        ctx.filter='blur(36px)'
        draw(fill*1.18)
      } else {
        const small=document.createElement('canvas')
        small.width=12; small.height=12
        small.getContext('2d').drawImage(bitmap,0,0,12,12)
        ctx.drawImage(small,0,0,w,h)
      }
      ctx.restore()
      draw(fit)
    }
    const result = await webp(canvas,.84)
    if (!result || result.type !== "image/webp" || result.size > 5.6*1024*1024) throw new Error('Não foi possível otimizar a imagem.')
    return result
  } finally { bitmap.close() }
}
const cache = new WeakMap()
function adjusted(file,slot) {
  if (!imageSlots.has(slot)) return Promise.resolve(file)
  if (!cache.has(file)) cache.set(file,new Map())
  const versions=cache.get(file)
  if (!versions.has(slot)) versions.set(slot,optimizeImage(file,slot))
  return versions.get(slot)
}
function pendingMedia() {
  const entries = new Map()
  for (const input of form.querySelectorAll('[data-media]')) {
    if (input.files.length) entries.set(input.dataset.media,input.files[0])
  }
  for (const [source,target] of [['heroDesktop','heroMobile'],['heroMobile','heroDesktop']]) {
    if (entries.has(source) && !entries.has(target) && (!content.media[target] || content.media[target].endsWith('-auto.webp')) &&
        !form.querySelector('[data-clear="'+target+'"]').checked) entries.set(target,entries.get(source))
  }
  return entries
}
async function upload(slot,file) {
  const isImage = imageSlots.has(slot)
  if (!isImage && (file.type !== 'video/mp4' || file.size > 45*1024*1024)) {
    throw new Error('O vídeo deve ser MP4 com no máximo 45 MB.')
  }
  if (isImage && !['image/png','image/jpeg','image/webp'].includes(file.type)) {
    throw new Error('A imagem deve ser JPG, PNG ou WebP.')
  }
  const upload = await adjusted(file,slot)
  const generated = isImage && !form.querySelector('[data-media="'+slot+'"]').files.length
  const path = 'site/' + slot + '/' + crypto.randomUUID() + (isImage ? (generated ? '-auto.webp' : '.webp') : '.mp4')
  const { error } = await backend.storage.from(bucket).upload(path,upload,{ contentType:isImage ? 'image/webp':'video/mp4',cacheControl:'3600',upsert:false })
  if (error) throw new Error('Falha no envio de ' + slot + ': ' + error.message)
  return path
}
function collect() {
  const next = { copy:{}, appearance:{}, media:{...content.media} }
  for (const field of form.querySelectorAll('[data-scope]')) {
    next[field.dataset.scope][field.name] = field.value.trim()
  }
  next.copy.whatsapp = next.copy.whatsapp.replace(/\D/g,'')
  if (!/^55\d{10,11}$/.test(next.copy.whatsapp)) throw new Error('Informe o WhatsApp com país 55 e DDD, por exemplo 5579996551400.')
  const discount = Number(next.copy.pixDiscount)
  if (!Number.isInteger(discount) || discount < 0 || discount > 30) throw new Error('O desconto Pix deve estar entre 0 e 30%.')
  next.copy.pixDiscount = discount
  for (const field of form.querySelectorAll('[data-clear]')) if (field.checked) delete next.media[field.dataset.clear]
  return next
}
async function save(event) {
  event.preventDefault()
  if (!authorized) return
  $('save').disabled = true
  const uploaded = []
  try {
    const next = collect()
    const entries = [...pendingMedia()]
    for (let i=0;i<entries.length;i++) {
      const [slot,file] = entries[i]
      status('Enviando arquivo ' + (i+1) + ' de ' + entries.length + '…',false,submitMessage)
      const path = await upload(slot,file)
      uploaded.push(path)
      next.media[slot] = path
    }
    status('Publicando no catálogo…',false,submitMessage)
    const { error } = await backend.from(table).update({content:next,updated_at:new Date().toISOString()}).eq('id',1).select('id').single()
    if (error) throw new Error('Não foi possível salvar: ' + error.message)
    for (const url of localUrls.values()) URL.revokeObjectURL(url)
    localUrls.clear()
    content = next
    for (const field of form.querySelectorAll('[data-media]')) field.value = ''
    for (const field of form.querySelectorAll('[data-clear]')) field.checked = false
    fill()
    status('Alterações publicadas. Abra a vitrine para conferir.',false,submitMessage)
  } catch (err) {
    for (const path of uploaded) await backend.storage.from(bucket).remove([path])
    status(err.message || 'Falha ao publicar.',true,submitMessage)
  } finally { $('save').disabled = false }
}
form.addEventListener('submit',save)
const localUrls = new Map()
async function showSelection(slot) {
  const file = pendingMedia().get(slot)
  const target = form.querySelector('[data-preview="'+slot+'"]')
  if (localUrls.has(slot)) {
    URL.revokeObjectURL(localUrls.get(slot))
    localUrls.delete(slot)
  }
  if (!file) {
    preview(slot,form.querySelector('[data-clear="'+slot+'"]').checked ? '' : content.media[slot])
    return
  }
  target.textContent = 'Ajustando prévia…'
  try {
    const blob = await adjusted(file,slot)
    if (pendingMedia().get(slot) !== file) return
    const url=URL.createObjectURL(blob)
    localUrls.set(slot,url)
    preview(slot,url)
  } catch (error) {
    if (pendingMedia().get(slot) === file) target.textContent=error.message
  }
}
form.addEventListener('change', event => {
  const {media,clear}=event.target.dataset
  const slot=media || clear
  if (!slot) return
  if (clear && event.target.checked) form.querySelector('[data-media="'+slot+'"]').value=''
  if (media && event.target.files.length) form.querySelector('[data-clear="'+slot+'"]').checked=false
  if (slot==='heroDesktop' || slot==='heroMobile') {
    void showSelection('heroDesktop')
    void showSelection('heroMobile')
  } else void showSelection(slot)
})

