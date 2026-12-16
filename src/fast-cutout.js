import {InferenceSession,Tensor} from 'onnxruntime-web'
import {fastModelUrl,fastModelHash} from './fast-model.js'

const side=320
let sessionPromise
async function verify(buffer){
  const digest=await crypto.subtle.digest('SHA-256',buffer)
  if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!==fastModelHash)throw new Error('Modelo rápido inválido.')
  return buffer
}
async function getModel(){
  const cache=await caches.open('black-blue-fast-model-v1').catch(()=>null)
  const cached=await cache?.match(fastModelUrl)
  if(cached){
    try{return await verify(await cached.arrayBuffer())}catch{await cache.delete(fastModelUrl)}
  }
  const local=new URL('./models/u2netp.onnx',self.location.href)
  for(const url of [local.href,fastModelUrl]){
    try{
      const response=await fetch(url,{cache:'force-cache'})
      if(!response.ok)continue
      const buffer=await verify(await response.arrayBuffer())
      if(cache)await cache.put(fastModelUrl,new Response(buffer,{headers:{'content-type':'application/octet-stream'}})).catch(()=>{})
      return buffer
    }catch{}
  }
  throw new Error('Não foi possível baixar o modelo rápido.')
}
function getSession(){
  if(!sessionPromise)sessionPromise=getModel().then(buffer=>InferenceSession.create(buffer,{executionProviders:['wasm'],graphOptimizationLevel:'all'})).catch(error=>{sessionPromise=null;throw error})
  return sessionPromise
}
export async function fastCutout(file,progress){
  const image=await createImageBitmap(file)
  try{
    progress('downloading',10,'Preparando a IA rápida…')
    const session=await getSession()
    progress('processing',42,'Removendo o fundo…')
    const canvas=new OffscreenCanvas(side,side)
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(image,0,0,side,side)
    const rgba=ctx.getImageData(0,0,side,side).data
    const plane=side*side, tensor=new Float32Array(plane*3)
    const mean=[.485,.456,.406],stdev=[.229,.224,.225]
    let max=1
    for(let i=0;i<plane;i++)max=Math.max(max,rgba[i*4],rgba[i*4+1],rgba[i*4+2])
    for(let c=0;c<3;c++)for(let i=0;i<plane;i++)tensor[c*plane+i]=(rgba[i*4+c]/max-mean[c])/stdev[c]
    const input=new Tensor('float32',tensor,[1,3,side,side])
    const outputName=session.outputNames[0]
    const result=await session.run({[session.inputNames[0]]:input},[outputName])
    const mask=result[outputName].data
    let low=Infinity,high=-Infinity
    for(const value of mask){low=Math.min(low,value);high=Math.max(high,value)}
    if(mask.length!==plane||!Number.isFinite(low)||!Number.isFinite(high)||high-low<.25)throw new Error('Recorte rápido inconclusivo.')
    const pixels=ctx.createImageData(side,side)
    let fg=0,uncertain=0
    for(let i=0;i<plane;i++){
      const a=(mask[i]-low)/(high-low)
      if(a>.5)fg++
      if(a>.15&&a<.85)uncertain++
      // Pull the soft boundary inward by one model pixel to avoid pale halos
      // from the original backdrop when the product sits on a dark card.
      const x=i%side,y=Math.floor(i/side)
      const neighbors=[i,x>0?i-1:i,x<side-1?i+1:i,y>0?i-side:i,y<side-1?i+side:i]
      const soft=Math.min(...neighbors.map(index=>(mask[index]-low)/(high-low)))
      const edge=.7*soft+.3*a
      const t=Math.max(0,Math.min(1,(edge-.2)/.65))
      pixels.data[i*4]=pixels.data[i*4+1]=pixels.data[i*4+2]=255
      pixels.data[i*4+3]=Math.round(t*t*(3-2*t)*255)
    }
    if(fg<plane*.002||fg>plane*.985||uncertain>plane*.32)throw new Error('O produto precisa de um recorte mais detalhado.')
    ctx.putImageData(pixels,0,0)
    progress('finishing',90,'Ajustando o contorno…')
    const out=new OffscreenCanvas(image.width,image.height)
    const output=out.getContext('2d')
    output.drawImage(image,0,0)
    output.globalCompositeOperation='destination-in'
    output.imageSmoothingQuality='high'
    output.drawImage(canvas,0,0,out.width,out.height)
    return await out.convertToBlob({type:'image/png'})
  }finally{image.close()}
}
