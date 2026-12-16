import { webp } from './webp.js'
import { removeBackground } from '@bg0/browser'

// Keep the transparent cutout so the public card supplies the Black Blue background.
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
  const blob = await frameCutout(cutout)
  onProgress('Foto pronta no padrão do site.')
  return blob
}

export async function frameCutout(cutout) {
  const uri = URL.createObjectURL(cutout)
  const image = new Image()
  try {
    image.src = uri
    await image.decode()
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
    // Size the transparent image to the subject, with a small safety margin.
    // The card itself provides the surrounding space and its own lighting.
    const subjectW=(right-left+1)*dx, subjectH=(bottom-top+1)*dy
    const scale = size*.9 / Math.max(subjectW,subjectH)
    const pad=size*.05
    const canvas=document.createElement('canvas')
    canvas.width=Math.ceil(subjectW*scale+pad*2)
    canvas.height=Math.ceil(subjectH*scale+pad*2)
    const ctx=canvas.getContext('2d',{alpha:true})
    ctx.imageSmoothingQuality='high'
    const cx=(left+right+1)*dx/2, cy=(top+bottom+1)*dy/2
    ctx.drawImage(image, canvas.width/2-cx*scale, canvas.height/2-cy*scale, image.naturalWidth*scale, image.naturalHeight*scale)
    const blob = await webp(canvas,.92)
    if (!blob || blob.size > 6 * 1024 * 1024) throw new Error('A imagem final ficou maior que o permitido.')
    return blob
  } finally {
    URL.revokeObjectURL(uri)
  }
}
