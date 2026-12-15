const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const panel = $('#panel')
const query = $('#query')
const filter = $('#filter')
const order = $('#order')
const currency = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'})
const money = value => currency.format(value)
const e = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
const whatsapp = message => 'https://wa.me/5579996551400?text=' + encodeURIComponent(message)
const external = 'target="_blank" rel="noopener noreferrer"'
const icons = {
  bag:'M5 7h14l1.1 12a2 2 0 0 1-2 2H5.9a2 2 0 0 1-2-2L5 7ZM8.5 9V6a3.5 3.5 0 0 1 7 0v3',
  search:'M17.5 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.2 5.6 5.6',
  heart:'M12 21 3.4 12.4C-1.8 6.6 5.9-1 11.5 5.1l.5.6.5-.6c5.6-6.1 13.3 1.5 8.1 7.3Z',
  wa:'M20.5 12a9.2 9.2 0 0 1-13.7 8L2 21.5l1.4-4.9A9.2 9.2 0 1 1 20.5 12ZM8 7c-2.5 2 1.8 8.4 6.4 9.3 1.8.3 3-1.9 2.4-2.3l-2.3-1-1.1 1.2a8.6 8.6 0 0 1-4.1-4.1l1-1.1-1-2Z',
  left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',play:'M7 4.5 19 12 7 19.5Z',
  pause:'M6 5h3v14H6ZM15 5h3v14h-3Z',
  expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  x:'m6 6 12 12M6 18 18 6',menu:'M3 5h18M3 12h18M3 19h18',
  instagram:'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm1-5h.01',
  pin:'M12 22S4 15 4 10a8 8 0 1 1 16 0c0 5-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM14 14h7v7h-7ZM3 14h7v7H3Z',
  sort:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  spark:'M10 4c1.2 6.6 1.8 7.6 8 9-6.2 1.1-6.8 2.1-8 9-1.3-6.9-1.9-7.9-8-9 6.1-1.4 6.7-2.4 8-9ZM19 2v6m-3-3h6',
  plus:'M12 5v14M5 12h14',minus:'M5 12h14',
  trash:'M3 6h18M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7',
  copy:'M8 8h13v13H8ZM4 16H3V3h13v1',
  check:'m4 12 5 5L20 6'
}
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
$$('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)))

const introSlide = ['Brilho de','outro nível.',$('#intro').textContent,'Explorar produtos','']
const slides = [
  introSlide, // Original film
  introSlide, // First photo
  ['Lavagem','caprichada.','Da poeira do dia a dia à sujeira pesada, encontre o lava-autos para o seu carro.','Ver produtos','Lavagem'],
  ['Cuidado','por dentro.','Do painel aos bancos, escolha os produtos para limpar e conservar o interior do carro.','Ver produtos','Limpeza interna']
]
const hero = $('.hero')
const film = $('.slides video')
const media = $$('.slides > *')
const toggle = $('[data-action=toggleShow]')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const photoTime = 5000
let current = 0, paused = motion.matches, inView = true
let timer, generation = 0
film.muted = true
film.playsInline = true

function canRun() {
  return !paused && inView && !document.hidden && !panel.open
}
function updateToggle() {
  const label = paused ? 'Reproduzir apresentação' : 'Pausar apresentação'
  toggle.setAttribute('aria-label',label)
  toggle.title = label
  toggle.innerHTML = icon(paused ? 'play' : 'pause')
  $('#message').setAttribute('aria-live',paused ? 'polite' : 'off')
}
function advanceFromFilm() {
  if(current===0 && canRun()) changeSlide(1)
}
function guardBuffering() {
  if(current!==0 || !canRun()) return
  clearTimeout(timer)
  timer = setTimeout(advanceFromFilm,10000)
}
function syncShow() {
  const request = ++generation
  clearTimeout(timer)
  if(current!==0 || !canRun()) film.pause()
  if(!canRun()) return
  if(current!==0) {
    timer = setTimeout(()=>changeSlide(current+1),photoTime)
    return
  }
  if(film.error || film.ended) return advanceFromFilm()
  if(film.paused || film.readyState<3) guardBuffering()
  film.play()?.catch(()=>{
    // Late play rejections must not interrupt a manually selected slide.
    if(request===generation) advanceFromFilm()
  })
}
film.addEventListener('ended',advanceFromFilm)
film.addEventListener('error',advanceFromFilm)
film.addEventListener('waiting',guardBuffering)
film.addEventListener('playing',()=>{
  if(current!==0 || !canRun()) film.pause()
  else clearTimeout(timer)
})
toggle.addEventListener('click',()=>{
  paused = !paused
  updateToggle()
  syncShow()
})
motion.addEventListener('change',()=>{
  paused = motion.matches
  updateToggle()
  syncShow()
})
document.addEventListener('visibilitychange',syncShow)
if('IntersectionObserver' in window) {
  new IntersectionObserver(([entry])=>{
    if(inView===entry.isIntersecting) return
    inView = entry.isIntersecting
    syncShow()
  }).observe(hero)
}
function changeSlide(i) {
  const previous = current
  current = (i + slides.length) % slides.length
  if(current===0 && film.error) current = previous===1 ? slides.length-1 : 1
  if(current===0) film.currentTime = 0
  const [title, accent, intro, label] = slides[current]
  media.forEach((el,n) => el.classList.toggle('shown', n===current))
  $$('[data-slide]').forEach((b,n) => b.setAttribute('aria-pressed', n===current))
  $('h1 span').textContent = title
  $('h1 em').textContent = accent
  $('#intro').textContent = intro
  $('#explore span').textContent = label
  const filmButton = $('[data-action=film]')
  const kind = current===0 ? 'expand' : 'play'
  filmButton.querySelector('i').dataset.icon = kind
  filmButton.querySelector('i').innerHTML = icon(kind)
  filmButton.querySelector('span').textContent = current===0 ? 'Ampliar' : 'Ver vídeo'
  filmButton.setAttribute('aria-label', current===0 ? 'Ampliar vídeo' : 'Ver vídeo')
  if(slides[previous]!==slides[current]){
    $('#message').classList.remove('reveal')
    requestAnimationFrame(()=>requestAnimationFrame(()=>$('#message').classList.add('reveal')))
  }
  syncShow()
}
updateToggle()
syncShow()
let origin
$('.hero').addEventListener('touchstart', ev => {origin = ev.touches.length===1 ? ev.touches[0] : null}, {passive:true})
$('.hero').addEventListener('touchend', ev => {
  if (!origin) return
  const touch=ev.changedTouches[0], x=touch.clientX-origin.clientX
  if (Math.abs(x)>55 && Math.abs(x)>1.5*Math.abs(touch.clientY-origin.clientY)) changeSlide(current+(x<0?1:-1))
  origin=null
}, {passive:true})
const nav = $$('#links a').map(a=>[a,$(a.hash)])
function activePage() {
  const last = window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3
  const active = last ? nav.at(-1) : nav.filter(([,part])=>part.getBoundingClientRect().top<$('.top').offsetHeight+90).at(-1)
  nav.forEach(pair=>{
    if(pair===active) pair[0].setAttribute('aria-current','location')
    else pair[0].removeAttribute('aria-current')
  })
}
window.addEventListener('scroll',activePage,{passive:true})
activePage()

// The panel controls inventory, names, photo framing and prices.
const portraits = [
  ['Lavagem','Lavagem','Remover sujeira da pintura'],
  ['Proteção e brilho','Proteção e brilho','Proteger a pintura e realçar o brilho'],
  ['Limpeza interna','Interior','Limpar bancos e revestimentos'],
  ['Pneus e acabamento','Pneus','Cuidar dos pneus e borrachas'],
  ['Vidros','Vidros','Limpar os vidros'],
  ['Plásticos','Plásticos','Renovar as peças plásticas']
]
let products=[], categories=[], favorites = new Set(), cart = new Map()
let ready=false, failed=false, demo=false, limit=12, currentItem, quantity=1, pendingCategory=''
const illustrative = p => /ilustrativ[ao]/i.test(p.description || '')
const descriptionText = p => (p.description || '').replace(/(?:Imagem ilustrativa|Foto ilustrativa|A embalagem da foto é ilustrativa)[^.]*\.?/gi, '').trim()
let onlyFavorites = false
let catalogVisible = false
const catalogCart = $('.catalog-cart')
const sample = p=>demo || p.id.startsWith('AMOSTRA-')
const label = p=>[p.name,p.volume].filter(Boolean).join(' ')
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
function sync(persist=true) {
  const count = [...cart.values()].reduce((a,b)=>a+b,0)
  $('[data-count]').textContent=count
  $('[data-count]').parentElement.setAttribute('aria-label',`Abrir carrinho, ${count} ${count===1?'item':'itens'}`)
  $('[data-faves]').hidden=!favorites.size
  $('[data-faves]').textContent=favorites.size
  catalogCart.hidden = !count || !catalogVisible
  $('[data-cart-items]').textContent = `· ${count}`
  $('[data-cart-amount]').textContent = totalPrice()
  $$('.add[data-i]').forEach(button => {
    const product = products[button.dataset.i]
    const units = cart.get(product.id) || 0
    const indicator = button.querySelector('.in-cart')
    indicator.textContent = units || ''
    indicator.hidden = !units
    button.setAttribute('aria-label', `Adicionar ${label(product)} ao carrinho${units ? `, ${units} no carrinho` : ''}`)
  })
  if(!persist || !ready || failed) return
  try {
    localStorage.setItem('blackblue-cart',JSON.stringify(Object.fromEntries(cart)))
    localStorage.setItem('blackblue-favorites',JSON.stringify([...favorites]))
  } catch { /* The selection still works in memory. */ }
}
function renderCategories(){
  const tiles=portraits.map(([name,short],idx)=>({cat:categories.find(c=>normalize(c)===normalize(name)),short,idx})).filter(v=>v.cat)
  categories.forEach(cat=>{
    if(tiles.length<6 && !tiles.some(t=>t.cat===cat)) tiles.push({cat,short:cat,idx:-1})
  })
  $('#tiles').innerHTML=tiles.map(({cat,short,idx})=>`<button class="tile" data-category="${e(cat)}" aria-label="${e(cat)}" aria-pressed="false">
    <i class="tile-art" style="${idx<0?'background:url(./loja/brilho.webp) 80% center/cover':'--x:'+([.6,50,99.4][idx%3])+'%;--y:'+(idx<3?1:99)+'%'}"></i>
    <span>${e(short)}</span></button>`).join('')
  filter.innerHTML='<option value="">Categorias</option>'+categories.map(c=>`<option value="${e(c)}">${e(c)}</option>`).join('')
  $('#categorias').hidden=!tiles.length
}
function photo(p,framed=false){
  const fit=framed && p.photoFit==='cover'
  const pos=/^\d+(?:\.\d+)?% \d+(?:\.\d+)?%$/.test(p.photoPosition) ? p.photoPosition : '50% 50%'
  const src=/^(https:\/\/|\.\/|\/(?!\/)|assets\/)/i.test(p.image||'') ? p.image : ''
  return `<span class="photo${fit?' cover':''}">${src?`<img src="${e(src)}" alt="${e(label(p))}" loading="lazy" decoding="async" style="object-position:${fit?pos:'50% 50%'}">`:'<span class="unavailable">Sem foto</span>'}</span>`
}
document.addEventListener('error',ev=>{
  if(ev.target.matches?.('.photo img')) ev.target.parentNode.innerHTML='<span class="unavailable">Foto indisponível</span>'
},true)
function typeLabel(p){
  return `<div class="type">${e(p.category)}${sample(p)?'<span class="sample">Amostra</span>':''}</div>`
}
function favoriteButton(p) {
  const saved = favorites.has(p.id)
  return `<button class="icon favorite" data-action="favorite" data-i="${p.index}" aria-label="${saved?'Remover dos favoritos':'Adicionar aos favoritos'} — ${e(label(p))}" aria-pressed="${saved}">${icon('heart')}</button>`
}
function card(p){
  const show = `data-action="detail" data-i="${p.index}"`
  return `<article class="card">
    <div class="shot">
      ${favoriteButton(p)}
      <button class="image-trigger" ${show} aria-label="Ver detalhes de ${e(label(p))}">${photo(p,true)}</button>
      <div class="photo-tags">
        ${p.volume?`<span class="tag">${e(p.volume)}</span>`:''}
        ${illustrative(p)?'<span class="illustrative">Foto ilustrativa</span>':''}
      </div>
    </div>
    <div class="card-body">
      ${typeLabel(p)}
      <h3><button ${show}>${e(p.name)}</button></h3>
      ${descriptionText(p)?`<p class="desc">${e(descriptionText(p))}</p>`:''}
      <div class="buy">
        <strong>${money(p.price)}</strong>
        <button class="icon add" data-action="add" data-i="${p.index}" aria-label="Adicionar ${e(label(p))} ao carrinho">${icon('plus')}<span class="in-cart" hidden></span></button>
      </div>
      <button class="details" ${show}>Ver detalhes ${icon('right')}</button>
    </div>
  </article>`
}
function mini(p){
  return `<button class="mini" data-action="detail" data-i="${p.index}">
    ${photo(p)}<span><strong>${e(p.name)}</strong><small>${p.volume?e(p.volume)+' · ':''}${money(p.price)}${sample(p)?' · Amostra':''}</small></span>${icon('right')}</button>`
}
function renderList(reset=true, appendFrom=0){
  if(!ready) return
  if(reset) limit=12
  const tokens=query.value.trim().split(/\s+/).map(normalize).filter(Boolean)
  const whole=normalize(query.value)
  const result=products.filter(p=>
    (!filter.value || p.category===filter.value) &&
    (!onlyFavorites || favorites.has(p.id)) &&
    (p.key.includes(whole) || tokens.every(token=>p.key.includes(token))))
  if(order.value==='name') result.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'))
  if(['up','down'].includes(order.value)) result.sort((a,b)=>(a.price-b.price)*(order.value==='down'?-1:1))
  const filtering=!!filter.value || !!query.value || onlyFavorites
  $('#only-favorites').setAttribute('aria-pressed', String(onlyFavorites))
  $('#clear').hidden=!filtering && order.value==='original'
  $('#total').textContent=`${result.length} ${result.length===1?'produto':'produtos'}${result.some(sample)?' · Preços de amostra são ilustrativos.':''}`
  const grid = $('#grid')
  if (appendFrom) {
    grid.insertAdjacentHTML('beforeend', result.slice(appendFrom,limit).map(card).join(''))
  } else {
    grid.innerHTML=result.slice(0,limit).map(card).join('') ||
    `<div class="empty">${icon('search')}<h3>${filtering?'Nenhum resultado para essa seleção.':'Sem produtos disponíveis no momento.'}</h3>${filtering?'<button class="secondary" data-action="clear">Ver todos os produtos</button>':contact()}</div>`
  }
  $('#more').hidden=limit>=result.length
  sync(false)
  $('#terms').textContent='Confirme preços e disponibilidade com a loja pelo WhatsApp.'
  $$('.tile').forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===filter.value))
}
async function load(){
  failed=false
  $('#grid').setAttribute('aria-busy','true')
  $('#total').textContent='Carregando catálogo…'
  try{
    const {loadCatalog}=await import('../catalogo.js')
    const data=await loadCatalog()
    if(data.failed) throw Error('Catálogo indisponível')
    demo=!data.enabled
    const records=demo ? (await import('../amostra.js')).default : data.products
    products=records.map((p,index)=>({...p,index,key:normalize([p.name,p.volume,p.description,p.category,p.usage].join(' '))}))
    categories=[...new Set(products.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
    const valid=new Set(products.map(p=>p.id))
    cart=new Map(Object.entries(read('blackblue-cart',{})).filter(([id,n])=>valid.has(id)&&Number.isInteger(n)&&n>0&&n<=99))
    const saved=read('blackblue-favorites',[])
    favorites=new Set(Array.isArray(saved)?saved.filter(id=>valid.has(id)):[])
    renderCategories()
    ready=true
    filter.value=categories.find(c=>normalize(c)===normalize(pendingCategory))||''
    sync()
    renderList()
    const picks=products.filter(p=>/v-floc|blend spray|intense|shiny|restaurax|izer/i.test(p.name))
    $('#ofertas').hidden=picks.length<2
    $('#picks').innerHTML=picks.map(mini).join('')
    updatePicks()
  }catch(err){
    failed=true
    ready=false
    $('#categorias').hidden=true
    $('#total').textContent='Catálogo indisponível no momento.'
    $('#grid').innerHTML=`<div class="empty"><button data-action="reload" class="secondary">Tentar novamente</button>${contact()}</div>`
    console.error('Falha ao carregar a vitrine',err)
  }finally{
    $('#grid').setAttribute('aria-busy','false')
  }
}
function choose(cat='',go=true){
  closePanel()
  pendingCategory=cat
  filter.value=categories.find(c=>normalize(c)===normalize(cat))||''
  order.value='original'
  query.value=''
  onlyFavorites=false
  renderList()
  if(go) $('#produtos').scrollIntoView()
}
function updatePicks(){
  const row=$('#picks')
  $('[data-action=back]').disabled=row.scrollLeft<=1
  $('[data-action=forward]').disabled=row.scrollLeft+row.clientWidth>=row.scrollWidth-1
}
$('#picks').addEventListener('scroll',updatePicks,{passive:true})
window.addEventListener('resize',updatePicks)
let searchFrame
query.addEventListener('input',()=>{
  cancelAnimationFrame(searchFrame)
  searchFrame=requestAnimationFrame(()=>renderList())
})
new IntersectionObserver(([entry])=>{
  catalogVisible=entry.isIntersecting
  if(ready) sync(false)
}).observe($('#produtos'))
filter.addEventListener('change',()=>renderList())
order.addEventListener('change',()=>renderList())
$('#explore').addEventListener('click',()=>choose(slides[current][4],false))


let toastTimer
function notify(message,withCart=false){
  clearTimeout(toastTimer)
  const toast=$('.toast')
  toast.innerHTML=e(message)+(withCart?'<button data-action="cart">Ver carrinho</button>':'')
  toast.hidden=false
  toastTimer=setTimeout(()=>toast.hidden=true,3500)
}
function openPanel(title,markup,kind='drawer'){
  $('.toast').hidden=true
  panel.className=kind
  panel.querySelector('.inside').innerHTML=`<div class="row panel-head"><h2 id="dialog-title">${e(title)}</h2>
    <button class="icon" aria-label="Fechar" data-action="close" autofocus>${icon('x')}</button></div>${markup}`
  if(!panel.open) {
    panel.showModal()
    syncShow()
  }
  panel.scrollTop=0
  panel.querySelector('[data-action=close]').focus({preventScroll:true})
}
function closePanel(){
  if(panel.open) panel.close()
}
panel.addEventListener('click',event=>{if(event.target===panel) closePanel()})
panel.addEventListener('close',()=>{
  if(!panel.open) {
    panel.querySelector('.inside').replaceChildren()
    syncShow()
  }
})
function contact(msg='Olá! Gostaria de ajuda para escolher produtos para o meu carro.',text='Falar no WhatsApp'){
  return `<a href="${whatsapp(msg)}" ${external} class="secondary">${icon('wa')}${text}</a>`
}
function guide(showAll){
  const entries=showAll? categories.map(c=>[c,c]) :
    portraits.map(([name,,goal])=>[categories.find(c=>normalize(c)===normalize(name)),goal]).filter(([cat])=>cat)
  const rows=entries.map(([cat,title])=>{
    const n=products.filter(p=>p.category===cat).length
    return `<button class="group row" data-category="${e(cat)}">${e(title)}<small>${n} ${n===1?'item':'itens'}</small></button>`
  }).join('')
  openPanel(showAll?'Todas as categorias':'O que você quer fazer?',`<div class="stack"><div>${rows}</div>
    <button data-category="" class="primary">Ver todos os produtos</button>${contact()}</div>`)
}
function toggleFavorite(p){
  if(favorites.has(p.id)) favorites.delete(p.id)
  else favorites.add(p.id)
  sync()
  if(onlyFavorites) renderList(false)
  $$('button[data-action=favorite]').filter(b=>+b.dataset.i===p.index).forEach(b=>{
    const saved=favorites.has(p.id)
    b.setAttribute('aria-pressed',saved)
    b.setAttribute('aria-label',`${saved?'Remover dos favoritos':'Adicionar aos favoritos'} — ${label(p)}`)
  })
  if(!panel.open) notify(favorites.has(p.id)?'Salvo nos favoritos':'Removido dos favoritos')
}
function showFavorites(){
  const saved=products.filter(p=>favorites.has(p.id))
  openPanel('Favoritos',saved.length?`<div class="stack">${saved.map(mini).join('')}</div>`:
    `<div class="empty">${icon('heart')}<h3>Seus favoritos ficam aqui.</h3><p class="muted">Toque no coração de um produto para guardar sua seleção.</p><button data-category="" class="primary">Ver produtos</button></div>`)
}
function stepper(p,n,context){
  return `<div class="qty">
    <button data-action="less" data-i="${p.index}" data-scope="${context}" class="icon" aria-label="Diminuir quantidade de ${e(label(p))}" ${n<=1?'disabled':''}>${icon('minus')}</button>
    <output aria-label="Quantidade">${n}</output>
    <button data-action="moreOne" data-i="${p.index}" data-scope="${context}" class="icon" aria-label="Aumentar quantidade de ${e(label(p))}" ${n>=99?'disabled':''}>${icon('plus')}</button>
  </div>`
}
function detail(p){
  const fromCart = panel.open && panel.classList.contains('cart-panel')
  currentItem=p
  quantity=1
  const related=products.filter(r=>r!==p).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,3)
  const message=`Olá! Gostaria de consultar ${label(p)}. Poderiam confirmar o preço, a disponibilidade e as condições de entrega?`
  openPanel('Produto', `
    ${fromCart?'<button class="link back-to-cart" data-action="cart">Voltar ao carrinho</button>':''}
    <div class="detail-main">
      <div class="big-shot">
        ${photo(p,true)}${favoriteButton(p)}
        ${illustrative(p)?'<div class="photo-tags"><span class="illustrative">Foto ilustrativa</span></div>':''}
      </div>
      <div class="detail-content">
        <div class="detail-title">
          ${typeLabel(p)}
          <h3>${e(p.name)}</h3>
          ${p.volume?`<span class="measure">${e(p.volume)}</span>`:''}
        </div>
        <section class="product-description" aria-label="Descrição do produto">
          <h4>Sobre este produto</h4>
          <p>${e(descriptionText(p))}</p>
          ${p.usage?`<details><summary>Como usar</summary><p>${e(p.usage)}</p></details>`:''}
          ${p.features?.length?`<p>${p.features.map(e).join(' · ')}</p>`:''}
          ${/^https:\/\//.test(p.source||'')?`<a class="link" href="${e(p.source)}" ${external}>Informações do fabricante</a>`:''}
        </section>
        <div class="purchase">
          <div class="row purchase-line">
            <div><small>Preço unitário</small><strong class="detail-price">${money(p.price)}</strong></div>
            <div><small>Quantidade</small>${stepper(p,quantity,'detail')}</div>
          </div>
          ${sample(p)?'<small class="muted">Preço de amostra.</small>':''}
          <button data-action="addMany" class="primary">${icon('bag')}<span>Adicionar ao carrinho</span><strong data-detail-subtotal>${money(p.price)}</strong></button>
          ${contact(message,'Tirar dúvidas no WhatsApp')}
        </div>
      </div>
    </div>
    ${related.length?`<h3 class="detail-more">Veja também</h3><div class="related-grid">${related.map(mini).join('')}</div>`:''}`,'detail')
}
function add(p,n=1){
  const old=cart.get(p.id)||0
  cart.set(p.id,Math.min(99,old+n))
  sync()
  if(panel.querySelector('.back-to-cart')) {
    renderCart()
    return
  }
  closePanel()
  notify(old+n>99?'Limite de 99 unidades por produto.':`${p.name} adicionado ao carrinho`,true)
}
const selected=()=>products.filter(p=>cart.has(p.id))
function subtotal(p){
  return Math.round(p.price*100)*cart.get(p.id)
}
const totalPrice=()=>money(selected().reduce((sum,p)=>sum+subtotal(p),0)/100)
function quote(){
  const lines=selected().map(p=>`• ${cart.get(p.id)} × ${label(p)}${sample(p)?' (amostra)':''} — ${money(p.price)} cada | ${money(subtotal(p)/100)}`)
  return `Olá, Black Blue! Gostaria de um orçamento para os itens abaixo.\n\n${lines.join('\n')}\n\nTotal estimado de ${totalPrice()}.\nPoderiam confirmar os preços, a disponibilidade, o prazo de entrega e as formas de pagamento?`
}
function renderCart(){
  const list=selected()
  if(!list.length){
    openPanel('Seu carrinho',`<div class="empty">${icon('bag')}<h3>Seu carrinho está vazio.</h3><p class="muted">Adicione produtos para pedir um orçamento pelo WhatsApp.</p><button class="primary" data-category="">Explorar produtos</button></div>`)
    return
  }
  const rows=list.map(p=>`<div class="line" data-line="${p.index}">
    ${photo(p)}<div class="line-copy"><button class="line-title" data-action="detail" data-i="${p.index}">${e(p.name)}</button>
      ${p.volume?`<small>${e(p.volume)}</small>`:''}
      <small>${money(p.price)} por unidade${sample(p)?' · Amostra':''}</small>
      <div class="row">${stepper(p,cart.get(p.id),'cart')}<strong data-subtotal>${money(subtotal(p)/100)}</strong></div>
    </div>
    <button class="icon del" data-action="remove" data-i="${p.index}" aria-label="Remover ${e(label(p))}">${icon('trash')}</button>
  </div>`).join('')
  openPanel('Seu carrinho',`<div class="cart-layout">
    <section class="cart-lines" aria-label="Produtos no carrinho">${rows}</section>
    <section class="summary" aria-label="Resumo do orçamento">
    <h3>Resumo do orçamento</h3>
    <div class="row muted"><span>Entrega</span><span>A consultar</span></div>
    <div class="row"><strong>Total estimado</strong><strong data-sum>${totalPrice()}</strong></div>
    <a id="quote" class="primary" href="${whatsapp(quote())}" ${external}>${icon('wa')}Pedir orçamento</a>
    <button class="secondary" data-action="copy">${icon('copy')}Copiar orçamento</button>
    <p id="result" class="muted" role="status" hidden></p>
    <button class="link" data-action="close">Continuar escolhendo</button>
    <p class="note">${list.some(sample)?'Os preços de amostra são ilustrativos. ':''}Combine pagamento, entrega ou retirada com a loja pelo WhatsApp.</p>
  </section></div>`,'cart-panel')
}
function adjust(p,context,delta){
  const qty= Math.max(1,Math.min(99,(context==='cart'?cart.get(p.id):quantity)+delta))
  const root=context==='cart'?$(`[data-line="${p.index}"]`):$('.detail-main')
  root.querySelector('output').textContent=qty
  root.querySelector('[data-action=less]').disabled=qty===1
  root.querySelector('[data-action=moreOne]').disabled=qty===99
  if(context==='cart'){
    cart.set(p.id,qty)
    sync()
    root.querySelector('[data-subtotal]').textContent=money(subtotal(p)/100)
    $('[data-sum]').textContent=totalPrice()
    $('#quote').href=whatsapp(quote())
    $('#result').hidden=true
  }else{
    quantity=qty
    $('[data-detail-subtotal]').textContent=money(Math.round(p.price*100)*qty/100)
  }
}
async function copyCart(){
  const result=$('#result')
  try{await navigator.clipboard.writeText(quote());result.textContent='Orçamento copiado.'}
  catch{result.textContent='Selecione e copie o texto a seguir. '+quote()}
  result.hidden=false
}
function privacy(){
  openPanel('Privacidade',`<div class="stack">
    <h3>Sua seleção</h3><p>Este navegador guarda os códigos e as quantidades no carrinho e os códigos dos seus favoritos. Você pode apagar essas informações a qualquer momento.</p>
    <h3>Serviços externos</h3><p>Ao abrir o WhatsApp, a lista do orçamento vai no link da conversa. A loja recebe a mensagem quando você confirma o envio. O WhatsApp, o Instagram e o Google Maps têm suas próprias políticas de privacidade.</p>
    <button data-action="clearCart" class="secondary">Apagar meu carrinho</button>
    <button data-action="clearFavorites" class="secondary">Apagar meus favoritos</button>
  </div>`,'privacy')
}
const actions={
  menu:()=>openPanel('Menu',`<div class="stack"><nav>${$$('#links a').map(a=>`<a href="${a.hash}" data-action="close">${a.textContent}</a>`).join('')}<a href="#ofertas" data-action="close" ${$('#ofertas').hidden?'hidden':''}>Em destaque</a></nav>${contact()}</div>`),
  close:closePanel, prev:()=>changeSlide(current-1),next:()=>changeSlide(current+1),
  film:()=>openPanel('Black Blue',`<video src="./loja/black-blue.mp4" controls autoplay playsinline aria-label="Apresentação da Black Blue"></video>`,'film'),
  search:()=>{choose();query.focus({preventScroll:true})},
  categories:()=>guide(true),guide:()=>guide(false),
  clear:()=>choose('',false), reload:load,
  onlyFavorites:()=>{onlyFavorites=!onlyFavorites;renderList()},
  more:(_p,button)=>{
    const previous=limit
    limit+=12
    renderList(false,previous)
    if(button.hidden || button.matches(':focus-visible')) $('#grid').children[previous]?.querySelector('h3 button')?.focus({preventScroll:true})
  },
  forward:()=>$('#picks').scrollBy({left:$('#picks').firstElementChild.offsetWidth+16,behavior:'smooth'}),
  back:()=>$('#picks').scrollBy({left:-$('#picks').firstElementChild.offsetWidth-16,behavior:'smooth'}),
  cart:renderCart,faves:showFavorites,detail,favorite:toggleFavorite,add:p=>add(p),addMany:()=>add(currentItem,quantity),
  less:(p,b)=>adjust(p,b.dataset.scope,-1),moreOne:(p,b)=>adjust(p,b.dataset.scope,1),
  remove:p=>{cart.delete(p.id);sync();renderCart()},copy:copyCart,privacy,
  clearCart:()=>{cart.clear();sync();closePanel();notify('Carrinho apagado.')},
  clearFavorites:()=>{favorites.clear();sync();renderList(false);closePanel();notify('Favoritos apagados.')}
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-slide],[data-action],[data-category]')
  if(!b) return
  if(b.hasAttribute('data-slide')) return changeSlide(+b.dataset.slide)
  if(b.hasAttribute('data-category')) return choose(b.dataset.category)
  const action=b.dataset.action
  if(!ready && ['categories','guide','onlyFavorites','cart','faves','clearCart','clearFavorites'].includes(action)){
    return openPanel('Catálogo',`<div class="stack"><p>${failed?'O catálogo não respondeu. Tente novamente em instantes.':'Estamos carregando os produtos. Tente novamente em alguns segundos.'}</p>${contact()}</div>`,'notice')
  }
  actions[action]?.(products[b.dataset.i],b)
})
load()

