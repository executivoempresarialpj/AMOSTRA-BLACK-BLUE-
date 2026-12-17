import {goals as guideGoals, conversation, parseRequest, recommend, initialState, caution, costPerLiter, kitStepCount, availableBrands, brandLabel, kitAlternatives} from './consultor.js'
const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const panel = $('#panel')
const query = $('#query')
const filter = $('#filter')
const order = $('#order')
const currency = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'})
const money = value => currency.format(value)
let pixDiscount = 10
const reais = cents => money(cents / 100)
function prices(p, qty=1){
  const card = Math.round(p.price * 100)
  const pix = Math.round(card * (100 - pixDiscount) / 100)
  return {pix:pix * qty, card:card * qty}
}
function priceBlock({pix,card}){
  return `<span class="prices"><span class="pix"><span class="pix-label">No Pix</span> <b>${reais(pix)}</b></span>
    <span class="credit"><b>${reais(card)}</b> no cartão parcelado</span></span>`
}
const e = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
let whatsappNumber = '5579996551400'
const whatsapp = message => 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent('Olá! ' + message)
const external = 'target="_blank" rel="noopener noreferrer"'
const icons = {
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m-5 0 5-5',
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',

  bag:'M5 7h14l1.1 12a2 2 0 0 1-2 2H5.9a2 2 0 0 1-2-2L5 7ZM8.5 9V6a3.5 3.5 0 0 1 7 0v3',
  search:'M17.5 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.2 5.6 5.6',
  heart:'M12 21 3.4 12.4C-1.8 6.6 5.9-1 11.5 5.1l.5.6.5-.6c5.6-6.1 13.3 1.5 8.1 7.3Z',
  wa:'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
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
function icon(name) {
  if(name==='wa') {
    return `<svg class="whatsapp-logo" aria-hidden="true" viewBox="0 0 24 24" fill="white"><path d="${icons.wa}"/></svg>`
  }
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
}
$$('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)))

const hero = $('.hero')
const [heroTitle, heroAccent] = $$('.hero h1 span')
const heroFilm = $('#hero-film')
const exploreTitle = $('#explore span')
const slides = [
  {title:heroTitle.textContent, accent:heroAccent.textContent, action:exploreTitle.textContent},
  {title:'Limpeza que se vê', accent:'Brilho que fica', action:'Ver Catálogo'},
  {title:'Proteção para a pintura', accent:'Brilho por mais tempo', action:'Ver Produtos', category:'Proteção e brilho'}
]
const filmIndex = 1
const media = $$('.slides .slide')
const toggle = $('[data-action=toggleShow]')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let current = 0, paused = motion.matches, inView = true
let timer, playbackRequest = 0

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
function advanceFilm() {
  if(current===filmIndex && canRun()) changeSlide(current+1)
}
function syncShow() {
  syncClips()
  clearTimeout(timer)
  const request = ++playbackRequest
  if(current!==filmIndex || !canRun()) heroFilm.pause()
  if(!canRun()) return
  if(current!==filmIndex) {
    timer = setTimeout(()=>changeSlide(current+1),8000)
    return
  }
  if(heroFilm.error || heroFilm.ended) return advanceFilm()
  // Leave time to see the poster if autoplay is blocked or the video stalls.
  timer = setTimeout(advanceFilm,12000)
  heroFilm.play()?.catch(()=>{
    if(request===playbackRequest && current===filmIndex && canRun()) {
      clearTimeout(timer)
      timer = setTimeout(advanceFilm,6500)
    }
  })
}
heroFilm.addEventListener('ended',advanceFilm)
heroFilm.addEventListener('playing',()=>{
  if(current!==filmIndex || !canRun()) heroFilm.pause()
  else media[filmIndex].classList.add('has-played')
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
  if(current===filmIndex && previous!==filmIndex) {
    media[filmIndex].classList.remove('has-played')
    if(heroFilm.currentTime) heroFilm.currentTime=0
  }
  const {title, accent, action} = slides[current]
  hero.classList.toggle('showing-film',current===filmIndex)
  media.forEach((el,n) => el.classList.toggle('shown', n===current))
  $$('[data-slide]').forEach((b,n) => b.setAttribute('aria-pressed', n===current))
  heroTitle.textContent = title
  heroAccent.textContent = accent
  exploreTitle.textContent = action
  if(previous!==current){
    $('#message').classList.remove('reveal')
    requestAnimationFrame(()=>requestAnimationFrame(()=>$('#message').classList.add('reveal')))
  }
  syncShow()
}
window.addEventListener('blackblue:site-settings', event => {
  const config = event.detail || {}
  const copy = config.copy || {}
  if (/^55\d{10,11}$/.test(copy.whatsapp || '')) whatsappNumber = copy.whatsapp
  const discount = Number(copy.pixDiscount)
  if (Number.isInteger(discount) && discount >= 0 && discount <= 30) pixDiscount = discount
  const keys = [
    ['heroTitle','heroAccent'],
    ['heroVideoTitle','heroVideoAccent'],
    ['heroPhotoTitle','heroPhotoAccent']
  ]
  for (let i = 0; i < keys.length; i++) {
    if (copy[keys[i][0]]) slides[i].title = copy[keys[i][0]]
    if (copy[keys[i][1]]) slides[i].accent = copy[keys[i][1]]
  }
  changeSlide(current)
  if (categories.length) renderCategories()
})
// A galeria e a capa têm estados de reprodução independentes.
const {syncClips,playClip,toggleSound,expandClip}=createGallery()
function createGallery(){
  const stage = $('.stage')
  const clips = $$('.reel video')
  const seek = $('.transport input')
  const posters = ['./loja/filmes/escape.webp','./loja/filmes/motor.webp']
  let current=0, visible=false, muted=true
  let paused=motion.matches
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
      if(err.name!=='AbortError' && v.paused && v===clips[current]) fail()
    })
  }
  function syncClips(){
    const canPlay=!document.hidden && !panel.open
    const active=visible || document.fullscreenElement===stage || stage.classList.contains('large')
    clips.forEach((v,i)=>{
      const run=i===current && active && canPlay && !paused
      if(run) { prepare(i);v.muted=muted }
      togglePlayback(v,run,()=>{
        if(!muted) { muted=true;syncClips();return }
        paused=true
        control('play','play','Reproduzir')
      })
    })
    control('play',paused?'play':'pause',paused?'Reproduzir':'Pausar')
    control('sound',muted?'mute':'sound',muted?'Ativar som':'Silenciar')
  }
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
    }
    paused=false
    syncClips()
  }
  clips.forEach((v,i)=>{
    v.onended=()=>{if(i===current&&!paused) changeClip(i+1)}
    v.ontimeupdate=()=>{
      if(current!==i || !v.duration)return
      seek.value=1000*v.currentTime/v.duration
      if(!paused && visible && v.duration-v.currentTime<3 && !navigator.connection?.saveData){
        const next=clips[1-i]
        if(!next.hasAttribute('src')){
          next.preload='auto'
          prepare(1-i)
        }
      }
    }
    v.onpause=()=>{if(i===current && visible && !document.hidden && !panel.open && !v.ended && v.paused){paused=true;control('play','play','Reproduzir')}}
    v.onplaying=()=>{if(i===current)control('play','pause','Pausar')}
  })
  seek.oninput=()=>{
    const v=clips[current]
    if(v.duration)v.currentTime=v.duration*seek.value/1000
  }
  stage.addEventListener('keydown',ev=>{
    if(ev.target===stage && ['ArrowLeft','ArrowRight'].includes(ev.key)){
      ev.preventDefault()
      changeClip(current+1,ev.key==='ArrowRight'?1:-1)
    }
  })
  function playClip(){paused=!clips[current].paused;syncClips()}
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
      syncClips()
    }
    if(element.classList.contains('large')){element.classList.remove('large');syncClips();return}
    if(!element.requestFullscreen) return fallback()
    element.requestFullscreen().catch(fallback)
  }
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape') {$$('.large').forEach(el=>el.classList.remove('large'));syncClips()}
  })
  document.addEventListener('fullscreenchange',syncClips)
  motion.addEventListener('change',()=>{paused=motion.matches;syncClips()})
  const nearby=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return
    if(!motion.matches){prepare(current).preload='metadata'}
    else clips[current].poster=posters[current]
    nearby.disconnect()
  },{rootMargin:'300px'})
  nearby.observe(stage)
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.45 || entry.intersectionRect.height>innerHeight*.6
    syncClips()
  },{threshold:[0,.25,.45,.65]}).observe(stage)
  return {
    syncClips,playClip,
    toggleSound(){muted=!muted;if(!muted)paused=false;syncClips()},
    expandClip(){enlarge(stage,prepare(current))}
  }
}
updateToggle()
changeSlide(matchMedia('(max-width:700px),(orientation:portrait)').matches ? filmIndex : 0)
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
  [['Lavagem','Lavagem automotiva'],'Produtos para lavagem','Remover sujeira da pintura','lavagem'],
  [['Proteção e brilho','Ceras e proteção'],'Proteção e brilho','Proteger a pintura e realçar o brilho','pintura'],
  [['Limpeza interna'],'Interior','Limpar bancos e revestimentos','interior'],
  [['Pneus e acabamento','Pneus'],'Pneus','Cuidar dos pneus e borrachas','pneus'],
  [['Vidros'],'Vidros','Limpar os vidros','vidros'],
  [['Plásticos'],'Plásticos','Renovar as peças plásticas','plasticos']
]
let products=[], categories=[], favorites = new Set(), cart = new Map()
let ready=false, failed=false, demo=false, limit=12, currentItem, quantity=1, pendingCategory=''
const cleanPhoto=value=>String(value||'').replace(/\(?\s*(?:a embalagem da foto é|(?:fotos?|imagens?|imagem|fotografias?)(?: (?:do produto|da embalagem))?(?: (?:são|é))?)\s+(?:(?:meramente|apenas|puramente)\s+)*ilustrativas?\s*\)?[.!]?/gi,' ').trim()
const descriptionText=p=>p.description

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
  $('[data-cart-amount]').textContent = 'No Pix '+reais(totals().pix)
  products.forEach(updateCard)
  if(!persist || !ready || failed) return
  try {
    localStorage.setItem('blackblue-cart',JSON.stringify(Object.fromEntries(cart)))
    localStorage.setItem('blackblue-favorites',JSON.stringify([...favorites]))
  } catch { /* The selection still works in memory. */ }
}
const photoSource = value => /^(https:\/\/|\.\/|\/(?!\/)|assets\/)/i.test(value||'') ? value : ''
const findCategory = names => names.map(name=>categories.find(c=>normalize(c)===normalize(name))).find(Boolean)
function renderCategories(){
  const tiles=portraits.map(([names,short,,image])=>({cat:findCategory(names),short,image})).filter(v=>v.cat)
  categories.forEach(cat=>{
    if(tiles.length<6 && !tiles.some(t=>t.cat===cat)) tiles.push({cat,short:cat,image:'pintura'})
  })
  $('#tiles').innerHTML=tiles.map(({cat,short,image})=>`<button class="tile" data-category="${e(cat)}" aria-label="${e(cat)}" aria-pressed="false">
    <img class="tile-art" src="${e(window.blackBlueCategoryImages?.[image] || "./loja/categorias/" + image + ".webp")}" alt="" loading="lazy" width="480" height="420">
    <span>${e(short)}</span></button>`).join('')
  filter.innerHTML='<option value="">Categorias</option>'+categories.map(c=>`<option value="${e(c)}">${e(c)}</option>`).join('')
  $('#categorias').hidden=!tiles.length
}
function photo(p,{framed=false,eager=false}={}){
  const fit=framed && p.photoFit==='cover'
  const pos=/^\d+(?:\.\d+)?% \d+(?:\.\d+)?%$/.test(p.photoPosition) ? p.photoPosition : '50% 50%'
  const src=photoSource(p.image)
  return `<span class="photo${fit?' cover':''}">${src?`<img src="${e(src)}" alt="${e(label(p))}" loading="${eager?'eager':'lazy'}" decoding="async" style="object-position:${fit?pos:'50% 50%'}">`:'<span class="unavailable">Sem foto</span>'}</span>`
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
      <button class="image-trigger" ${show} aria-label="Ver detalhes de ${e(label(p))}">${photo(p,{framed:true})}</button>
      <div class="photo-tags">
        ${p.volume?`<span class="tag">${e(p.volume)}</span>`:''}
      </div>
    </div>
    <div class="card-body">
      ${typeLabel(p)}
      <h3><button ${show}>${e(p.name)}</button></h3>
      ${descriptionText(p)?`<p class="desc">${e(descriptionText(p))}</p>`:''}
      <div class="buy">
        ${priceBlock(prices(p))}
        <button class="icon add" data-action="add" data-i="${p.index}" aria-label="Adicionar ${e(label(p))} ao carrinho">${icon('plus')}<span class="in-cart" hidden></span></button>
      </div>
      <button class="details" ${show}>Ver detalhes ${icon('right')}</button>
    </div>
  </article>`
}
function mini(p,eager=false){
  return `<button class="mini" data-action="detail" data-i="${p.index}">
    ${photo(p,{eager})}<span><strong>${e(p.name)}</strong><small>${e(p.volume)}${sample(p)?' · Amostra':''}</small>${priceBlock(prices(p))}</span>${icon('right')}</button>`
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
  const category=filter.value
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
  if(!ready)return
  const result=findMatches()
  const filtering=!!filter.value||!!query.value||onlyFavorites
  $('#only-favorites').setAttribute('aria-pressed',onlyFavorites)
  $('#clear').hidden=!filtering && order.value==='original'
  const count=`${result.length} ${result.length===1?'produto':'produtos'}${result.some(sample)?' · Preços de amostra são ilustrativos.':''}`
  if($('#total').textContent!==count)$('#total').textContent=count
  const grid=$('#grid')
  if(!result.length){
    grid.innerHTML=`<div class="empty">${icon('search')}<h3>${filtering?'Nenhum Produto Encontrado':'Catálogo Indisponível'}</h3>${filtering?'<p>Tente outro nome ou remova os filtros.</p><button class="primary" data-action="clear">Ver todos os produtos</button>':contact()}</div>`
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
    return {...p,description:cleanPhoto(p.description),usage:cleanPhoto(p.usage),index,nameKey,categoryKey,raw:JSON.stringify(p),full:normalize(label(p)),
      key:normalize([p.name,p.volume,p.description,p.category,p.usage,p.id].join(' ')),words:[...words,nameKey,categoryKey]}
  })
  categories=[...new Set(products.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
  const valid=new Set(products.map(p=>p.id))
  const items=ready?Object.fromEntries(cart):read('blackblue-cart',{})
  cart=new Map(Object.entries(items).filter(([id,n])=>valid.has(id)&&Number.isInteger(n)&&n>0&&n<=99))
  const saved=ready?[...favorites]:read('blackblue-favorites',[])
  favorites=new Set(Array.isArray(saved)?saved.filter(id=>valid.has(id)):[])
  const selected=ready?filter.value:pendingCategory
  renderCategories()
  filter.value=categories.find(c=>normalize(c)===normalize(selected))||''
  markCategory()
  ready=true
  failed=false
  sync(false)
  renderList(false)
  const picks=products.filter(p=>/v-floc|blend spray|intense|shiny|restaurax|izer/i.test(p.name))
  $('#ofertas').hidden=picks.length<2
  $('#picks').innerHTML=picks.map(p=>mini(p)).join('')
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
function markCategory(){
  $$('.tile').forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===filter.value))
}
function choose(cat='',go=true){
  detailScroll=null
  closePanel()
  pendingCategory=cat
  filter.value=categories.find(c=>normalize(c)===normalize(cat))||''
  order.value='original'
  query.value=''
  onlyFavorites=false
  renderList()
  markCategory()
  if(go) $('#produtos').scrollIntoView()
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
new IntersectionObserver(([entry])=>{
  catalogVisible=entry.isIntersecting
  if(ready) sync(false)
},{rootMargin:'-86px 0px -72px 0px'}).observe($('#produtos'))
filter.addEventListener('change',()=>{markCategory();renderList()})
order.addEventListener('change',()=>renderList())
$('#explore').addEventListener('click',()=>choose(slides[current].category,false))


let toastTimer
function notify(message,withCart=false,offer=""){
  clearTimeout(toastTimer)
  const toast=$('.toast')
  toast.innerHTML=`<span>${e(message)}</span>`+(withCart?'<button data-action="cart">Ver carrinho</button>':'')+offer
  toast.classList.toggle('with-offer',Boolean(offer))
  toast.hidden=false
  toastTimer=setTimeout(()=>toast.hidden=true,offer?12000:3500)
}
let detailScroll
function openPanel(title,markup,kind='drawer',preserve=false){
  const isDetail=kind==='detail'
  if(!panel.open)detailScroll=kind==='detail'?window.scrollY:null
  $('.toast').hidden=true
  panel.className=kind
  panel.querySelector('.inside').innerHTML=`<div class="row panel-head"><h2 id="dialog-title"${isDetail?' tabindex="-1" autofocus':''}>${e(title)}</h2>
    <button class="icon" aria-label="Fechar" data-action="close"${isDetail?'':' autofocus'}>${icon('x')}</button></div>
    ${isDetail?`<div class="detail-scroll">${markup}</div>`:markup}`
  if(!panel.open) {
    panel.showModal()
    syncShow()
  }
  if(preserve)return
  panel.scrollTo({top:0,behavior:'instant'})
  panel.querySelector('[autofocus]').focus({preventScroll:true})
}
function closePanel(){
  if(panel.open) panel.close()
}
panel.addEventListener('click',event=>{if(event.target===panel) closePanel()})
panel.addEventListener('close',()=>{
  if(!panel.open) {
    panel.querySelector('.inside').replaceChildren()
    if(detailScroll!=null && Math.abs(window.scrollY-detailScroll)>1)window.scrollTo({top:detailScroll,behavior:'instant'})
    detailScroll=null
    if(pending){apply(pending);pending=null}
    syncShow()
  }
})
function contact(msg='Gostaria de ajuda para escolher produtos para o meu carro.',text='Falar no WhatsApp'){
  return `<a href="${whatsapp(msg)}" ${external} class="secondary">${icon('wa')}${text}</a>`
}
function guide(showAll){
  if(!showAll)return renderAdvisor()
  const entries=showAll? categories.map(c=>[c,c]) :
    portraits.map(([names,,goal])=>[findCategory(names),goal]).filter(([cat])=>cat)
  const rows=entries.map(([cat,title])=>{
    const n=products.filter(p=>p.category===cat).length
    return `<button class="group row" data-category="${e(cat)}">${e(title)}<small>${n} ${n===1?'item':'itens'}</small></button>`
  }).join('')
  openPanel(showAll?'Todas As Categorias':'Ajuda Na Escolha',`<div class="stack"><div>${rows}</div>
    <button data-category="" class="primary">Ver todos os produtos</button>${contact()}</div>`)
}
let advisor=initialState(), advisorQuestion='', advisorActive=false, advisorFeedback='', advisorHistory=[]
let advisorManualRows=null, advisorMessage='', advisorOnly=false, lastRows=[]
const advisorNew=initialState
const advisorCost=p=>prices(p)[advisor.payment]
function advisorRows(){
 if(advisorManualRows){
   const current=advisorManualRows.map(row=>({...row,p:products.find(p=>p.id===row.p.id)}))
   if(current.every(row=>row.p)&& (advisor.budget==null||(advisor.mode==='kit'?advisorTotal(current,advisor.payment):Math.max(...current.map(row=>advisorCost(row.p)*row.qty)))<=Math.round(advisor.budget*100)))return current
   advisorManualRows=null
 }
 return recommend(products,advisor,advisorCost)
}
function advisorTotal(list,method){return list.reduce((sum,{p,qty=1})=>sum+prices(p,qty)[method],0)}
function advisorPrice(p,qty=1){
  const v=prices(p,qty)
  return `<div class="advisor-money"><span class="advisor-price">${reais(v.pix)} <small>no Pix</small></span><span class="advisor-card-price">${reais(v.card)} <small>no cartão</small></span></div>`
}
function renderAdvisor(restore){
  const active=guideGoals.find(g=>g.id===advisor.goal)
  const rows=advisorActive?advisorRows():[]
  lastRows=rows
  const isKit=!advisorOnly&&advisor.mode==='kit',compare=advisor.mode==='compare',detailMode=advisor.mode==='detail',priceMode=advisor.mode==='price'
  const method=advisor.payment==='card'?'cartão':'Pix'
  const total=advisorTotal(rows,advisor.payment)
  const alternatives=isKit?kitAlternatives(products,advisor,advisorCost,rows):{}
  const budgetUsage=advisor.budget>0?Math.min(100,total/Math.round(advisor.budget*100)*100):0
  const useLabel=budgetUsage.toLocaleString('pt-BR',{maximumFractionDigits:1})
  const kitProgress=isKit&&advisor.budget>0&&rows.length?`<div class="advisor-budget-progress"><div><span>Orçamento aproveitado</span><strong>${useLabel}%</strong></div><div class="advisor-progress-track" role="progressbar" aria-label="Percentual do orçamento" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(budgetUsage)}"><span style="width:${budgetUsage}%"></span></div><small>${reais(total)} de ${reais(Math.round(advisor.budget*100))} no ${method}</small></div>`:''

  const budget=advisor.budget!=null?Math.round(advisor.budget*100):null
  const budgetLabel=budget==null?'Sem limite':(advisor.minBudget!=null?reais(advisor.minBudget*100)+' a ':'Até ')+reais(budget)
  const selectedBrands=advisor.brands?.map(brandLabel)||[]
  const brandOptions=availableBrands(products).sort((a,b)=>a.label.localeCompare(b.label,'pt-BR'))
  const savings=advisorTotal(rows,'card')-advisorTotal(rows,'pix')
  const cautionText=advisorOnly?'':caution(advisor)
  const lowest=rows.length?Math.min(...rows.map(({p,qty=1})=>prices(p,qty)[advisor.payment])):null
  const comparison=compare&&rows.length>1?[...rows].sort((a,b)=>advisorCost(a.p)-advisorCost(b.p)):null
  const difference=comparison?advisorCost(comparison.at(-1).p)-advisorCost(comparison[0].p):0
  const text=advisorOnly?advisorMessage:!advisorActive?'Olá! Sou o consultor da Black Blue. Me conte o que você precisa fazer no seu veículo ou qual produto procura. Posso montar um kit, comparar e calcular os preços.':
    advisor.ask?advisor.ask:
    advisor.unknownBrand?'Não reconheci a marca ou nome “'+advisor.unknownBrand+'” no catálogo. Escolha uma marca disponível ou escreva o nome do produto.':
    advisor.unknown?'Para fazer uma boa recomendação, me diga o que deseja limpar, proteger ou comprar. Também pode informar o nome do produto.':
    !rows.length?(selectedBrands.length?'Não encontrei itens da marca '+selectedBrands.join(' ou ')+' que atendam os filtros. Altere o orçamento, a necessidade ou a marca.':'Não encontrei uma opção que atenda todos os critérios no catálogo. Tente remover um filtro, aumentar o orçamento ou consultar a equipe.'):
    isKit?(rows.length===1?'Só encontrei um produto para esta seleção. Não seria um kit completo. ':'Montei um kit com etapas complementares, procurando aproveitar ao máximo seu orçamento. ')+(selectedBrands.length?'Marca: '+selectedBrands.join(' ou ')+(advisor.allowAccessoryBrands?' (acessórios de outras marcas autorizados). ':'. '):'')+(budget!=null?'O total no '+method+' está dentro de '+reais(budget)+'. ':'')+(rows.length<kitStepCount(advisor)?'O kit está parcial: nem todas as etapas couberam no orçamento ou estavam disponíveis. ':'')+'Confira os itens e ajuste seu pedido.':
    comparison?(difference?label(comparison[0].p)+' custa '+reais(difference)+' a menos por unidade no '+method+' que '+label(comparison.at(-1).p)+'.':'Os preços por unidade são iguais no '+method+'.')+' Compare as indicações de uso abaixo.':
    priceMode&&rows.length===1?label(rows[0].p)+' × '+rows[0].qty+' fica em '+reais(advisorTotal(rows,'pix'))+' no Pix ou '+reais(advisorTotal(rows,'card'))+' no cartão.':
    detailMode&&rows.length===1?label(rows[0].p)+' — '+(descriptionText(rows[0].p)||rows[0].reason)+ (rows[0].p.usage?' Confira o modo de uso na ficha abaixo.':' Confirme o modo de uso no rótulo.'):
    priceMode?'Confira os preços atuais no Pix e no cartão.':
    detailMode?'Estas são as informações disponíveis no catálogo. Siga sempre as instruções do rótulo.':
    'Encontrei '+rows.length+' '+(rows.length===1?'opção':'opções')+(active?' para '+(rows[0]?.reason||active.hint).toLowerCase():' para sua busca')+'. '+(budget!=null?'Todos os itens respeitam seu limite no '+method+'.':'')
  const chip=(action,value,label,pressed)=>`<button type="button" class="advisor-chip" data-action="${action}" data-value="${e(value)}" aria-pressed="${pressed}">${e(label)}</button>`
  const cards=rows.map(({p,reason,qty=1})=>{
    const added=cart.get(p.id)||0,desc=descriptionText(p)
    const price=prices(p,qty), unit=prices(p)
    const options=alternatives[p.id]||[]
    const perL=costPerLiter(p,unit[advisor.payment])
    return `<article class="advisor-product">
      <button class="advisor-photo" data-action="detail" data-i="${p.index}" aria-label="Ver ${e(label(p))}">${photo(p)}</button>
      <div class="advisor-info"><small>${e(reason)}${sample(p)?' · Amostra':''}</small><button class="advisor-name" data-action="detail" data-i="${p.index}">${e(label(p))}</button>
        ${advisorPrice(p,qty)}
        ${qty>1?'<small>'+qty+' unidades · '+reais(unit[advisor.payment])+' cada no '+method+'</small>':''}
        ${!isKit&&price[advisor.payment]===lowest?'<span class="advisor-value-tag">Menor valor destas opções</span>':''}
        ${compare&&perL!=null?'<small>'+reais(perL)+' / L no '+method+' · preço por volume, não rendimento</small>':''}
        ${desc?'<span class="advisor-desc">'+e(compare||detailMode?desc:desc.slice(0,180)+(desc.length>180?'…':''))+'</span>':''}
        ${detailMode&&p.usage?'<span class="advisor-desc"><strong>Modo de uso informado:</strong> '+e(p.usage)+'</span>':''}
        ${detailMode&&!p.usage?'<small>Modo de uso: consulte o rótulo ou a equipe.</small>':''}
        <div class="advisor-product-actions"><button class="advisor-add" data-action="advisorAdd" data-i="${p.index}" data-qty="${qty}" ${added+qty>99?'disabled':''}>${icon(added?'check':'plus')}${added?'No carrinho ('+added+') · +'+qty:qty>1?'Adicionar '+qty:'Adicionar'}</button><button class="link" data-action="detail" data-i="${p.index}">Detalhes</button></div>
      ${options.length?`<details class="advisor-alternatives"><summary>Trocar por outra opção (${options.length})</summary><div>${options.map(({p:alt})=>`<div class="advisor-alt-row"><button class="advisor-alt-name" data-action="detail" data-i="${alt.index}">${e(label(alt))}<small>${reais(prices(alt)[advisor.payment])} no ${method}</small></button><button class="advisor-chip" data-action="advisorSwap" data-i="${alt.index}" data-from="${p.index}">Trocar</button></div>`).join('')}</div></details>`:''}
      </div></article>`
  }).join('')
  const basic=guideGoals.slice(0,11),extra=guideGoals.slice(11)
  const goalButtons=list=>list.map(g=>`<button data-action="advisorGoal" data-value="${g.id}" aria-pressed="${advisor.goal===g.id||(g.id==='kit'&&isKit)}"><span aria-hidden="true">${g.icon}</span>${e(g.label)}</button>`).join('')
  const brandPicker=`<div class="advisor-options advisor-brand-picker"><span>Marca</span><select class="advisor-brand-select" aria-label="Filtrar por marca"><option value="">Todas as marcas</option>${brandOptions.map(b=>`<option value="${e(b.value)}" ${advisor.brands?.length===1&&advisor.brands[0]===b.value?'selected':''}>${e(b.label)}</option>`).join('')}</select><div class="advisor-chips">${['vonixx','vintex','nitro','zacs','intercar','autoamerica'].filter(b=>brandOptions.some(x=>x.value===b)).map(b=>chip('advisorBrand',b,brandLabel(b),advisor.brands?.includes(b))).join('')}</div></div>`
  const refinements=`${brandPicker}<div class="advisor-options"><span>O que você quer cuidar?</span><div class="advisor-goals">${goalButtons(basic)}${goalButtons([guideGoals.at(-1)])}</div><details class="advisor-more"><summary>Mais categorias: manutenção, óleos e acessórios</summary><div class="advisor-goals">${goalButtons(extra.slice(0,-1))}</div></details></div>
    <div class="advisor-options"><span>Orçamento</span><div class="advisor-chips">${[30,50,100,150,200,300].map(v=>chip('advisorBudget',v,'R$ '+v,advisor.budget===v&&advisor.minBudget==null)).join('')}${chip('advisorBudget','none','Sem limite',advisor.budget==null)}</div><form id="advisor-budget" class="advisor-budget-input"><label for="advisor-budget-value">Outro valor em reais</label><div><input id="advisor-budget-value" inputmode="decimal" maxlength="14" placeholder="Ex.: 125,90" value="${advisor.budget==null?'':e(advisor.budget.toLocaleString('pt-BR',{maximumFractionDigits:2}))}"><button type="submit" class="secondary">Aplicar</button></div></form></div>
    <div class="advisor-options"><span>Veículo</span><div class="advisor-chips">${chip('advisorVehicle','Carro','Carro',advisor.vehicle==='Carro')}${chip('advisorVehicle','Moto','Moto',advisor.vehicle==='Moto')}${chip('advisorVehicle','','Não informado',!advisor.vehicle)}</div></div>
    <div class="advisor-options"><span>Tipo de seleção</span><div class="advisor-chips">${chip('advisorMode','recommend','Recomendar',advisor.mode==='recommend')}${chip('advisorMode','compare','Comparar',compare)}${chip('advisorMode','kit','Montar kit',isKit)}${chip('advisorMode','detail','Como usar',detailMode)}${chip('advisorCheap','cheap','Mais econômicos',advisor.cheap)}</div></div>`
  openPanel('Consultor Black Blue',`<div class="advisor">
    <div class="advisor-intro"><span class="advisor-avatar">${icon('spark')}</span><div><strong>Especialista em produtos</strong><small>Catálogo atualizado · preços reais</small></div><button class="advisor-reset" data-action="advisorReset" aria-label="Recomeçar consulta">Recomeçar</button></div>
    ${advisorHistory.slice(-3,-1).map(q=>'<div class="advisor-user advisor-previous">'+e(q)+'</div>').join('')}
    ${advisorQuestion?'<div class="advisor-user">'+e(advisorQuestion)+'</div>':''}
    <div class="advisor-bubble" role="status">${e([!advisorOnly&&advisorMessage,text].filter(Boolean).join(' '))}</div>
    <form id="advisor-form"  class="advisor-form"><label for="advisor-input">O que você precisa?</label><div><input maxlength="280" id="advisor-input" placeholder="Ex.: kit Vonixx de 50" autocomplete="off" enterkeyhint="send" required><button class="primary" type="submit" aria-label="Enviar pergunta">${icon('right')}</button></div></form>
    ${!advisorActive?'<div class="advisor-chips advisor-examples">'+['Kit de 50','Kit Vonixx','Como comprar?','Onde fica a loja?','Limpar banco de couro','V-Floc 500 ml'].map(q=>chip('advisorPrompt',q,q,false)).join('')+'</div>':''}
    <div class="advisor-payment"><span>Forma de pagamento</span><div class="advisor-chips">${chip('advisorPayment','pix','Pix',advisor.payment==='pix')}${chip('advisorPayment','card','Cartão',advisor.payment==='card')}</div></div>
    ${advisorActive?'<div class="advisor-context"><span>'+e(budgetLabel)+' · '+method+'</span>'+ (advisor.vehicle?'<span>'+e(advisor.vehicle)+'</span>':'')+(advisor.kitCount?'<span>'+advisor.kitCount+' itens pedidos</span>':'')+(advisor.qty>1?'<span>'+advisor.qty+' unidades por opção</span>':'')+(advisor.brands?.length?'<span>'+e(selectedBrands.join(', '))+'</span>':'')+(advisor.volume?'<span>'+e(advisor.volume>=1000?(advisor.volume/1000).toLocaleString('pt-BR')+' L':advisor.volume+' ml')+'</span>':'')+'</div>':''}
    ${advisorActive&&advisor.budgetSource==='assumed'&&budget!=null?'<div class="advisor-assumption">Entendi '+e(reais(budget))+' como limite de compra no '+method+'. <button class="link" data-action="advisorEditFilters">Alterar</button></div>':''}
    ${advisorActive&&advisor.unknownBrand?brandPicker:''}
    ${isKit&&advisor.brands?.length&&!advisor.allowAccessoryBrands&&rows.length<kitStepCount(advisor)?'<button class="secondary advisor-mix" data-action="advisorMix">'+icon('plus')+' Permitir acessórios de outras marcas</button>':''}
    ${cautionText?'<p class="advisor-warning">'+e(cautionText)+'</p>':''}
    ${kitProgress}
    ${isKit&&rows.length>1?'<div class="advisor-kit-controls"><button class="secondary" data-action="advisorVariant">'+icon('right')+' Outra combinação</button><button class="secondary" data-action="advisorCheap">'+(advisor.cheap?'Aproveitar orçamento':'Opção econômica')+'</button></div>':''}
    ${advisorActive&&!advisorOnly?'<section class="advisor-results" aria-label="Recomendações"><div class="advisor-result-head"><h3>'+ (isKit?'Seu kit':compare?'Compare as opções':priceMode?'Preços encontrados':'Produtos para você')+'</h3><small>'+rows.length+' '+(rows.length===1?'produto':'produtos')+'</small></div>'+ (cards||'<p class="muted">Altere os filtros ou faça outra pergunta.</p>')+'</section>':''}
    ${isKit&&rows.length?'<div class="advisor-kit"><div><small>Total estimado · 1 de cada</small>'+'<div class="advisor-money"><span class="advisor-price">'+reais(advisorTotal(rows,'pix'))+' <small>no Pix</small></span><span class="advisor-card-price">'+reais(advisorTotal(rows,'card'))+' <small>no cartão</small></span></div>'+(budget!=null?'<small>Sobra do orçamento: '+reais(Math.max(0,budget-total))+'</small>':'')+(savings>0?'<small>Economia no Pix: '+reais(savings)+'</small>':'')+'</div><button class="primary" data-action="advisorKit">'+icon('bag')+(rows.length===1?' Adicionar produto':' Adicionar kit')+'</button><small>Inclui apenas itens que ainda não estão no carrinho. Confira o total antes de finalizar.</small></div>':''}
    ${advisorActive&&!advisorOnly?`<details class="advisor-refine" ${restore?.filters?'open':''}><summary>Ajustar necessidade, orçamento e filtros</summary><button type="button" class="link" data-action="advisorResults">Ver resultado (${rows.length})</button>`+refinements+'</details>':refinements}
    <div class="advisor-status" role="status">${e(advisorFeedback)}</div>
    <div class="advisor-end">${cart.size?'<button class="primary" data-action="cart">'+icon('bag')+' Ver carrinho</button>':''}${contact('Gostaria de ajuda com '+(advisorQuestion||active?.label||'a escolha de produtos')+'.'+(advisor.vehicle?' Veículo: '+advisor.vehicle+'.':'')+(rows.length?' Minha seleção: '+rows.map(({p})=>label(p)).join(', '):''),'Falar com especialista')}</div>
    <p class="note">O consultor usa os dados do catálogo, não garante compatibilidade ou disponibilidade. Confirme com a loja e leia o rótulo antes de aplicar.</p>
  </div>`,'advisor-panel',!!restore)
  if(restore){
    const more=panel.querySelector('.advisor-more')
    if(more)more.open=restore.more
    panel.querySelector('#advisor-input').value=restore.draft
    const anchor=panel.querySelector(restore.selector)
    if(anchor){
      anchor.focus({preventScroll:true})
      panel.scrollTop+=anchor.getBoundingClientRect().top-restore.top
    }else panel.scrollTop=restore.scroll
  }
}
function advisorChange(action,value,anchor){
  const restore={
    selector:anchor.matches('select')?'.advisor-brand-select':anchor.closest('#advisor-budget')?'#advisor-budget button':
      '[data-action="'+anchor.dataset.action+'"]'+(anchor.hasAttribute('data-value')?'[data-value="'+CSS.escape(anchor.dataset.value)+'"]':''),
    top:anchor.getBoundingClientRect().top,scroll:panel.scrollTop,
    filters:!!anchor.closest('.advisor-options')||!!panel.querySelector('.advisor-refine[open]'),
    more:!!panel.querySelector('.advisor-more[open]'),draft:panel.querySelector('#advisor-input').value
  }
  advisorOnly=false;advisorMessage=''

  advisorFeedback='';advisorManualRows=null;advisor.kitVariant=0
  if(action==='goal'){
    const keep={brands:advisor.brands,budget:advisor.budget,minBudget:advisor.minBudget,payment:advisor.payment,vehicle:advisor.vehicle,cheap:advisor.cheap}
    advisor={...initialState(),...keep,goal:value==='kit'?'':value,goals:value==='kit'?[]:[value],mode:value==='kit'||advisor.mode==='kit'?'kit':'recommend'}
    advisorQuestion=''
  }
  if(action==='budget'){advisor.budget=value==='none'?null:Number(value);advisor.minBudget=null;advisor.budgetSource='explicit'}
  if(action==='brand'){advisor.brands=value?[value]:[];advisor.unknownBrand='';advisor.allowAccessoryBrands=false;advisor.names=[];advisor.terms=[];advisor.volume=null}
  if(action==='mix')advisor.allowAccessoryBrands=true
  if(action==='payment')advisor.payment=value
  if(action==='vehicle')advisor.vehicle=value
  if(action==='mode'){advisor.mode=value;if(value==='kit'){advisor.terms=[];advisor.names=[];advisor.qty=1}}
  if(action==='cheap')advisor.cheap=!advisor.cheap
  advisor.unknown=!!advisor.unknownBrand||!(advisor.goal||advisor.terms.length||advisor.names.length||advisor.brands.length||advisor.mode==='kit')
  advisorActive=!advisor.unknown||!!advisor.unknownBrand
  renderAdvisor(restore)
}
function advisorAdd(p,button){
  if(!p)return
  const qty=Math.max(1,Math.min(99,Number(button?.dataset.qty)||1)),old=cart.get(p.id)||0
  if(old+qty>99)return
  cart.set(p.id,old+qty);sync()
  advisorFeedback=qty+' × '+p.name+' adicionado ao carrinho.'
  const btn=panel.querySelector('[data-action=advisorAdd][data-i="'+p.index+'"]')
  if(btn){btn.innerHTML=icon('check')+'No carrinho ('+(old+qty)+') · +'+qty;btn.disabled=old+qty*2>99}
  panel.querySelector('.advisor-status').textContent=advisorFeedback
  if(!panel.querySelector('.advisor-end [data-action=cart]'))panel.querySelector('.advisor-end').insertAdjacentHTML('afterbegin','<button class="primary" data-action="cart">'+icon('bag')+' Ver carrinho</button>')
}
function advisorSwap(p,b){
 if(!p||advisor.mode!=='kit')return
 const rows=advisorRows(),from=products[Number(b.dataset.from)],old=rows.find(x=>x.p.id===from?.id)
 if(!old)return
 const alternatives=kitAlternatives(products,advisor,advisorCost,rows)[old.p.id]||[]
 const replacement=alternatives.find(x=>x.p.id===p.id)
 if(!replacement){advisorFeedback='Essa troca não está mais dentro do orçamento.';renderAdvisor();return}
 advisorManualRows=rows.map(x=>x.p.id===old.p.id?replacement:x)
 advisorFeedback='Produto substituído. O total foi recalculado.'
 renderAdvisor()
}
function advisorVariant(){
 const old=advisorRows().map(x=>x.p.id).sort().join('|')
 advisorManualRows=null
 const before=advisor.kitVariant||0
 advisor.kitVariant=(before+1)%3
 let next=advisorRows().map(x=>x.p.id).sort().join('|')
 if(next===old){advisor.kitVariant=(advisor.kitVariant+1)%3;next=advisorRows().map(x=>x.p.id).sort().join('|')}
 advisorFeedback=next===old?'Não encontrei outra combinação equivalente dentro dos filtros. Você pode alterar o orçamento ou a marca.':'Outra combinação encontrada dentro do seu orçamento.'
 renderAdvisor()
}
function advisorKit(){
  const rows=advisorRows()
  if(!rows.length)return
  let count=0
  for(const {p} of rows){if(!cart.has(p.id)){cart.set(p.id,1);count++}}
  sync()
  advisorFeedback=count?count+' produtos incluídos no carrinho.':'Todos os produtos do kit já estão no carrinho.'
  renderAdvisor()
  panel.querySelector('.advisor-status')?.scrollIntoView({block:'nearest'})
}
function advisorSubmit(q){
 if(!q.trim())return
 const total=list=>reais(advisorTotal(list,'pix'))+' no Pix ou '+reais(advisorTotal(list,'card'))+' no cartão'
 const result=conversation(q,advisor,products,lastRows,{
   address:$('a[href*="google.com/maps"]')?.textContent,
   instagram:$('.ways a[href*="instagram"] strong')?.textContent,
   phone:whatsappNumber,discount:pixDiscount,categories:categories.join(', '),total,
   cart:cart.size?'Seu carrinho soma '+total(selected().map(p=>({p,qty:cart.get(p.id)})))+'. Ajuste as quantidades no carrinho.':'Seu carrinho está vazio. Toque em Adicionar no produto desejado.'
 })
 advisorOnly=!!result.only
 advisorMessage=result.message||''
 if(!advisorOnly)advisorManualRows=result.rows||null
 advisor=result.state
 advisorQuestion=q
 advisorHistory=[...advisorHistory,q].slice(-5)
 advisorActive=true
 advisorFeedback=''
 renderAdvisor()
}
document.addEventListener('submit',ev=>{
 if(ev.target.id==='advisor-form'){
   ev.preventDefault();advisorSubmit(ev.target.querySelector('input').value.trim())
 }
 if(ev.target.id==='advisor-budget'){
   ev.preventDefault()
   const value=ev.target.querySelector('input').value.trim()
   if(!value){advisorChange('budget','none',ev.target.querySelector('button'));return}
   const parsed=parseRequest('até R$ '+value,initialState(),[])
   if(parsed.budget==null||!/^\d+(?:\.\d{3})*(?:,\d{1,2})?$|^\d+\.\d{1,2}$/.test(value)){ev.target.querySelector('input').setCustomValidity('Informe um valor válido, como 125,90.');ev.target.querySelector('input').reportValidity();return}
   advisorChange('budget',String(parsed.budget),ev.target.querySelector('button'))
 }
})
document.addEventListener('change',ev=>{if(ev.target.matches?.('.advisor-brand-select'))advisorChange('brand',ev.target.value,ev.target)})
document.addEventListener('input',ev=>{if(ev.target.id==='advisor-budget-value')ev.target.setCustomValidity('')})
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
  openPanel('Favoritos',saved.length?`<div class="stack">${saved.map(p=>mini(p)).join('')}</div>`:
    `<div class="empty">${icon('heart')}<h3>Sem Favoritos</h3><p class="muted">Toque no coração de um produto para guardar sua seleção.</p><button data-category="" class="primary">Ver produtos</button></div>`)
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
  const fromAdvisor = panel.open && (panel.classList.contains('advisor-panel') || Boolean(panel.querySelector('.back-to-advisor')))
  currentItem=p
  quantity=1
  const related=products.filter(r=>r!==p).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,3)
  const message=`Gostaria de consultar ${label(p)}. Poderiam confirmar o preço, a disponibilidade e as condições de entrega?`
  const image=photo(p,{framed:true,eager:true})
  openPanel('Produto', `
    ${fromAdvisor?'<button class="link back-to-advisor" data-action="guide">Voltar ao consultor</button>':''}
    ${fromCart?'<button class="link back-to-cart" data-action="cart">Voltar ao carrinho</button>':''}
    <div class="detail-main">
      <div class="big-shot">
        ${p.image?`<button class="zoom-trigger" data-action="zoom" aria-label="Ampliar foto">${image}${icon('expand')}</button>`:image}${favoriteButton(p)}
      </div>
      <div class="detail-content">
        <div class="detail-title">
          ${typeLabel(p)}
          <h3>${e(p.name)}</h3>
          ${p.volume?`<span class="measure">${e(p.volume)}</span>`:''}
        </div>
        <section class="product-description" aria-label="Descrição do produto">
          <h4>Sobre O Produto</h4>
          <p>${e(descriptionText(p))}</p>
          ${p.usage?`<details><summary>Como usar</summary><p>${e(p.usage)}</p></details>`:''}
          ${p.features?.length?`<p>${p.features.map(e).join(' · ')}</p>`:''}
          ${/^https:\/\//.test(p.source||'')?`<a class="link" href="${e(p.source)}" ${external}>Informações do fabricante</a>`:''}
        </section>
        <div class="purchase">
          <div class="row purchase-line">
            <div data-detail-subtotal>${priceBlock(prices(p))}</div>
            <div><small>Quantidade</small>${stepper(p,quantity,'detail')}</div>
          </div>
          ${sample(p)?'<small class="muted">Preço de amostra.</small>':''}
          <button data-action="addMany" class="primary">${icon('bag')}<span>Adicionar ao carrinho</span></button>
          ${contact(message,'Tirar dúvidas no WhatsApp')}
        </div>
      </div>
    </div>
    ${related.length?`<h3 class="detail-more">Veja Também</h3><div class="related-grid">${related.map(p=>mini(p,true)).join('')}</div>`:''}`,'detail')
}
function add(p,n=1){
  const old=cart.get(p.id)||0
  cart.set(p.id,Math.min(99,old+n))
  sync()
  if(panel.open && panel.querySelector('.back-to-advisor')){advisorFeedback=p.name+' adicionado ao carrinho.';renderAdvisor();return}
  if((panel.open && panel.classList.contains('cart-panel')) || panel.querySelector('.back-to-cart')) {
    renderCart()
    return
  }
  closePanel()
  notify(old+n>99?'Limite de 99 unidades por produto.':`${p.name} adicionado ao carrinho`,true,old<99?flannelOffer():'')
}
const selected=()=>products.filter(p=>cart.has(p.id))
function flannelOffer(){
  if(selected().some(p=>fold(p.name).includes('flanela'))) return ''
  const flannel=products.filter(p=>fold(p.name).includes('flanela de microfibra')).sort((a,b)=>a.price-b.price)[0]
  if(!flannel) return ''
  return `<div class="flannel-offer">
    ${photo(flannel,{eager:true})}
    <div><strong>Que tal uma flanela?</strong>
      <small>Microfibra ${e(flannel.volume)} · ${reais(prices(flannel).pix)} no Pix</small>
      <button type="button" class="secondary" data-action="add" data-i="${flannel.index}">Adicionar flanela</button>
    </div>
  </div>`
}
function totals(){
  return selected().reduce((sum,p)=>{
    const item=prices(p,cart.get(p.id))
    return {pix:sum.pix+item.pix,card:sum.card+item.card}
  },{pix:0,card:0})
}
function quote(){
  const lines=selected().map(p=>{
    const qty=cart.get(p.id)
    const item=prices(p,qty)
    return `• ${qty} × ${label(p)}${sample(p)?' (amostra)':''} — ${reais(item.pix)} no Pix ou ${reais(item.card)} no cartão`
  })
  const sum=totals()
  return `Gostaria de fazer este pedido.

${lines.join('\n')}

Total no Pix: ${reais(sum.pix)}
Total no cartão parcelado sem juros: ${reais(sum.card)}

Poderiam confirmar a disponibilidade e o prazo de entrega?`
}
function renderCart(){
  const list=selected()
  if(!list.length){
    openPanel('Seu Carrinho',`<div class="empty">${icon('bag')}<h3>Carrinho Vazio</h3><p class="muted">Adicione produtos para finalizar seu pedido pelo WhatsApp.</p><button class="primary" data-category="">Explorar produtos</button></div>`)
    return
  }
  const rows=list.map(p=>`<div class="line" data-line="${p.index}">
    ${photo(p)}<div class="line-copy"><button class="line-title" data-action="detail" data-i="${p.index}">${e(p.name)}</button>
      ${p.volume?`<small>${e(p.volume)}</small>`:''}
      ${sample(p)?'<small>Amostra</small>':''}
      <div data-subtotal>${priceBlock(prices(p,cart.get(p.id)))}</div>
      <div class="row">${stepper(p,cart.get(p.id),'cart')}</div>
    </div>
    <button class="icon del" data-action="remove" data-i="${p.index}" aria-label="Remover ${e(label(p))}">${icon('trash')}</button>
  </div>`).join('')
  openPanel('Seu Carrinho',`<div class="cart-layout">
    <section class="cart-lines" aria-label="Produtos no carrinho">${rows}</section>
    <section class="summary" aria-label="Resumo Do Pedido">
    <h3>Resumo Do Pedido</h3>
    <div class="row muted"><span>Entrega</span><span>A consultar</span></div>
    <div>Total estimado<div data-sum>${priceBlock(totals())}</div></div>
    ${flannelOffer()}
    <a id="quote" class="primary" href="${whatsapp(quote())}" ${external}>${icon('wa')}Finalizar pedido</a>
    <button class="secondary" data-action="copy">${icon('copy')}Copiar pedido</button>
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
    root.querySelector('[data-subtotal]').innerHTML=priceBlock(prices(p,qty))
    $('[data-sum]').innerHTML=priceBlock(totals())
    $('#quote').href=whatsapp(quote())
    $('#result').hidden=true
  }else{
    quantity=qty
    $('[data-detail-subtotal]').innerHTML=priceBlock(prices(p,qty))
  }
}
async function copyCart(){
  const result=$('#result')
  try{await navigator.clipboard.writeText(quote());result.textContent='Pedido copiado.'}
  catch{result.textContent='Selecione e copie o texto a seguir. '+quote()}
  result.hidden=false
}
function privacy(){
  openPanel('Privacidade',`<div class="stack">
    <h3>Sua Seleção</h3><p>Este navegador guarda os códigos e as quantidades no carrinho e os códigos dos seus favoritos. Também armazena temporariamente o catálogo público para acelerar a consulta. Você pode apagar suas seleções a qualquer momento.</p>
    <h3>Serviços Externos</h3><p>Ao abrir o WhatsApp, a lista do pedido vai no link da conversa. A loja recebe a mensagem quando você confirma o envio. O WhatsApp, o Instagram e o Google Maps têm suas próprias políticas de privacidade.</p>
    <button data-action="clearCart" class="secondary">Apagar meu carrinho</button>
    <button data-action="clearFavorites" class="secondary">Apagar meus favoritos</button>
  </div>`,'privacy')
}
const actions={
  menu:()=>openPanel('Menu',`<div class="stack"><nav>${$$('#links a').map(a=>`<a href="${a.hash}" data-action="close">${a.textContent}</a>`).join('')}<a href="#ofertas" data-action="close" ${$('#ofertas').hidden?'hidden':''}>Em Destaque</a></nav>${contact()}</div>`),
  close:closePanel, prev:()=>changeSlide(current-1),next:()=>changeSlide(current+1),
  play:playClip,sound:toggleSound,expand:expandClip,
  search:()=>{$('#produtos').scrollIntoView({behavior:'instant'});query.focus({preventScroll:true})},
  zoom:()=>{
    $('#zoom div').innerHTML=photo(currentItem,{eager:true})
    $('#zoom').showModal()
  },
  closeZoom:()=>$('#zoom').close(),
  categories:()=>guide(true),guide:()=>guide(false),
  advisorGoal:(_p,b)=>advisorChange('goal',b.dataset.value,b),advisorBudget:(_p,b)=>advisorChange('budget',b.dataset.value,b),
  advisorMode:(_p,b)=>advisorChange('mode',b.dataset.value,b),advisorPayment:(_p,b)=>advisorChange('payment',b.dataset.value,b),advisorBrand:(_p,b)=>advisorChange('brand',b.dataset.value,b),advisorMix:(_,b)=>advisorChange('mix',null,b),advisorEditFilters:()=>{const el=panel.querySelector('.advisor-refine');if(el){el.open=true;el.scrollIntoView({block:'start'})}},advisorVehicle:(_p,b)=>advisorChange('vehicle',b.dataset.value,b),advisorPrompt:(_p,b)=>advisorSubmit(b.dataset.value),advisorCheap:(_,b)=>advisorChange('cheap',null,b),
  advisorResults:()=>panel.scrollTo({top:0,behavior:'instant'}),
  advisorReset:()=>{advisorOnly=false;advisorMessage='';advisorManualRows=null;advisor=advisorNew();advisorQuestion='';advisorActive=false;advisorFeedback='';advisorHistory=[];renderAdvisor()},
  advisorAdd,advisorKit,advisorSwap,advisorVariant,
  clear:()=>choose('',false), reload:load,
  onlyFavorites:()=>{onlyFavorites=!onlyFavorites;renderList()},
  more:(_p,button)=>{
    const previous=limit
    limit+=12
    renderList(false)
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
  const b=ev.target.closest('[data-slide],[data-action],[data-category],[data-suggestion]')
  if(!b) return
  if(b.hasAttribute('data-suggestion')){
    query.value=b.dataset.suggestion
    query.blur()
    renderList()
    return
  }
  if(b.hasAttribute('data-slide')) return changeSlide(+b.dataset.slide)
  if(b.hasAttribute('data-category')) return choose(b.dataset.category)
  const action=b.dataset.action
  if(!ready && ['categories','guide','onlyFavorites','cart','faves','clearCart','clearFavorites'].includes(action)){
    return openPanel('Catálogo',`<div class="stack"><p>${failed?'O catálogo não respondeu. Tente novamente em instantes.':'Estamos carregando os produtos. Tente novamente em alguns segundos.'}</p>${contact()}</div>`,'notice')
  }
  actions[action]?.(products[b.dataset.i],b)
})
load()



