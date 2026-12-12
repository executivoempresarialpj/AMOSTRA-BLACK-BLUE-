const maxUploadBytes = 6 * 1024 * 1024
const maxPhotoEdge = 1440
export const photoExtensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

function encode(canvas, image, maxEdge, type) {
  const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight))
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  return new Promise(resolve => canvas.toBlob(resolve, type, 0.88))
}

export async function preparePhoto(file) {
  if (file.size > 40 * 1024 * 1024) {
    throw new Error('Escolha uma foto de até 40 MB.')
  }

  const source = URL.createObjectURL(file)
  const image = new Image()
  try {
    image.src = source
    try {
      await image.decode()
    } catch {
      throw new Error('Este navegador não conseguiu abrir a foto. Tente uma imagem JPG, PNG ou WebP.')
    }

    const canvas = document.createElement('canvas')
    let photo = await encode(canvas, image, maxPhotoEdge, 'image/webp')
    if (!photo || photo.size > maxUploadBytes) {
      photo = await encode(canvas, image, 1080, 'image/png')
    }
    if (!photo || photo.size > maxUploadBytes || !photoExtensions[photo.type]) {
      throw new Error('Não foi possível preparar a foto. Tente outro arquivo.')
    }
    return photo
  } finally {
    URL.revokeObjectURL(source)
  }
}
