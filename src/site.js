// Public settings are read-only; the signed-in admin writes through its own RLS-protected client.
const origin = process.env.BLACK_BLUE_SUPABASE_URL
const key = process.env.BLACK_BLUE_SUPABASE_KEY
const mediaBucket = 'black-blue-site-media'
const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const knownMedia = ['logo','heroDesktop','heroMobile','heroSecondary','videoDesktop','videoMobile','galleryVideoOne','galleryVideoTwo','aboutImage','category_lavagem','category_pintura','category_interior','category_pneus','category_vidros','category_plasticos']
function mediaUrl(path) {
  if (!origin || !path || !/^site\/[a-zA-Z0-9_-]+\/[a-z0-9-]+\.(?:webp|mp4)$/i.test(path)) return ''
  return new URL('/storage/v1/object/public/' + mediaBucket + '/' + path.split('/').map(encodeURIComponent).join('/'), origin).href
}
function apply(settings) {
  const copy = settings.copy || {}
  const color = settings.appearance || {}
  const media = settings.media || {}
  const photos = {}
  for (const key of knownMedia) photos[key] = mediaUrl(media[key])
  for (const name of ['blue','light','bg']) {
    if (/^#[0-9a-f]{6}$/i.test(color[name] || '')) document.documentElement.style.setProperty('--' + name, color[name])
  }
  if (photos.logo) $('.top .brand img').src = photos.logo
  function setCover(img,url) {
    img.src=url
    img.style.objectFit='contain'
    img.style.objectPosition='center'
    img.parentElement.style.background='radial-gradient(ellipse at center, #142746, #050a14 80%)'
  }
  if (photos.heroSecondary) setCover($('.slide-photo img'),photos.heroSecondary)
  if (photos.aboutImage) $('.story-image').src = photos.aboutImage
  const responsiveCover = () => {
    const small = matchMedia('(max-width:700px)').matches
    const hero = $('.slide.rear img')
    if (hero) setCover(hero,small ? photos.heroMobile || photos.heroDesktop : photos.heroDesktop || photos.heroMobile)
  }
  if (photos.heroDesktop || photos.heroMobile) {
    responsiveCover()
    matchMedia('(max-width:700px)').addEventListener('change',responsiveCover)
  }
  const video = $('#hero-film')
  let changed = false
  if (photos.videoMobile) {
    const source = video.querySelector('source[media]')
    if (source) { source.src = photos.videoMobile; changed = true }
  }
  if (photos.videoDesktop) {
    const source = video.querySelector('source:not([media])')
    if (source) { source.src = photos.videoDesktop; changed = true }
  }
  if (changed) video.load()
  for (const [index,slot] of ['galleryVideoOne','galleryVideoTwo'].entries()) {
    const clip = $$('.reel video')[index]
    if (!clip || !photos[slot]) continue
    clip.dataset.src = photos[slot]
    if (clip.hasAttribute('src')) { clip.pause(); clip.src=photos[slot]; clip.load() }
  }
  window.blackBlueCategoryImages = {}
  for (const name of ['lavagem','pintura','interior','pneus','vidros','plasticos']) {
    if (photos['category_' + name]) window.blackBlueCategoryImages[name] = photos['category_' + name]
  }
  for (const tile of $$('.tile-art')) {
    const name = /\/categorias\/([a-z]+)\.webp/.exec(tile.getAttribute('src')||'')?.[1]
    if (name && window.blackBlueCategoryImages[name]) tile.src = window.blackBlueCategoryImages[name]
  }
  if (copy.about) $('.story-copy p').textContent = copy.about
  if (copy.businessName) {
    document.title = copy.businessName + ' | Catálogo automotivo'
    const copyright = $('footer .row span')
    if (copyright) copyright.textContent = '© ' + copy.businessName
  }
  if (copy.whatsapp && /^55\d{10,11}$/.test(copy.whatsapp)) {
    for (const link of $$('a[href*="wa.me/"]')) {
      const url = new URL(link.href)
      url.pathname = '/' + copy.whatsapp
      link.href = url.href
    }
    const label = $('.ways a[href*="wa.me/"] strong')
    if (label) label.textContent = '+' + copy.whatsapp.slice(0,2) + ' (' + copy.whatsapp.slice(2,4) + ') ' + copy.whatsapp.slice(4)
  }
  if (copy.instagram) {
    const instagram = copy.instagram.replace(/^@/,'').trim()
    if (/^[a-z0-9._]{1,30}$/i.test(instagram)) {
      const anchor = $('.ways a[href*="instagram.com"]')
      if (anchor) {
        anchor.href = 'https://www.instagram.com/' + instagram + '/'
        const label = anchor.querySelector('strong')
        if (label) label.textContent = '@' + instagram
      }
    }
  }
  if (copy.address) {
    const mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(copy.address)
    for (const anchor of $$('a[href*="google.com/maps/search"]')) {
      anchor.href = mapUrl
      anchor.textContent = copy.address
    }
  }
  window.dispatchEvent(new CustomEvent('blackblue:site-settings',{detail:settings}))
}
async function load() {
  if (!origin || !key) return
  const url = new URL('/rest/v1/black_blue_site_settings',origin)
  url.search = new URLSearchParams({select:'content',id:'eq.1'})
  const headers = {apikey:key}
  if (key.startsWith('eyJ')) headers.Authorization='Bearer '+key
  const response = await fetch(url,{headers,cache:'no-store'})
  if (!response.ok) return
  const data = await response.json()
  if (data[0]?.content) apply(data[0].content)
}
load().catch(()=>{})
