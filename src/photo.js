// One bounded job at a time. Never retain model memory after a result or auto-run
// another model when a recut fails.
export const photoExtensions={'image/webp':'webp'}
export const maxPhotoBytes=16*1024*1024
export function preparePhoto(file,onProgress=()=>{},{signal,mode='safe',onOriginal=()=>{}}={}){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))return Promise.reject(new Error('Envie uma foto JPG, PNG ou WebP.'))
  if(file.size>maxPhotoBytes)return Promise.reject(new Error('Use uma foto de até 16 MB para evitar travamentos.'))
  if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return Promise.reject(new Error('Este navegador precisa ser atualizado para processar fotos com segurança.'))
  if(signal?.aborted)return Promise.reject(new DOMException('Cancelado','AbortError'))
  return new Promise((resolve,reject)=>{
    let worker,timeout,finished=false
    function finish(error,result){
      if(finished)return
      finished=true
      clearTimeout(timeout)
      signal?.removeEventListener('abort',abort)
      worker?.terminate()
      if(error)reject(error)
      else resolve(result)
    }
    const abort=()=>finish(new DOMException('Cancelado','AbortError'))
    try{
      worker=new Worker('/admin/photo-worker.js?v=3',{type:'module',name:'black-blue-photo'})
      worker.onmessage=({data})=>{
        if(data.type==='progress')onProgress(data)
        else if(data.type==='original'&&data.blob?.type==='image/webp')onOriginal(data.blob)
        else if(data.type==='done')finish(null,{blob:data.blob||null,reason:data.reason||''})
        else finish(new Error(data.message||'Não foi possível processar a foto.'))
      }
      worker.onerror=event=>{
        event.preventDefault()
        finish(new Error('O navegador interrompeu o processamento. A foto anterior foi mantida.'))
      }
      worker.onmessageerror=()=>finish(new Error('Não foi possível receber a foto processada.'))
      timeout=setTimeout(()=>finish(new Error('O processamento excedeu o limite de tempo. Use a original ou tente uma foto menor.')),45000)
      signal?.addEventListener('abort',abort,{once:true})
      worker.postMessage({file,mode})
    }catch(error){finish(error)}
  })
}
