// Keep a single worker hot for consecutive photos. Cancelling kills the computation.
export const photoExtensions={'image/webp':'webp'}
let worker=null, active=null, sequence=0, idle
function releaseWorker(){
  clearTimeout(idle)
  worker?.terminate()
  worker=null
}
function end(error,blob){
  const job=active
  if(!job)return
  active=null
  clearTimeout(job.timeout)
  job.signal?.removeEventListener('abort',job.abort)
  if(error){ releaseWorker();job.reject(error) }
  else{ idle=setTimeout(releaseWorker,120000);job.resolve(blob) }
}
export function preparePhoto(file,onProgress=()=>{},{signal,mode='fast'}={}){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))return Promise.reject(new Error('Envie uma foto JPG, PNG ou WebP.'))
  if(file.size>40*1024*1024)return Promise.reject(new Error('Escolha uma foto de até 40 MB.'))
  if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return Promise.reject(new Error('Atualize o navegador para usar a IA sem travar o painel.'))
  if(signal?.aborted)return Promise.reject(new DOMException('Cancelado','AbortError'))
  if(active)end(new DOMException('Cancelado','AbortError'))
  clearTimeout(idle)
  return new Promise((resolve,reject)=>{
    try{
      if(!worker){
        worker=new Worker('/admin/photo-worker.js?v=2',{type:'module',name:'black-blue-photo'})
        worker.onmessage=({data})=>{
          if(!active||data.id!==active.id)return
          if(data.type==='progress')active.onProgress(data)
          else if(data.type==='done'&&data.blob?.type==='image/webp'&&data.blob.size)end(null,data.blob)
          else end(new Error(data.message||'Não foi possível finalizar a remoção do fundo.'))
        }
        worker.onerror=event=>{
          event.preventDefault()
          end(new Error('A IA foi interrompida pelo navegador. Tente novamente com uma foto menor.'))
        }
        worker.onmessageerror=()=>end(new Error('Não foi possível receber a foto processada.'))
      }
      const id=++sequence
      const abort=()=>end(new DOMException('Cancelado','AbortError'))
      const timeout=setTimeout(()=>end(new Error('A IA demorou demais. Confira a conexão e tente novamente.')),300000)
      active={id,resolve,reject,onProgress,signal,abort,timeout}
      signal?.addEventListener('abort',abort,{once:true})
      worker.postMessage({id,file,mode})
    }catch(error){
      if(active)end(error)
      else{releaseWorker();reject(error)}
    }
  })
}
