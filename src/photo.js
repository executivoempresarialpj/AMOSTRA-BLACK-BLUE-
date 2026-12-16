import { webp } from './webp.js'
import { removeBackground } from '@bg0/browser'

// Product photos are cut out locally, then composited into the Black Blue square format.
const size = 1024
export const photoExtensions = { 'image/webp': 'webp' }

export async function preparePhoto(file, onProgress = () => {}) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
    throw new Error('Envie uma foto JPG, PNG ou WebP.')
  }
  if (file.size > 40 * 1024 * 1024) {
    throw new Error('Escolha uma foto de até 40 MB.')
  }
  onProgress('Removendo o fundo da foto com inteligência artificial. O modelo é baixado na primeira utilização…')
  let cutout
  try {
    const result = await removeBackground(file, {
      quality: 'quality',
      onProgress: ({ stage, progress }) => onProgress((stage === 'downloading' ? 'Baixando a IA… ' : 'Removendo fundo… ') + Math.round(progress * 100) + '%')
    })
    cutout = result.blob
    if (!cutout || !cutout.size) throw new Error('A IA não retornou uma imagem.')
  } catch (error) {
    throw new Error('Não foi possível remover o fundo automaticamente. Confira a conexão e tente novamente. Detalhe: ' + (error?.message || 'falha de processamento'))
  }
  onProgress('Centralizando o produto e preparando o padrão Black Blue…')
  const uri = URL.createObjectURL(cutout)
  const image = new Image()
  try {
    image.src = uri
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d', { alpha: false })
    const bg = ctx.createLinearGradient(0, 0, size, size)
    bg.addColorStop(0, '#0d1423')
    bg.addColorStop(.5, '#101b2e')
    bg.addColorStop(1, '#090d17')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, size, size)
    const glow = ctx.createRadialGradient(size * .5, size * .44, 24, size * .5, size * .44, size * .63)
    glow.addColorStop(0, 'rgba(43,110,230,.16)')
    glow.addColorStop(1, 'rgba(43,110,230,0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, size, size)
    // Measure the opaque subject instead of centering the camera frame.
    const probe = document.createElement('canvas')
    const ratio = 512 / Math.max(image.naturalWidth, image.naturalHeight)
    const w = probe.width = Math.max(1, Math.round(image.naturalWidth * ratio))
    const h = probe.height = Math.max(1, Math.round(image.naturalHeight * ratio))
    const sample = probe.getContext('2d')
    sample.drawImage(image, 0, 0, w, h)
    const pixels = sample.getImageData(0, 0, w, h).data
    let left=w, right=-1, top=h, bottom=-1, count=0
    for (let i=0; i<w*h; i++) {
      if (pixels[i*4+3] < 90) continue
      const x=i%w, y=Math.floor(i/w)
      left=Math.min(left,x); right=Math.max(right,x)
      top=Math.min(top,y); bottom=Math.max(bottom,y)
      count++
    }
    if (count < w*h*.002 || count > w*h*.995) throw new Error('Não consegui separar o produto. Tente uma foto com mais contraste e espaço ao redor.')
    const dx=image.naturalWidth/w, dy=image.naturalHeight/h
    const scale = size*.82 / Math.max((right-left+1)*dx,(bottom-top+1)*dy)
    const cx=(left+right+1)*dx/2, cy=(top+bottom+1)*dy/2
    ctx.shadowColor = 'rgba(0,0,0,.34)'
    ctx.shadowBlur = 32
    ctx.shadowOffsetY = 16
    ctx.drawImage(image, size/2-cx*scale, size/2-cy*scale, image.naturalWidth*scale, image.naturalHeight*scale)
    ctx.shadowColor = 'transparent'
    const blob = await webp(canvas,.86)
    if (!blob || blob.size > 6 * 1024 * 1024) throw new Error('A imagem final ficou maior que o permitido.')
    onProgress('Foto pronta no padrão do site.')
    return blob
  } finally {
    URL.revokeObjectURL(uri)
  }
}
