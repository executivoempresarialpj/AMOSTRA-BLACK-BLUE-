import { adminsTable, getBackend } from './backend.js'

const backend = getBackend({ admin: true })
const table = 'black_blue_site_settings'
const bucket = 'black-blue-site-media'
const $ = id => document.getElementById(id)
const form = $('site-form')
const message = $('status')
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
async function enter(session) {
  if (!session) {
    authorized = false
    $('workspace').hidden = true
    $('login').hidden = false
    $('logout').hidden = true
    status('')
    return
  }
  const { data: permission, error: permissionError } = await backend.from(adminsTable).select('user_id').eq('user_id',session.user.id).maybeSingle()
  if (permissionError || !permission) throw new Error('Esta conta não tem permissão para editar a Black Blue.')
  const { data, error } = await backend.from(table).select('content').eq('id',1).single()
  if (error) throw new Error('Não foi possível abrir as configurações do site.')
  content = { copy: data.content?.copy || {}, appearance: data.content?.appearance || {}, media: data.content?.media || {} }
  authorized = true
  $('workspace').hidden = false
  $('login').hidden = true
  $('logout').hidden = false
  status('')
  fill()
}
async function optimizeImage(file,slot) {
  if (file.size > 40 * 1024 * 1024) throw new Error('Envie imagens de até 40 MB.')
  let bitmap
  try { bitmap = await createImageBitmap(file) } catch { throw new Error('Imagem inválida. Use JPG, PNG ou WebP.') }
  try {
    const max = slot.startsWith('category_') ? 900 : slot === 'logo' ? 900 : 2048
    const scale = Math.min(1,max / Math.max(bitmap.width,bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1,Math.round(bitmap.width*scale))
    canvas.height = Math.max(1,Math.round(bitmap.height*scale))
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
    const result = await new Promise(resolve => canvas.toBlob(resolve,'image/webp',.84))
    if (!result || result.size > 5.6*1024*1024) throw new Error('Não foi possível otimizar a imagem.')
    return result
  } finally { bitmap.close() }
}
async function upload(slot,file) {
  const isImage = imageSlots.has(slot)
  if (!isImage && (file.type !== 'video/mp4' || file.size > 45*1024*1024)) {
    throw new Error('O vídeo deve ser MP4 com no máximo 45 MB.')
  }
  if (isImage && !['image/png','image/jpeg','image/webp'].includes(file.type)) {
    throw new Error('A imagem deve ser JPG, PNG ou WebP.')
  }
  const upload = isImage ? await optimizeImage(file,slot) : file
  const path = 'site/' + slot + '/' + crypto.randomUUID() + (isImage ? '.webp' : '.mp4')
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
    const entries = [...form.querySelectorAll('[data-media]')].filter(field=>field.files.length)
    for (let i=0;i<entries.length;i++) {
      const field = entries[i]
      status('Enviando arquivo ' + (i+1) + ' de ' + entries.length + '…',false,submitMessage)
      const path = await upload(field.dataset.media,field.files[0])
      uploaded.push(path)
      next.media[field.dataset.media] = path
    }
    status('Publicando no catálogo…',false,submitMessage)
    const { error } = await backend.from(table).update({content:next,updated_at:new Date().toISOString()}).eq('id',1).select('id').single()
    if (error) throw new Error('Não foi possível salvar: ' + error.message)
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
if (!backend) {
  status('O editor não está conectado ao Supabase.',true)
} else {
  backend.auth.getSession().then(({data}) => enter(data.session)).catch(err=>status(err.message,true))
  $('signin').addEventListener('submit',async event=>{
    event.preventDefault()
    const button=event.currentTarget.querySelector('button')
    button.disabled=true
    try {
      const values=new FormData(event.currentTarget)
      const {data,error}=await backend.auth.signInWithPassword({email:String(values.get('email')).trim(),password:String(values.get('password'))})
      if (error) throw new Error('Confira e-mail e senha.')
      await enter(data.session)
    } catch(err) { status(err.message,true) }
    finally {button.disabled=false}
  })
  $('logout').addEventListener('click',async ()=>{
    await backend.auth.signOut({scope:'local'})
    await enter(null)
  })
  form.addEventListener('submit',save)
  for (const input of form.querySelectorAll('[data-media]')) {
    input.addEventListener('change',()=>{
      const file=input.files[0]
      if (!file) return
      const url=URL.createObjectURL(file)
      preview(input.dataset.media,url)
      const target=document.querySelector('[data-preview="' + input.dataset.media + '"]')
      const item=target.querySelector('img,video')
      item?.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true})
      item?.addEventListener('loadeddata',()=>URL.revokeObjectURL(url),{once:true})
    })
  }
}