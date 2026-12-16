// Some mobile browsers silently return PNG when WebP encoding is unavailable.
let encoder
export async function webp(canvas,quality) {
  const native = typeof canvas.convertToBlob==='function' ? await canvas.convertToBlob({type:'image/webp',quality}).catch(()=>null) : await new Promise(resolve => canvas.toBlob(resolve,'image/webp',quality))
  if (native?.type === 'image/webp') return native
  if (!encoder) encoder = import('@jsquash/webp/encode.js').then(async mod => {
    await mod.init({locateFile: name => '/admin/' + name})
    return mod.default
  }).catch(error => { encoder = null; throw error })
  const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height)
  return new Blob([await (await encoder)(data,{quality:Math.round(quality*100)})],{type:'image/webp'})
}
