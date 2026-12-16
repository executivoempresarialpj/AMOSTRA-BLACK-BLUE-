import { openSite } from './site-admin.js'
import { adminsTable, getBackend, photoBucket, productPhoto, productsTable, readProducts } from './backend.js'
import { parseCatalogCsv, photoUrlFrom, priceFrom, skuFrom } from './import.js'
import { preparePhoto, maxPhotoBytes } from './photo.js'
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
let adminId='',savingProduct=false
const draftKey='black-blue-product-draft-v3'
const draftFields=['sku','name','price','category','volume','description','usage','photo_url','photo_fit','photo_position_x','photo_position_y','published']
function clearDraft(){try{sessionStorage.removeItem(draftKey)}catch{}}
function rememberDraft(){
  if(!editor.open||!adminId)return
  const fields=productForm.elements,values={}
  for(const name of draftFields){const field=fields.namedItem(name);values[name]=field.type==='checkbox'?field.checked:field.value}
  try{sessionStorage.setItem(draftKey,JSON.stringify({owner:adminId,sku:editing?.sku||'',values,photoPending:!!selectedFile||!!fields.photo.files.length}))}catch{}
}
function restoreDraft(){
  try{
    const draft=JSON.parse(sessionStorage.getItem(draftKey)||'null')
    if(!draft||draft.owner!==adminId||!draft.values)return
    const product=draft.sku?products.find(p=>p.sku===draft.sku):null
    if(draft.sku&&!product){clearDraft();return}
    switchSection(false)
    openEditor(product)
    for(const name of draftFields){const field=productForm.elements.namedItem(name);if(draft.values[name]===undefined)continue;if(field.type==='checkbox')field.checked=!!draft.values[name];else field.value=draft.values[name]}
    updatePhotoFraming();updatePhotoPreview()
    status(productForm.querySelector('.dialog-status'),draft.photoPending?'Rascunho recuperado. Selecione a foto novamente para continuar.':'Rascunho recuperado.')
  }catch{}
}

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
  adminId=session.user.id
  workspace.hidden = false
  selectSection(location.hash === '#site')
  await refresh()
  restoreDraft()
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

let selectedFile, originalPhoto, candidatePhoto, processedPhoto, acceptedKind, displayPhoto, photoController, photoTimer
let photoStage='',photoPercent=0
const photoProgress=element('photo-progress')
const cancelPhoto=element('cancel-photo')
const tryAi=element('try-ai')
const useOriginal=element('use-original')
const useCutout=element('use-cutout')
const keepCurrent=element('keep-current-photo')
const photoStatus=element('photo-status')
function stopPhoto(){
  photoController?.abort()
  photoController=null
  clearInterval(photoTimer)
  photoProgress.hidden=true
  cancelPhoto.hidden=true
}
function resetPhotoState(){
  stopPhoto()
  selectedFile=originalPhoto=candidatePhoto=processedPhoto=acceptedKind=displayPhoto=null
}
function photoActions(){
  const busy=!!photoController
  useOriginal.hidden=!originalPhoto||busy
  useCutout.hidden=!candidatePhoto||busy
  tryAi.hidden=!originalPhoto||busy
  keepCurrent.hidden=!selectedFile
  useOriginal.setAttribute('aria-pressed',String(acceptedKind==='original'))
  useCutout.setAttribute('aria-pressed',String(acceptedKind==='cutout'))
  productForm.elements.remove_photo.disabled=!!selectedFile
  productForm.querySelector('button.primary').disabled=savingProduct||busy||(!!selectedFile&&!processedPhoto)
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
async function processSelection(file=productForm.elements.photo.files[0],mode='safe'){
  if(savingProduct)return
  stopPhoto()
  const fields=productForm.elements
  if(mode!=='ai'){
    resetPhotoState()
    selectedFile=file||null
    if(file&&file.size>maxPhotoBytes){
      fields.photo.value='';selectedFile=null
      status(photoStatus,'Use uma foto de até 16 MB para evitar travamentos.',true)
      updatePhotoPreview();photoActions();return
    }
  }
  if(!file){
    updatePhotoPreview();photoActions();return
  }
  fields.remove_photo.checked=false
  fields.photo_fit.value='contain'
  updatePhotoFraming()
  processedPhoto=null;acceptedKind=null
  const controller=new AbortController()
  photoController=controller
  beginProgress()
  updatePhotoPreview()
  photoActions()
  rememberDraft()
  try{
    const result=await preparePhoto(file,progress=>{
      if(photoController===controller&&!controller.signal.aborted)progressPhoto(progress)
    },{
      signal:controller.signal,
      mode,
      onOriginal:blob=>{
        if(photoController!==controller||controller.signal.aborted)return
        if(mode!=='ai'||!originalPhoto)originalPhoto=blob
        displayPhoto=originalPhoto
        updatePhotoPreview()
      }
    })
    if(photoController!==controller||controller.signal.aborted)return
    if(result.blob){candidatePhoto=result.blob;displayPhoto=candidatePhoto}
    else displayPhoto=originalPhoto
    updatePhotoPreview()
    status(photoStatus,result.blob?'Confira a prévia. Escolha Usar recorte ou Usar original antes de salvar.':(result.reason||'Original disponível. Escolha Usar original para salvar.'))
  }catch(err){
    if(photoController!==controller)return
    displayPhoto=originalPhoto||null
    if(!originalPhoto){
      selectedFile=null
      fields.photo.value=''
    }
    updatePhotoPreview()
    status(photoStatus,err.name==='AbortError'?'Processamento cancelado. A foto original ou anterior foi preservada.':err.message+' A foto original ou anterior foi preservada.',err.name!=='AbortError')
  }finally{
    if(photoController===controller){stopPhoto();photoActions();rememberDraft()}
  }
}
function choosePhoto(kind){
  if(photoController||savingProduct)return
  const blob=kind==='cutout'?candidatePhoto:originalPhoto
  if(!blob)return
  processedPhoto=displayPhoto=blob
  acceptedKind=kind
  productForm.elements.remove_photo.checked=false
  updatePhotoPreview();photoActions()
  status(photoStatus,kind==='cutout'?'Recorte escolhido. Salve para publicar.':'Foto original escolhida. Salve para publicar.')
  rememberDraft()
}
function discardPhoto(){
  if(savingProduct)return
  resetPhotoState()
  productForm.elements.photo.value=''
  productForm.elements.remove_photo.checked=false
  updatePhotoPreview();photoActions()
  status(photoStatus,'A foto anterior foi mantida.')
  rememberDraft()
}
function updatePhotoPreview(){
  releasePreview()
  const fields=productForm.elements
  const useStoredPhoto=editing?.photo_path&&!fields.remove_photo.checked
  const link=fields.photo_url.value.trim()
  const photo=element('photo-preview')
  const frame=element('photo-preview-frame')
  let source=''
  if(displayPhoto){
    previewUrl=URL.createObjectURL(displayPhoto)
    source=previewUrl
  }else if(useStoredPhoto)source=productPhoto(backend,editing)
  else if(link.startsWith('https://'))source=link
  element('reprocess-photo').hidden=!useStoredPhoto||!!selectedFile||/-cutout\.webp$/i.test(editing?.photo_path||'')
  element('restore-original').hidden=!useStoredPhoto||!!selectedFile||!/-v3-cutout\.webp$/i.test(editing?.photo_path||'')
  frame.hidden=!source
  element('photo-preview-caption').textContent=displayPhoto===candidatePhoto&&candidatePhoto?'Prévia do recorte':displayPhoto===originalPhoto&&originalPhoto?'Foto original preservada':'Prévia da vitrine'
  if(source)photo.src=source
  else photo.removeAttribute('src')
}

function openEditor(product = null) {
  resetPhotoState()
  editing = product
  productForm.reset()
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
  photoActions()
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
  const uploaded=[]
  if(selectedFile){
    if(!processedPhoto||!acceptedKind||photoController)throw new Error('Escolha o recorte ou a foto original antes de salvar.')
    const base=sku+'/'+crypto.randomUUID()+'-v3'
    const bucket=backend.storage.from(photoBucket)
    const upload=async(path,blob)=>{
      const {error}=await bucket.upload(path,blob,{contentType:'image/webp'})
      if(error)throw new Error('Não foi possível enviar a foto. A anterior foi preservada.')
      uploaded.push(path)
      return path
    }
    try{
      const originalPath=await upload(base+'-original.webp',originalPhoto)
      payload.photo_path=acceptedKind==='cutout'?await upload(base+'-cutout.webp',processedPhoto):originalPath
    }catch(error){
      if(uploaded.length)await bucket.remove(uploaded)
      throw error
    }
  }
  const table = backend.from(productsTable)
  const { error } = await (editing ? table.update(payload).eq('sku', sku) : table.insert(payload)).select('sku').single()
  if (error) {
    if (uploaded.length && error.code && error.code !== 'PGRST116') await backend.storage.from(photoBucket).remove(uploaded)
    throw new Error(error.code === '23505' ? 'Já existe um produto com esse código.' : 'Não foi possível confirmar o salvamento. Atualize a lista antes de tentar novamente.')
  }
  // Never delete a previously published photo while replacing it.
  clearDraft()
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
    clearDraft()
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
  useOriginal.addEventListener('click',()=>choosePhoto('original'))
  useCutout.addEventListener('click',()=>choosePhoto('cutout'))
  tryAi.addEventListener('click',()=>{if(originalPhoto&&!photoController)void processSelection(originalPhoto,'ai')})
  keepCurrent.addEventListener('click',discardPhoto)
  for (const close of document.querySelectorAll('[data-close]')) close.addEventListener('click', () => {if(!savingProduct||close.closest('dialog')!==editor)close.closest('dialog').close()})
  editor.addEventListener('cancel',event=>{if(savingProduct)event.preventDefault()})
  element('reprocess-photo').addEventListener('click', async () => {
    const product = editing
    const btn = element('reprocess-photo')
    btn.disabled = true
    try {
      status(photoStatus, 'Carregando a foto atual…')
      const response = await fetch(productPhoto(backend, product))
      if (!response.ok) throw new Error('Não foi possível carregar a foto.')
      const image = await response.blob()
      if (!editor.open || product !== editing || selectedFile || savingProduct) return
      await processSelection(new File([image], 'foto-atual.webp', {type:'image/webp'}))
    } catch (err) {
      if (editor.open && product === editing) status(photoStatus, 'Envie novamente a foto original para corrigir o padrão.', true)
    } finally { btn.disabled = false }
  })
  element('restore-original').addEventListener('click',async()=>{
    if(savingProduct||!editing?.photo_path)return
    const product=editing,button=element('restore-original')
    button.disabled=true
    try{
      const path=product.photo_path.replace(/-v3-cutout\.webp$/i,'-v3-original.webp')
      const url=backend.storage.from(photoBucket).getPublicUrl(path).data.publicUrl
      const response=await fetch(url)
      if(!response.ok)throw new Error('Original não encontrada.')
      const blob=await response.blob()
      if(!editor.open||product!==editing||selectedFile)return
      await processSelection(new File([blob],'foto-original.webp',{type:'image/webp'}),'original')
    }catch(error){if(editor.open&&editing===product)status(photoStatus,'Não foi possível abrir a original. A foto publicada foi mantida.',true)}
    finally{button.disabled=false}
  })
  productForm.elements.photo.addEventListener('change',()=>processSelection())
  productForm.addEventListener('input',rememberDraft)
  productForm.addEventListener('change',rememberDraft)
  for (const field of ['photo_url', 'remove_photo']) {
    productForm.elements.namedItem(field).addEventListener('change', updatePhotoPreview)
  }
  for (const field of ['photo_fit', 'photo_position_x', 'photo_position_y']) {
    productForm.elements.namedItem(field).addEventListener('input', updatePhotoFraming)
  }
  element('photo-preview').addEventListener('error', () => {
    element('photo-preview-frame').hidden = true
  })
  editor.addEventListener('close', () => { resetPhotoState(); releasePreview(); element('photo-preview').removeAttribute('src'); clearDraft() })
  productForm.addEventListener('submit', event => {
    event.preventDefault()
    if(savingProduct||photoController||(selectedFile&&!processedPhoto))return
    savingProduct=true
    productForm.elements.photo.disabled=true
    photoActions()
    void submit(productForm,saveProduct).finally(()=>{savingProduct=false;productForm.elements.photo.disabled=false;photoActions()})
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

