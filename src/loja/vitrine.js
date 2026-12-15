const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const panel = $('#panel')
const query = $('#query')
let category=''
const order = $('#order')
const currency = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'})
const money = value => currency.format(value)
const e = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
const whatsapp = message => 'https://wa.me/5579996551400?text=' + encodeURIComponent(message)
const external = 'target="_blank" rel="noopener noreferrer"'
const icons = {
  home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
  videos:'M3 5h18v14H3ZM10 9l5 3-5 3Z',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m-5 0 5-5',
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
  addBag:'M4 7h15l1 13H4L4 7ZM9 8V6a3 3 0 0 1 6 0v2m-3 3v6m-3-3h6',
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

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const hero = $('.hero')
const film = $('.hero video')
const stage = $('.stage')
const clips = $$('.reel video')
const seek = $('.transport input')
const posters = ['./loja/filmes/escape.webp','./loja/filmes/motor.webp']
let current=0, heroVisible=true, visible=false, muted=true
let heroPaused=motion.matches, paused=motion.matches
function control(action,glyph,title){
  const b=$('[data-action="'+action+'"]')
  if(b.title===title) return
  b.title=title
  b.setAttribute('aria-label',title)
  b.innerHTML=icon(glyph)
}
function prepare(i) {
  const v=clips[i]
  if(!v.hasAttribute('src')) {
    v.poster=posters[i]
    v.src=v.dataset.src
  }
  return v
}
function togglePlayback(v,play,fail){
  if(!play){v.pause();return}
  if(!v.paused) return
  v.play().catch(err=>{
    if(err.name!=='AbortError' && v.paused && (v===film || v===clips[current])) fail()
  })
}
function syncShow(){
  const canPlay=!document.hidden && !panel.open
  const active=visible || document.fullscreenElement===stage || stage.classList.contains('large')
  togglePlayback(film,canPlay && heroVisible && !heroPaused && !active,()=>{
    heroPaused=true
    control('toggleShow','play','Reproduzir capa')
  })
  control('toggleShow',heroPaused?'play':'pause',heroPaused?'Reproduzir capa':'Pausar capa')
  clips.forEach((v,i)=>{
    const run=i===current && active && canPlay && !paused
    if(run) { prepare(i);v.muted=muted }
    togglePlayback(v,run,()=>{
      if(!muted) { muted=true;syncShow();return }
      paused=true
      control('play','play','Reproduzir')
    })
  })
  control('play',paused?'play':'pause',paused?'Reproduzir':'Pausar')
  control('sound',muted?'mute':'sound',muted?'Ativar som':'Silenciar')
}
film.muted=true
film.autoplay=!motion.matches
film.addEventListener('playing',()=>film.classList.add('playing'))
film.addEventListener('error',()=>film.classList.remove('playing'))
function changeClip(index,direction=1){
  const next=(index+clips.length)%clips.length
  if(next!==current){
    const last=clips[current]
    last.pause()
    last.hidden=true
    current=next
    const v=prepare(next)
    v.hidden=false
    v.currentTime=0
    seek.value=0
    if(!motion.matches) v.animate([{transform:'translateX('+direction*100+'%)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.7,.25,1)'})
    $('.peek img').src=posters[1-current]
    $$('[data-clip]').forEach((b,i)=>b.setAttribute('aria-pressed',i===current))
  }
  paused=false
  syncShow()
}
clips.forEach((v,i)=>{
  v.onended=()=>{if(i===current&&!paused) changeClip(i+1)}
  v.ontimeupdate=()=>{
    if(current===i && v.duration) seek.value=1000*v.currentTime/v.duration
  }
  v.onpause=()=>{if(i===current && visible && !document.hidden && !panel.open && !v.ended && v.paused){paused=true;control('play','play','Reproduzir')}}
  v.onplaying=()=>{if(i===current)control('play','pause','Pausar')}
})
seek.oninput=()=>{
  const v=clips[current]
  if(v.duration)v.currentTime=v.duration*seek.value/1000
}
function playClip(){paused=!clips[current].paused;syncShow()}
let start,swiped=false
$('.reel').addEventListener('touchstart',ev=>{
  start=ev.touches.length===1?ev.touches[0]:null
  swiped=false
},{passive:true})
$('.reel').addEventListener('touchend',ev=>{
  if(!start)return
  const t=ev.changedTouches[0],dx=t.clientX-start.clientX
  if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(t.clientY-start.clientY)*1.4){
    swiped=true
    changeClip(current+1,Math.sign(-dx))
  }
  start=null
},{passive:true})
$('.reel').onclick=()=>{if(!swiped)playClip();swiped=false}
function enlarge(element,video){
  if(document.fullscreenElement) return document.exitFullscreen()
  const fallback=()=>{
    if(video.webkitEnterFullscreen && video.readyState>0) {
      try {video.webkitEnterFullscreen();return} catch {}
    }
    element.classList.toggle('large')
    syncShow()
  }
  if(element.classList.contains('large')){element.classList.remove('large');syncShow();return}
  if(!element.requestFullscreen) return fallback()
  element.requestFullscreen().catch(fallback)
}
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape') {$$('.large').forEach(el=>el.classList.remove('large'));syncShow()}
})
document.addEventListener('fullscreenchange',syncShow)
document.addEventListener('visibilitychange',syncShow)
motion.addEventListener('change',()=>{paused=heroPaused=motion.matches;syncShow()})
new IntersectionObserver(([entry])=>{
  heroVisible=entry.isIntersecting
  syncShow()
}).observe(hero)
const nearby=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  if(!motion.matches){prepare(current).preload='metadata'}
  else clips[current].poster=posters[current]
  nearby.disconnect()
},{rootMargin:'300px'})
nearby.observe(stage)
new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.45 || entry.intersectionRect.height>innerHeight*.6
  syncShow()
},{threshold:[0,.25,.45,.65]}).observe(stage)
syncShow()
const nav=$$('#links a').map(a=>[a,$(a.hash)])
let lastSection,frame=0
function activePage(){
  frame=0
  const hash=innerHeight+scrollY>=document.documentElement.scrollHeight-3?'#contato':
    nav.filter(([,s])=>s.getBoundingClientRect().top<120).at(-1)?.[0].hash || '#inicio'
  if(lastSection!==hash){
    $$('#links a,.dock a').forEach(a=>a.hash===hash?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
    lastSection=hash
  }
  $('.top').classList.toggle('compact',scrollY>40)
}
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(activePage)},{passive:true})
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
let ready=false, failed=false, demo=false, limit=12, currentItem, quantity=1
const illustrative = p => /ilustrativ[ao]/i.test(p.description || '')
const descriptionText = p => (p.description || '').replace(/(?:Imagem ilustrativa|Foto ilustrativa|A embalagem da foto é ilustrativa)[^.]*\.?/gi, '').trim()
let onlyFavorites = false
const sample = p=>demo || p.id.startsWith('AMOSTRA-')
const label = p=>[p.name,p.volume].filter(Boolean).join(' ')
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
function sync(persist=true) {
  const count = [...cart.values()].reduce((a,b)=>a+b,0)
  $$('[data-count]').forEach(el=>{
    el.hidden=!count
    el.textContent=count
    el.parentElement.setAttribute('aria-label',`Abrir carrinho, ${count} ${count===1?'item':'itens'}`)
  })
  $$('[data-faves]').forEach(el=>{el.hidden=!favorites.size;el.textContent=favorites.size})
  const amount=totalPrice()
  $('#cart-label').textContent=count && amount.length<=10 && innerWidth>360 ? amount:'Carrinho'
  products.forEach(updateCard)
  if(!persist || !ready || failed) return
  try {
    localStorage.setItem('blackblue-cart',JSON.stringify(Object.fromEntries(cart)))
    localStorage.setItem('blackblue-favorites',JSON.stringify([...favorites]))
  } catch { /* The selection still works in memory. */ }
}
function photo(p,framed=false){
  const fit=framed && p.photoFit==='cover'
  const pos=/^\d+(?:\.\d+)?% \d+(?:\.\d+)?%$/.test(p.photoPosition) ? p.photoPosition : '50% 50%'
  const src=/^(https:\/\/|\.\/|\/(?!\/)|assets\/)/i.test(p.image||'') ? p.image : ''
  return `<span class="photo${fit?' cover':''}">${src?`<img src="${e(src)}" alt="${e(label(p))}" loading="lazy" decoding="async" style="object-position:${fit?pos:'50% 50%'}">`:'<span class="unavailable">Sem foto</span>'}</span>`
}
document.addEventListener('error',ev=>{
  if(ev.target.parentNode && ev.target.matches?.('.photo img')) ev.target.parentNode.innerHTML='<span class="unavailable">Foto indisponível</span>'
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
      <div class="buy">
        <strong>${money(p.price)}</strong>
        <button class="icon add" data-action="add" data-i="${p.index}" aria-label="Adicionar ${e(label(p))} ao carrinho">${icon('addBag')}<span class="in-cart" hidden></span></button>
      </div>

    </div>
  </article>`
}
function mini(p){
  return `<button class="mini" data-action="detail" data-i="${p.index}">
    ${photo(p)}<span><strong>${e(p.name)}</strong><small>${p.volume?e(p.volume)+' · ':''}${money(p.price)}${sample(p)?' · Amostra':''}</small></span>${icon('right')}</button>`
}
function renderCategories(){
  const tiles=$('#tiles')
  const position=tiles.scrollLeft
  tiles.innerHTML=['',...categories].map(cat=>`<button class="tile" data-category="${e(cat)}" aria-pressed="${cat===category}">${e(cat||'Todos')}</button>`).join('')
  tiles.scrollLeft=position
}
const fold=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
function near(a,b){
  if(Math.abs(a.length-b.length)>1)return false
  if(a.length>b.length)return near(b,a)
  let i=0
  while(i<a.length && a[i]===b[i])i++
  if(i===a.length)return true
  if(a.length!==b.length)return a.slice(i)===b.slice(i+1)
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2))
}
function match(p,tokens,whole) {
  if(!whole)return 1
  if(p.full===whole || p.nameKey===whole)return 5
  if(p.nameKey.includes(whole))return 4
  if(p.categoryKey.includes(whole))return 3
  if(p.key.includes(whole)||tokens.every(t=>p.key.includes(t)))return 2
  return 0
}
function findMatches(){
  const words=fold(query.value),tokens=words.split(' '),whole=normalize(words)
  const subset=products.filter(p=>(!category||p.category===category)&&(!onlyFavorites||favorites.has(p.id)))
  let result=[]
  for(const p of subset){
    p.rank=match(p,tokens,whole)
    if(p.rank)result.push(p)
  }
  if(!result.length && tokens.some(t=>t.length>=4)){
    result=subset.filter(p=>tokens.every(t=>p.key.includes(t)||(t.length>=4&&p.words.some(w=>near(t,w)))) )
  }
  if(order.value==='name')result.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'))
  else if(order.value!=='original')result.sort((a,b)=>(a.price-b.price)*(order.value==='down'?-1:1))
  else if(whole)result.sort((a,b)=>b.rank-a.rank)
  return result
}
function suggestions(result){
  const box=$('#suggestions')
  const q=fold(query.value)
  const hints=[]
  if(q && document.activeElement===query){
    for(const {name} of result){
      if(fold(name)!==q&&!hints.includes(name))hints.push(name)
      if(hints.length===3)break
    }
  }
  const markup=hints.map(n=>`<button data-suggestion="${e(n)}">${e(n)}</button>`).join('')
  if(box.dataset.markup!==markup){box.innerHTML=markup;box.dataset.markup=markup}
  box.hidden=!hints.length
}
function nodeFor(p){
  if(!p.node){
    const tpl=document.createElement('template')
    tpl.innerHTML=card(p)
    p.node=tpl.content.firstElementChild
    updateCard(p)
  }
  return p.node
}
function updateCard(p){
  if(!p.node)return
  const button=p.node.querySelector('.add')
  const units=cart.get(p.id)||0
  const indicator=button.querySelector('.in-cart')
  indicator.textContent=units||''
  indicator.hidden=!units
  button.setAttribute('aria-label',`Adicionar ${label(p)} ao carrinho${units?`, ${units} no carrinho`:''}`)
  const fav=p.node.querySelector('.favorite')
  const saved=favorites.has(p.id)
  fav.setAttribute('aria-pressed',saved)
  fav.setAttribute('aria-label',`${saved?'Remover dos favoritos':'Adicionar aos favoritos'} — ${label(p)}`)
}
function renderList(reset=true){
  if(reset)limit=12
  $('#erase').hidden=!query.value
  if(!ready)return
  const result=findMatches()
  const filtering=!!category||!!query.value||onlyFavorites
  $('#only-favorites').setAttribute('aria-pressed',onlyFavorites)
  $('#clear').hidden=!filtering && order.value==='original'
  const count=`${result.length} ${result.length===1?'produto':'produtos'}${result.some(sample)?' · Preços de amostra são ilustrativos.':''}`
  if($('#total').textContent!==count)$('#total').textContent=count
  const grid=$('#grid')
  if(!result.length){
    grid.innerHTML=`<div class="empty">${icon('search')}<h3>${filtering?'Nenhum produto encontrado.':'Sem produtos disponíveis no momento.'}</h3>${filtering?'<p>Tente outro nome ou remova os filtros.</p><button class="primary" data-action="clear">Ver todos os produtos</button>':contact()}</div>`
  }else{
    const nodes=result.slice(0,limit).map(nodeFor)
    const keep=new Set(nodes)
    for(const child of [...grid.children])if(!keep.has(child))child.remove()
    nodes.forEach((node,i)=>{if(grid.children[i]!==node)grid.insertBefore(node,grid.children[i]||null)})
  }
  $('#more').hidden=limit>=result.length
  suggestions(result)
}
let inflight,controller,lastRead=0,pending,stored=''
function apply(records){
  if(panel.open && ready){pending=records;return}
  pending=null
  const previous=new Map(products.map(p=>[p.id,p]))
  $('#categorias').hidden=false
  products=records.map((p,index)=>{
    const old=previous.get(p.id)
    if(old && old.index===index && old.raw===JSON.stringify(p))return old
    const nameKey=normalize(p.name),categoryKey=normalize(p.category)
    const words=fold([p.name,p.category].join(' ')).split(' ')
    return {...p,index,nameKey,categoryKey,raw:JSON.stringify(p),full:normalize(label(p)),
      key:normalize([p.name,p.volume,p.description,p.category,p.usage,p.id].join(' ')),words:[...words,nameKey,categoryKey]}
  })
  categories=[...new Set(products.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
  const valid=new Set(products.map(p=>p.id))
  const items=ready?Object.fromEntries(cart):read('blackblue-cart',{})
  cart=new Map(Object.entries(items).filter(([id,n])=>valid.has(id)&&Number.isInteger(n)&&n>0&&n<=99))
  const saved=ready?[...favorites]:read('blackblue-favorites',[])
  favorites=new Set(Array.isArray(saved)?saved.filter(id=>valid.has(id)):[])
  category=categories.includes(category)?category:''
  renderCategories()
  ready=true
  failed=false
  sync(false)
  renderList(false)
  const picks=products.filter(p=>/v-floc|blend spray|intense|shiny|restaurax|izer/i.test(p.name))
  $('#ofertas').hidden=picks.length<2
  $('#picks').innerHTML=picks.map(mini).join('')
  updatePicks()
  $('#grid').setAttribute('aria-busy','false')
}
function load(){
  if(inflight)return inflight
  inflight=refresh().finally(()=>{inflight=null})
  return inflight
}
async function refresh(){
  if(!ready){
    $('#grid').setAttribute('aria-busy','true')
    $('#total').textContent='Carregando catálogo…'
  }
  controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),12000)
  try{
    const {loadCatalog,cacheKey}=await import('../catalogo.js')
    if(!ready && cacheKey){
      const cache=read(cacheKey,null)
      if(cache && Date.now()-cache.time<3600000 && Array.isArray(cache.rows)){
        apply(cache.rows)
        stored=JSON.stringify(cache.rows)
      }
    }
    const data=await loadCatalog(controller.signal)
    demo=!data.enabled
    const records=demo?(await import('../amostra.js')).default:data.products
    const value=JSON.stringify(records)
    if(value!==stored){
      apply(records)
      stored=value
    }
    lastRead=Date.now()
    $('#terms').textContent='Confirme preços e disponibilidade com a loja pelo WhatsApp.'
    if(cacheKey)try{localStorage.setItem(cacheKey,JSON.stringify({time:lastRead,rows:records}))}catch{}
  }catch(err){
    if(ready){
      $('#terms').textContent='Sem atualização no momento. Confirme os valores pelo WhatsApp.'
      return
    }
    failed=true
    $('#total').textContent='Catálogo indisponível no momento.'
    $('#grid').innerHTML=`<div class="empty"><button data-action="reload" class="secondary">Tentar novamente</button>${contact()}</div>`
  }finally{
    clearTimeout(timer)
    $('#grid').setAttribute('aria-busy','false')
  }
}
function refreshIfNeeded(){
  if(!document.hidden && Date.now()-lastRead>30000)load()
}
setInterval(refreshIfNeeded,90000)
document.addEventListener('visibilitychange',refreshIfNeeded)
window.addEventListener('pageshow',refreshIfNeeded)
window.addEventListener('online',load)
window.addEventListener('pagehide',()=>controller?.abort())
function choose(cat='',go=true){
  closePanel()
  category=cat
  query.value=''
  onlyFavorites=false
  if(!go)order.value='original'
  renderList()
  $$('.tile').forEach(b=>{
    const selected=b.dataset.category===cat
    b.setAttribute('aria-pressed',selected)
    if(selected)$('#tiles').scrollLeft=b.offsetLeft-12
  })
  if(go && ($('#produtos').getBoundingClientRect().top<0||scrollY<hero.offsetHeight-20))$('#produtos').scrollIntoView()
  if(!motion.matches)$('#grid').animate([{transform:'translateY(5px)'},{transform:'none'}],{duration:160})
}
function updatePicks(){
  const row=$('#picks')
  $('[data-action=back]').disabled=row.scrollLeft<=1
  $('[data-action=forward]').disabled=row.scrollLeft+row.clientWidth>=row.scrollWidth-1
}
$('#picks').addEventListener('scroll',updatePicks,{passive:true})
window.addEventListener('resize',updatePicks)
query.addEventListener('input',()=>renderList())
query.addEventListener('focus',()=>{if(ready)suggestions(findMatches())})
query.addEventListener('keydown',ev=>{if(ev.key==='Enter'){query.blur();$('#suggestions').hidden=true}})
document.addEventListener('focusin',ev=>{if(ev.target!==query&&!ev.target.closest('#suggestions'))$('#suggestions').hidden=true})
document.addEventListener('click',ev=>{if(!ev.target.closest('#suggestions,.searchbox'))$('#suggestions').hidden=true})
order.addEventListener('change',()=>renderList())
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
    if(pending){apply(pending);pending=null}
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
        ${p.image?`<button class="zoom-trigger" data-action="zoom" aria-label="Ampliar foto">${photo(p,true)}${icon('expand')}</button>`:photo(p,true)}${favoriteButton(p)}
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
    <h3>Sua seleção</h3><p>Este navegador guarda os códigos e as quantidades no carrinho e os códigos dos seus favoritos. Também armazena temporariamente o catálogo público para acelerar a consulta. Você pode apagar suas seleções a qualquer momento.</p>
    <h3>Serviços externos</h3><p>Ao abrir o WhatsApp, a lista do orçamento vai no link da conversa. A loja recebe a mensagem quando você confirma o envio. O WhatsApp, o Instagram e o Google Maps têm suas próprias políticas de privacidade.</p>
    <button data-action="clearCart" class="secondary">Apagar meu carrinho</button>
    <button data-action="clearFavorites" class="secondary">Apagar meus favoritos</button>
  </div>`,'privacy')
}
const actions={
  menu:()=>openPanel('Menu',`<div class="stack"><nav>${$$('#links a').map(a=>`<a href="${a.hash}" data-action="close">${a.textContent}</a>`).join('')}<a href="#ofertas" data-action="close" ${$('#ofertas').hidden?'hidden':''}>Em destaque</a></nav>${contact()}</div>`),
  close:closePanel, prev:()=>changeClip(current+1,-1),next:()=>changeClip(current+1),
  toggleShow:()=>{heroPaused=!heroPaused;syncShow()},
  expandHero:()=>enlarge(hero,film),expand:()=>enlarge(stage,prepare(current)),
  play:playClip,sound:()=>{muted=!muted;if(!muted)paused=false;syncShow()},
  slideCats:()=>{
    const row=$('#tiles')
    row.scrollLeft=row.scrollLeft+row.clientWidth>=row.scrollWidth-3?0:row.scrollLeft+row.clientWidth*.76
  },
  search:()=>{$('#produtos').scrollIntoView({behavior:'instant'});query.focus({preventScroll:true})},
  erase:()=>{query.value='';query.focus({preventScroll:true});renderList()},
  zoom:()=>{
    $('#zoom div').innerHTML=photo(currentItem)
    $('#zoom').showModal()
  },
  closeZoom:()=>$('#zoom').close(),
  categories:()=>guide(true),guide:()=>guide(false),
  clear:()=>choose('',false), reload:load,
  onlyFavorites:()=>{onlyFavorites=!onlyFavorites;renderList()},
  more:(_p,button)=>{
    const previous=limit
    limit+=12
    renderList(false,previous)
    if(button.hidden || button.matches(':focus-visible')) $('#grid').children[previous]?.querySelector('h3 button')?.focus({preventScroll:true})
  },
  forward:()=>$('#picks').scrollBy({left:$('#picks').firstElementChild.offsetWidth+16,behavior:motion.matches?'instant':'smooth'}),
  back:()=>$('#picks').scrollBy({left:-$('#picks').firstElementChild.offsetWidth-16,behavior:motion.matches?'instant':'smooth'}),
  cart:renderCart,faves:showFavorites,detail,favorite:toggleFavorite,add:p=>add(p),addMany:()=>add(currentItem,quantity),
  less:(p,b)=>adjust(p,b.dataset.scope,-1),moreOne:(p,b)=>adjust(p,b.dataset.scope,1),
  remove:p=>{cart.delete(p.id);sync();renderCart()},copy:copyCart,privacy,
  clearCart:()=>{cart.clear();sync();closePanel();notify('Carrinho apagado.')},
  clearFavorites:()=>{favorites.clear();sync();renderList(false);closePanel();notify('Favoritos apagados.')}
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-clip],[data-action],[data-category],[data-suggestion]')
  if(!b) return
  if(b.hasAttribute('data-clip')) return changeClip(+b.dataset.clip)
  if(b.hasAttribute('data-suggestion')){
    query.value=b.dataset.suggestion
    query.blur()
    renderList()
    return
  }
  if(b.hasAttribute('data-category')) return choose(b.dataset.category)
  const action=b.dataset.action
  if(!ready && ['categories','guide','onlyFavorites','cart','faves','clearCart','clearFavorites'].includes(action)){
    return openPanel('Catálogo',`<div class="stack"><p>${failed?'O catálogo não respondeu. Tente novamente em instantes.':'Estamos carregando os produtos. Tente novamente em alguns segundos.'}</p>${contact()}</div>`,'notice')
  }
  actions[action]?.(products[b.dataset.i],b)
})
load()

