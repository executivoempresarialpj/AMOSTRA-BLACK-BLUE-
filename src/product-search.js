export const normalize=value=>String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const compact=value=>normalize(value).replaceAll(' ','')
const collator=new Intl.Collator('pt-BR',{sensitivity:'base',numeric:true})
function volumeAliases(text){
  return Array.from(String(text??'').matchAll(/(\d+(?:[.,]\d+)?)\s*(ml|l|litros?)\b/gi),([,value,unit])=>{
    const amount=Number(value.replace(',','.'))
    if(!Number.isFinite(amount))return ''
    const ml=unit.toLowerCase()==='ml'?amount:amount*1000
    return ml+'ml '+ml/1000+'l'
  }).join(' ')
}
export function indexProducts(products){
  return products.map(product=>{
    const name=normalize(product.name), sku=compact(product.sku)
    const fields=[product.sku,product.name,product.category,product.volume,volumeAliases(product.volume+' '+product.name)]
    return {product,name,sku,terms:normalize(fields.join(' ')),compactFields:fields.map(compact)}
  }).sort((a,b)=>collator.compare(a.product.name,b.product.name)||collator.compare(a.product.sku,b.product.sku))
}
export function searchProducts(index,{query='',category='',visibility=''}={}){
  const text=normalize(query), key=compact(query), tokens=text.split(' ').filter(Boolean)
  const aliases=volumeAliases(query).split(' ').filter(Boolean).map(compact)
  const results=[]
  for(const entry of index){
    const p=entry.product
    if(category&&p.category!==category)continue
    if(visibility&&p.published!==(visibility==='published'))continue
    const exact=entry.sku===key&&!!key
    const phrase=entry.terms.includes(text)
    const all=tokens.every(token=>entry.terms.includes(token)||entry.compactFields.some(field=>field.includes(token)))
    const joined=!!key&&entry.compactFields.some(field=>field.includes(key))
    const withoutVolume=normalize(String(query).replace(/(\d+(?:[.,]\d+)?)\s*(ml|l|litros?)\b/gi,'')).split(' ').filter(Boolean)
    const volumeMatch=aliases.length>0&&aliases.some(alias=>entry.compactFields.some(field=>field.includes(alias)))&&withoutVolume.every(token=>entry.compactFields.some(field=>field.includes(token)))
    if(text&&!exact&&!phrase&&!all&&!joined&&!volumeMatch)continue
    const score=!text?0:exact?100:entry.name===text?90:entry.name.startsWith(text)?80:entry.name.includes(text)?70:phrase?60:joined?50:30
    results.push({p,score})
  }
  return results.sort((a,b)=>b.score-a.score).map(result=>result.p)
}
