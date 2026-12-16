import {webp} from './webp.js'

const size=1024
const MAX_PIXELS=24_000_000
const MAX_SIDE=1280

// Read dimensions before decoding, so a very large camera image does not crash a tab.
async function dimensions(file){
  const data=new Uint8Array(await file.slice(0,1024*1024).arrayBuffer())
  const view=new DataView(data.buffer)
  const str=(offset,n)=>String.fromCharCode(...data.slice(offset,offset+n))
  if(data.length>=24&&data[0]===137&&str(1,3)==='PNG')return [view.getUint32(16),view.getUint32(20)]
  if(data.length>=30&&str(0,4)==='RIFF'&&str(8,4)==='WEBP'){
    const ch=str(12,4)
    if(ch==='VP8X')return [1+data[24]+(data[25]<<8)+(data[26]<<16),1+data[27]+(data[28]<<8)+(data[29]<<16)]
    if(ch==='VP8L'&&data[20]===47)return [1+data[21]+((data[22]&63)<<8),1+(data[22]>>6)+(data[23]<<2)+((data[24]&15)<<10)]
    if(ch==='VP8 '&&data[23]===157&&data[24]===1&&data[25]===42)return [view.getUint16(26,true)&16383,view.getUint16(28,true)&16383]
  }
  if(data[0]===255&&data[1]===216){
    let pos=2
    while(pos+8<data.length){
      if(data[pos++]!==255)break
      while(data[pos]===255)pos++
      const marker=data[pos++]
      if(marker===0xd9||marker===0xda)break
      if(marker===1||(marker>=0xd0&&marker<=0xd7))continue
      if(pos+2>data.length)break
      const len=view.getUint16(pos)
      if(len<2||pos+len>data.length)break
      if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&len>=7)return [view.getUint16(pos+5),view.getUint16(pos+3)]
      pos+=len
    }
  }
  throw new Error('Não consegui identificar o tamanho da foto. Use JPG, PNG ou WebP.')
}
async function normalize(file){
  const [w,h]=await dimensions(file)
  if(!w||!h||w*h>MAX_PIXELS||Math.max(w,h)>10000)throw new Error('A foto tem resolução muito alta. Envie uma versão de até 24 megapixels para evitar travamentos.')
  const scale=Math.min(1,MAX_SIDE/Math.max(w,h))
  // Resize at decode when possible. Keep the aspect ratio even for rotated camera photos.
  const image=await createImageBitmap(file,scale<1?{imageOrientation:'from-image',resizeWidth:Math.max(1,Math.round(w*scale)),resizeQuality:'high'}:{imageOrientation:'from-image'})
  try{
    const factor=Math.min(1,MAX_SIDE/Math.max(image.width,image.height))
    const canvas=new OffscreenCanvas(Math.max(1,Math.round(image.width*factor)),Math.max(1,Math.round(image.height*factor)))
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,0,0,canvas.width,canvas.height)
    return canvas
  }finally{image.close()}
}
function sampleImage(canvas,maxSide=512){
  const scale=Math.min(1,maxSide/Math.max(canvas.width,canvas.height))
  const sample=new OffscreenCanvas(Math.max(1,Math.round(canvas.width*scale)),Math.max(1,Math.round(canvas.height*scale)))
  const ctx=sample.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(canvas,0,0,sample.width,sample.height)
  return {sample,ctx,pixels:ctx.getImageData(0,0,sample.width,sample.height).data}
}
function median(values){
  values.sort((a,b)=>a-b)
  return values[Math.floor(values.length/2)]
}
function within(pixels,i,r,g,b,threshold){
  return Math.max(Math.abs(pixels[i*4]-r),Math.abs(pixels[i*4+1]-g),Math.abs(pixels[i*4+2]-b))<=threshold
}

// Only remove pixels that are connected to a nearly uniform background at the image edge.
// This cannot punch holes into the middle of labels or other enclosed product areas.
function simpleCutout(canvas){
  const {sample,ctx,pixels}=sampleImage(canvas)
  const w=sample.width,h=sample.height,n=w*h
  let transparent=0
  for(let i=0;i<n;i++)if(pixels[i*4+3]<30)transparent++
  if(transparent>n*.02)return canvas // Transparency already present: do not re-segment.
  const edges=[]
  for(let x=0;x<w;x++){edges.push(x,(h-1)*w+x)}
  for(let y=1;y<h-1;y++){edges.push(y*w,y*w+w-1)}
  const r=median(edges.map(i=>pixels[i*4])),g=median(edges.map(i=>pixels[i*4+1])),b=median(edges.map(i=>pixels[i*4+2]))
  const agreement=edges.filter(i=>within(pixels,i,r,g,b,18)).length/edges.length
  if(agreement<.92)return null
  const visited=new Uint8Array(n),queue=new Int32Array(n)
  let head=0,tail=0
  const visit=i=>{
    if(i<0||i>=n||visited[i]||!within(pixels,i,r,g,b,22))return
    visited[i]=1;queue[tail++]=i
  }
  for(const i of edges)visit(i)
  while(head<tail){
    const i=queue[head++],x=i%w,y=Math.floor(i/w)
    if(x>0)visit(i-1)
    if(x<w-1)visit(i+1)
    if(y>0)visit(i-w)
    if(y<h-1)visit(i+w)
  }
  let minX=w,maxX=-1,minY=h,maxY=-1,contrast=0
  for(let i=0;i<n;i++)if(!visited[i]){
    const x=i%w,y=Math.floor(i/w)
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)
    if(!within(pixels,i,r,g,b,42))contrast++
  }
  if(tail<n*.1||tail>n*.97||contrast<n*.025||minX<1||minY<1||maxX>=w-1||maxY>=h-1)return null
  const mask=ctx.createImageData(w,h)
  for(let i=0;i<n;i++){
    mask.data[i*4]=mask.data[i*4+1]=mask.data[i*4+2]=255
    mask.data[i*4+3]=visited[i]?0:255
  }
  ctx.putImageData(mask,0,0)
  const output=new OffscreenCanvas(canvas.width,canvas.height)
  const out=output.getContext('2d')
  out.drawImage(canvas,0,0)
  out.globalCompositeOperation='destination-in'
  out.imageSmoothingQuality='high'
  out.drawImage(sample,0,0,output.width,output.height)
  return output
}
async function frameCutout(canvas){
  const {sample,pixels}=sampleImage(canvas)
  const w=sample.width,h=sample.height
  let left=w,right=-1,top=h,bottom=-1,count=0
  for(let i=0;i<w*h;i++){
    if(pixels[i*4+3]<100)continue
    const x=i%w,y=Math.floor(i/w)
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++
  }
  if(count<w*h*.018||count>w*h*.98||right-left<w*.06||bottom-top<h*.08)throw new Error('O recorte não preservou um produto reconhecível. Use a original.')
  const dx=canvas.width/w,dy=canvas.height/h
  const subjectW=(right-left+1)*dx,subjectH=(bottom-top+1)*dy
  const scale=size*.9/Math.max(subjectW,subjectH),pad=size*.05
  const output=new OffscreenCanvas(Math.ceil(subjectW*scale+pad*2),Math.ceil(subjectH*scale+pad*2))
  const ctx=output.getContext('2d',{alpha:true})
  ctx.imageSmoothingQuality='high'
  const cx=(left+right+1)*dx/2,cy=(top+bottom+1)*dy/2
  ctx.drawImage(canvas,output.width/2-cx*scale,output.height/2-cy*scale,canvas.width*scale,canvas.height*scale)
  const result=await webp(output,.91)
  if(!result?.size||result.size>6*1024*1024)throw new Error('Não foi possível gerar a foto final.')
  return result
}
self.onmessage=async({data})=>{
  const {file,mode}=data
  const progress=(stage,percent,message)=>self.postMessage({type:'progress',stage,percent,message})
  try{
    progress('preparing',5,'Preparando a foto sem alterar a original…')
    const canvas=await normalize(file)
    const original=await webp(canvas,.91)
    if(!original?.size)throw new Error('Não consegui abrir essa foto.')
    self.postMessage({type:'original',blob:original})
    if(mode==='original'){self.postMessage({type:'done',blob:null});return}
    progress('processing',35,'Identificando produto e fundo…')
    let cutout
    if(mode==='ai'){
      // Load only the lightweight WASM model, on explicit request. No GPU or
      // large-model fallback that might reload mobile tabs.
      const {fastCutout}=await import('./fast-cutout.js')
      const masked=await fastCutout(original,progress)
      const bitmap=await createImageBitmap(masked)
      try{cutout=new OffscreenCanvas(bitmap.width,bitmap.height);cutout.getContext('2d').drawImage(bitmap,0,0)}finally{bitmap.close()}
    }else cutout=simpleCutout(canvas)
    if(!cutout){
      self.postMessage({type:'done',blob:null,reason:'Fundo complexo. A foto original está preservada.'})
      return
    }
    progress('finishing',92,'Preparando prévia transparente…')
    const blob=await frameCutout(cutout)
    self.postMessage({type:'done',blob})
  }catch(error){
    self.postMessage({type:'error',message:error?.message||'Não foi possível processar a foto.'})
  }
}
