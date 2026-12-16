import { env } from '@huggingface/transformers'
import { removeBackground } from '@bg0/browser'
import { webp } from './webp.js'
import {fastCutout} from './fast-cutout.js'

// Inference, image decoding, resizing and encoding all run outside the UI thread.
const size=1024
env.backends.onnx.wasm.numThreads=1
env.backends.onnx.wasm.proxy=false
env.backends.onnx.wasm.wasmPaths=new URL('./ort/',self.location.href).href
env.allowLocalModels=false

async function resizeInput(file){
  const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'})
  try{
    const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height))
    if(scale===1)return file
    const canvas=new OffscreenCanvas(Math.max(1,Math.round(bitmap.width*scale)),Math.max(1,Math.round(bitmap.height*scale)))
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
    return await canvas.convertToBlob({type:'image/png'})
  }finally{bitmap.close()}
}
export async function frameCutout(cutout) {
  const image = await createImageBitmap(cutout)
  try {
    // Measure the opaque subject instead of centering the camera frame.
    const probe = new OffscreenCanvas(1,1)
    const ratio = 512 / Math.max(image.width, image.height)
    const w = probe.width = Math.max(1, Math.round(image.width * ratio))
    const h = probe.height = Math.max(1, Math.round(image.height * ratio))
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
    const dx=image.width/w, dy=image.height/h
    // Size the transparent image to the subject, with a small safety margin.
    // The card itself provides the surrounding space and its own lighting.
    const subjectW=(right-left+1)*dx, subjectH=(bottom-top+1)*dy
    const scale = size*.9 / Math.max(subjectW,subjectH)
    const pad=size*.05
    const canvas=new OffscreenCanvas(1,1)
    canvas.width=Math.ceil(subjectW*scale+pad*2)
    canvas.height=Math.ceil(subjectH*scale+pad*2)
    const ctx=canvas.getContext('2d',{alpha:true})
    ctx.imageSmoothingQuality='high'
    const cx=(left+right+1)*dx/2, cy=(top+bottom+1)*dy/2
    ctx.drawImage(image, canvas.width/2-cx*scale, canvas.height/2-cy*scale, image.width*scale, image.height*scale)
    const blob = await webp(canvas,.92)
    if (!blob || blob.size > 6 * 1024 * 1024) throw new Error('A imagem final ficou maior que o permitido.')
    return blob
  } finally {
    image.close()
  }
}


self.onmessage=async ({data})=>{
  const {id,file,mode}=data
  let previousProgress=''
  const progress=(stage,percent,message)=>{
    const key=stage+':'+percent
    if(key===previousProgress)return
    previousProgress=key
    self.postMessage({id,type:'progress',stage,percent,message})
  }
  try{
    if(typeof OffscreenCanvas==='undefined')throw new Error('Este navegador não oferece processamento de imagem em segundo plano. Atualize o navegador.')
    progress('preparing',1,'Preparando foto…')
    const input=await resizeInput(file)
    let cutout
    if(mode!=='quality'){
      try{
        cutout=await fastCutout(input,progress)
        const blob=await frameCutout(cutout)
        self.postMessage({id,type:'done',blob})
        return
      }catch{
        progress('preparing',4,'Recorte detalhado necessário. Preparando IA…')
      }
    }
    const result=await removeBackground(input,{
      quality:'quality',
      onProgress:({stage,progress:p})=>{
        const msg=stage==='downloading'?'Baixando recursos da IA…':stage==='processing'?'IA removendo o fundo…':stage==='finishing'?'Refinando contornos…':'Preparando a IA…'
        progress(stage,Math.min(94,Math.round(p*94)),msg)
      }
    })
    if(!result.blob?.size)throw new Error('A IA não retornou uma imagem.')
    progress('finishing',96,'Ajustando ao padrão Black Blue…')
    const blob=await frameCutout(result.blob)
    self.postMessage({id,type:'done',blob})
  }catch(error){
    self.postMessage({id,type:'error',message:error?.message||'Falha ao processar a foto.'})
  }
}
