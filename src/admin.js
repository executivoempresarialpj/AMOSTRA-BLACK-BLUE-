import { openSite } from './site-admin.js'
import { adminsTable, getBackend, photoBucket, productPhoto, productsTable, readProducts } from './backend.js'
import { parseCatalogCsv, photoUrlFrom, priceFrom, skuFrom } from './import.js'
import { photoExtensions, preparePhoto } from './photo.js'
import { indexProducts, searchProducts } from './product-search.js'

const element = id => document.getElementById(id)
const backend = getBackend({ admin: true })
const login = element('login')
const logout = element('logout')
const workspace = element('workspace')
const pageStatus = element('status')
const editor = element('editor')
const productForm = element('product-form')
const importer = element('importer')
const importForm = element('import-form')
const price = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
let products = []
let editing = null
let previewUrl = null

function status(target, message = '', error = false) {
  target.textContent = message
  target.toggleAttribute('data-error', error)
  target.hidden = !message
}

async function submit(form, action, target = form.querySelector('.dialog-status') || pageStatus) {
  const button = form.querySelector('button.primary')
  button.disabled = true
  status(target)
  try {
    await action(new FormData(form))
  } catch (error) {
    status(target, error.message || 'Não foi possível concluir. Tente novamente.', true)
  } finally {
    button.disabled = false
  }
}

const perPage=24
let productIndex=[],currentPage=1,matches=[]
let searchFrame=0
function refreshCategories(){
  const categories=[...new Set(products.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
  const select=element('filter-category')
  const previous=select.value
  select.replaceChildren(new Option('Todas as categorias',''),...categories.map(category=>new Option(category,category)))
  select.value=categories.includes(previous)?previous:''
  element('categories').replaceChildren(...categories.map(category=>new Option(category,category)))
}
function render(reset=false){
  if(reset)currentPage=1
  matches=searchProducts(productIndex,{query:element('search').value,category:element('filter-category').value,visibility:element('visibility').value})
  const totalPages=Math.max(1,Math.ceil(matches.length/perPage))
  currentPage=Math.max(1,Math.min(currentPage,totalPages))
  const offset=(currentPage-1)*perPage
  const visible=matches.slice(offset,offset+perPage)
  element('summary').textContent=products.length+' cadastrados · '+products.filter(p=>p.published).length+' na vitrine'
  element('result-count').textContent=matches.length+' '+(matches.length===1?'produto encontrado':'produtos encontrados')
  element('clear-search').hidden=!element('search').value
  element('reset-filters').hidden=!element('search').value&&!element('filter-category').value&&!element('visibility').value
  const empty=element('empty')
  empty.hidden=!!matches.length
  empty.textContent=products.length?'Nenhum produto encontrado. Tente outro termo ou limpe os filtros.':'Cadastre um produto ou importe sua planilha.'
  const fragment=document.createDocumentFragment()
  for(const product of visible){
    const row=document.createElement('li')
    const info=document.createElement('div')
    info.className='product-info'
    const title=document.createElement('strong')
    title.textContent=product.name
    const meta=document.createElement('span')
    meta.className='meta'
    meta.textContent=[product.sku?'Cód. '+product.sku:'',product.category,product.volume].filter(Boolean).join(' · ')
    const tag=document.createElement('span')
    tag.className='product-tag '+(product.published?'visible-tag':'')
    tag.textContent=product.published?'Na vitrine':'Oculto'
    info.append(title,meta,tag)
    const value=document.createElement('span')
    value.className='price'
    value.textContent=price.format(product.price_cents/100)
    const edit=document.createElement('button')
    edit.className='edit-product'
    edit.textContent='Editar'
    edit.setAttribute('aria-label','Editar '+product.name+' ('+product.sku+')')
    edit.addEventListener('click',()=>openEditor(product))
    row.append(info,value,edit)
    fragment.append(row)
  }
  element('products').replaceChildren(fragment)
  element('pagination').hidden=totalPages<=1
  element('page-label').textContent=currentPage+' de '+totalPages
  element('page-prev').disabled=currentPage===1
  element('page-next').disabled=currentPage===totalPages
}
function scheduleSearch(){
  cancelAnimationFrame(searchFrame)
  searchFrame=requestAnimationFrame(()=>render(true))
}
function goPage(delta){
  currentPage+=delta
  render()
  element('result-count').scrollIntoView({block:'nearest',behavior:'smooth'})
}
async function refresh(){
  products=await readProducts(backend)
  productIndex=indexProducts(products)
  refreshCategories()
  render()
}

function selectSection(site) {
  element('catalog-section').hidden = site
  element('site-section').hidden = !site
  element('show-products').setAttribute('aria-pressed', String(!site))
  element('show-site').setAttribute('aria-pressed', String(site))
  status(pageStatus)
  if (site) void openSite(backend)
}

const sectionScroll={products:0,site:0}
function switchSection(site) {
  const current=element('site-section').hidden?'products':'site'
  const target=site?'site':'products'
  if(current===target){window.scrollTo({top:0,behavior:'smooth'});return}
  sectionScroll[current]=window.scrollY
  history.replaceState(null, '', site ? '#site' : '#produtos')
  selectSection(site)
  requestAnimationFrame(()=>window.scrollTo({top:sectionScroll[target],behavior:'instant'}))
}
element('show-products').onclick = () => switchSection(false)
element('show-site').onclick = () => switchSection(true)
element('retry-site').onclick = () => openSite(backend)

async function enter(session) {
  login.hidden = !!session
  logout.hidden = !session
  if (!session) {
    workspace.hidden = true
    return
  }
  const { data, error } = await backend.from(adminsTable).select('user_id').eq('user_id', session.user.id).maybeSingle()
  if (error || !data) {
    await backend.auth.signOut({ scope: 'local' })
    login.hidden = false
    logout.hidden = true
    throw new Error(error ? 'Não foi possível verificar o acesso.' : 'Esta conta não tem acesso ao catálogo da Black Blue.')
  }
  workspace.hidden = false
  selectSection(location.hash === '#site')
  await refresh()
}

function releasePreview() {
  if (previewUrl) URL.revokeObjectURL(previewUrl)
  previewUrl = null
}

function updatePhotoFraming() {
  const fields = productForm.elements
  const photo = element('photo-preview')
  const fill = fields.photo_fit.value === 'cover'
  element('photo-position-controls').hidden = !fill
  photo.dataset.fit = fill ? 'cover' : 'contain'
  photo.style.objectPosition = fill
    ? fields.photo_position_x.value + '% ' + fields.photo_position_y.value + '%'
    : 'center'
}

let selectedFile, processedPhoto, photoController, photoTimer
let photoStage='',photoPercent=0
const photoProgress=element('photo-progress')
const cancelPhoto=element('cancel-photo')
const refinePhoto=element('refine-photo')
function stopPhoto(){
  photoController?.abort()
  photoController=null
  clearInterval(photoTimer)
  photoProgress.hidden=true
  cancelPhoto.hidden=true
}
function beginProgress(){
  photoStage='Preparando a foto…';photoPercent=0
  const start=Date.now()
  photoProgress.value=0;photoProgress.hidden=false;cancelPhoto.hidden=false
  const update=()=>status(photoStatus,photoStage+' '+Math.floor((Date.now()-start)/1000)+'s'+(photoPercent?' · '+photoPercent+'%':''))
  update();photoTimer=setInterval(update,1000)
}
function progressPhoto(data){
  photoStage=data.message
  photoPercent=data.percent
  photoProgress.value=data.percent
  status(photoStatus,data.message+' '+data.percent+'%')
}

const photoStatus = element('photo-status')
async function processSelection(mode = 'fast') {
  stopPhoto()
  const fields = productForm.elements
  const file = selectedFile = fields.photo.files[0]
  const previous=mode==='quality'&&file ? processedPhoto : null
  processedPhoto=previous
  refinePhoto.hidden=true
  const button = productForm.querySelector('button.primary')
  button.disabled = !!file
  status(photoStatus)
  updatePhotoPreview()
  if (!file) return
  fields.photo_fit.value = 'contain'
  fields.remove_photo.checked = false
  updatePhotoFraming()
  const controller=new AbortController()
  photoController=controller
  beginProgress()
  try {
    const result = await preparePhoto(file, data => {
      if (file === selectedFile && !controller.signal.aborted) progressPhoto(data)
    }, {signal:controller.signal,mode})
    if (photoController !== controller || file !== selectedFile) return
    processedPhoto = result
    updatePhotoPreview()
    refinePhoto.hidden=mode==='quality'
    status(photoStatus, 'Fundo removido. Confira o recorte antes de salvar.')
  } catch (err) {
    if (photoController !== controller || file !== selectedFile) return
    if(previous){
      processedPhoto=previous
      refinePhoto.hidden=false
      updatePhotoPreview()
      status(photoStatus, 'Recorte rápido mantido. Você pode salvar ou tentar refinar novamente.',err.name!=='AbortError')
      return
    }
    fields.photo.value = ''
    selectedFile = null
    updatePhotoPreview()
    status(photoStatus, err.name==='AbortError'?'Processamento cancelado. A foto anterior foi mantida.':err.message+' A foto anterior foi mantida.',err.name!=='AbortError')
  } finally {
    if(photoController===controller){
      stopPhoto()
      button.disabled=false
    }
  }
}

function updatePhotoPreview() {
  releasePreview()
  const fields = productForm.elements
  const file = fields.photo.files[0]
  const useStoredPhoto = editing?.photo_path && !fields.remove_photo.checked
  const link = fields.photo_url.value.trim()
  const photo = element('photo-preview')
  const frame = element('photo-preview-frame')
  let source = ''

  if (file) {
    previewUrl = URL.createObjectURL(processedPhoto || file)
    source = previewUrl
  } else if (useStoredPhoto) {
    source = productPhoto(backend, editing)
  } else if (link.startsWith('https://')) {
    source = link
  }

  element('reprocess-photo').hidden = !useStoredPhoto || !!file || /-cutout\.webp$/i.test(editing?.photo_path || '')
  frame.hidden = !source
  if (source) photo.src = source
  else photo.removeAttribute('src')
}

function openEditor(product = null) {
  stopPhoto()
  editing = product
  productForm.reset()
  selectedFile = processedPhoto = null
  refinePhoto.hidden=true
  status(photoStatus)
  productForm.querySelector('button.primary').disabled = false
  status(productForm.querySelector('.dialog-status'))
  element('editor-title').textContent = product ? 'Editar produto' : 'Novo produto'
  const fields = productForm.elements
  fields.sku.readOnly = !!product
  fields.remove_photo.closest('label').hidden = !product?.photo_path
  if (product) {
    for (const name of ['sku', 'name', 'category', 'volume', 'description', 'usage', 'photo_url']) fields.namedItem(name).value = product[name]
    fields.price.value = (product.price_cents / 100).toFixed(2).replace('.', ',')
    fields.published.checked = product.published
  }
  fields.photo_fit.value = product?.photo_fit ?? 'contain'
  fields.photo_position_x.value = product?.photo_position_x ?? 50
  fields.photo_position_y.value = product?.photo_position_y ?? 50
  updatePhotoFraming()
  updatePhotoPreview()
  editor.showModal()
}

async function saveProduct(formData) {
  const sku = skuFrom(formData.get('sku'))
  const payload = {
    sku,
    price_cents: priceFrom(formData.get('price')),
    photo_url: photoUrlFrom(formData.get('photo_url')),
    photo_path: formData.has('remove_photo') ? '' : editing?.photo_path ?? '',
    published: formData.has('published'),
    photo_fit: formData.get('photo_fit'),
    photo_position_x: Number(formData.get('photo_position_x')),
    photo_position_y: Number(formData.get('photo_position_y'))
  }
  for (const name of ['name', 'category', 'volume', 'description', 'usage']) payload[name] = formData.get(name).trim()
  if (!payload.name || !payload.category) throw new Error('Preencha o nome e a categoria.')
  const file = formData.get('photo')
  const previousPhoto = editing?.photo_path
  let uploaded
  if (file.size) {
    const photo = processedPhoto
    if (!photo || selectedFile !== productForm.elements.photo.files[0]) throw new Error('Aguarde a remoção do fundo.')
    const path = sku + '/' + crypto.randomUUID() + '-cutout.' + photoExtensions[photo.type]
    const { error } = await backend.storage.from(photoBucket).upload(path, photo, { contentType: photo.type })
    if (error) throw new Error('Não foi possível enviar a foto. Tente novamente.')
    uploaded = path
    payload.photo_path = path
  }
  const table = backend.from(productsTable)
  const { error } = await (editing ? table.update(payload).eq('sku', sku) : table.insert(payload)).select('sku').single()
  if (error) {
    if (uploaded && error.code && error.code !== 'PGRST116') await backend.storage.from(photoBucket).remove([uploaded])
    throw new Error(error.code === '23505' ? 'Já existe um produto com esse código.' : 'Não foi possível confirmar o salvamento. Atualize a lista antes de tentar novamente.')
  }
  if (previousPhoto && previousPhoto !== payload.photo_path) await backend.storage.from(photoBucket).remove([previousPhoto])
  editor.close()
  status(pageStatus, 'Produto salvo.')
  await refresh()
}

if (!backend) {
  status(pageStatus, 'O painel ainda não foi conectado ao banco de dados.', true)
} else {
  const { data } = await backend.auth.getSession()
  try {
    await enter(data.session)
    status(pageStatus)
  } catch (error) {
    status(pageStatus, error.message, true)
  }

  element('signin').addEventListener('submit', event => {
    event.preventDefault()
    void submit(event.currentTarget, async form => {
      const { data, error } = await backend.auth.signInWithPassword({ email: form.get('email').trim(), password: form.get('password') })
      if (error) throw new Error('Não foi possível entrar. Confira o e-mail e a senha.')
      element('signin').reset()
      await enter(data.session)
    })
  })
  logout.addEventListener('click', async () => {
    const { error } = await backend.auth.signOut({ scope: 'local' })
    if (error) return status(pageStatus, 'Não foi possível sair. Tente novamente.', true)
    status(pageStatus)
    location.reload()
  })
  element('create').addEventListener('click', () => openEditor())
  element('import-open').addEventListener('click', () => {
    importForm.reset()
    status(importForm.querySelector('.dialog-status'))
    importer.showModal()
  })
  element('search').addEventListener('input',scheduleSearch)
  element('visibility').addEventListener('change',scheduleSearch)
  element('filter-category').addEventListener('change',scheduleSearch)
  element('clear-search').addEventListener('click',()=>{element('search').value='';render(true);element('search').focus()})
  element('reset-filters').addEventListener('click',()=>{element('search').value='';element('filter-category').value='';element('visibility').value='';render(true)})
  element('page-prev').addEventListener('click',()=>goPage(-1))
  element('page-next').addEventListener('click',()=>goPage(1))
  cancelPhoto.addEventListener('click',()=>photoController?.abort())
  for (const close of document.querySelectorAll('[data-close]')) close.addEventListener('click', () => close.closest('dialog').close())
  element('reprocess-photo').addEventListener('click', async () => {
    const product = editing
    const btn = element('reprocess-photo')
    btn.disabled = true
    try {
      status(photoStatus, 'Carregando a foto atual…')
      const response = await fetch(productPhoto(backend, product))
      if (!response.ok) throw new Error('Não foi possível carregar a foto.')
      const image = await response.blob()
      if (!editor.open || product !== editing || productForm.elements.photo.files.length) return
      const transfer = new DataTransfer()
      transfer.items.add(new File([image], 'foto-atual.webp', {type:'image/webp'}))
      productForm.elements.photo.files = transfer.files
      await processSelection()
    } catch (err) {
      if (editor.open && product === editing) status(photoStatus, 'Envie novamente a foto original para corrigir o padrão.', true)
    } finally { btn.disabled = false }
  })
  productForm.elements.photo.addEventListener('change',()=>processSelection())
  refinePhoto.addEventListener('click',()=>processSelection('quality'))
  for (const field of ['photo_url', 'remove_photo']) {
    productForm.elements.namedItem(field).addEventListener('change', updatePhotoPreview)
  }
  for (const field of ['photo_fit', 'photo_position_x', 'photo_position_y']) {
    productForm.elements.namedItem(field).addEventListener('input', updatePhotoFraming)
  }
  element('photo-preview').addEventListener('error', () => {
    element('photo-preview-frame').hidden = true
  })
  editor.addEventListener('close', () => { stopPhoto(); selectedFile = processedPhoto = null; releasePreview() })
  productForm.addEventListener('submit', event => {
    event.preventDefault()
    void submit(productForm, saveProduct)
  })
  importForm.addEventListener('submit', event => {
    event.preventDefault()
    void submit(importForm, async form => {
      const file = form.get('csv')
      if (file.size > 8 * 1024 * 1024) throw new Error('O arquivo deve ter até 8 MB.')
      const values = parseCatalogCsv(await file.text(), await readProducts(backend))
      const { error } = await backend.from(productsTable).upsert(values, { onConflict: 'sku' })
      if (error) throw new Error('Não foi possível confirmar a importação. Confira o catálogo antes de reenviar.')
      importer.close()
      status(pageStatus, values.length + ' produtos importados.')
      await refresh()
    })
  })
}

