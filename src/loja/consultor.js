// Recomendador local: somente produtos publicados no catálogo atual, sem serviços externos.
const fold = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
export const goals = [
  {id:'lavagem', label:'Lavar por fora', icon:'💧', terms:['lavagem','shampoo','xampu','lava autos','lavar','lave','v floc','v mol'], hint:'Lavagem da parte externa'},
  {id:'brilho', label:'Brilho e proteção', icon:'✨', terms:['protecao e brilho','cera','brilho','proteger','selante','vitrificador','polimento','pintura','blend spray'], hint:'Brilho e proteção da pintura'},
  {id:'interior', label:'Limpar por dentro', icon:'🧽', terms:['limpeza interna','interior','estofado','estofados','banco','bancos','tecido','couro','sintra'], hint:'Cuidados com o interior'},
  {id:'pneus', label:'Pneus e rodas', icon:'🛞', terms:['pneus','pneu','rodas','roda','pretinho','borracha','shiny','delet'], hint:'Pneus e rodas'},
  {id:'vidros', label:'Vidros e espelhos', icon:'🪟', terms:['vidros','vidro','espelho','limpa vidro','prizm'], hint:'Limpeza dos vidros'},
  {id:'plasticos', label:'Plásticos e acabamento', icon:'🚘', terms:['plasticos','plastico','restaurax','intense','revestimento'], hint:'Acabamentos plásticos'},
  {id:'acessorios', label:'Acessórios', icon:'🧤', terms:['acessorio','acessorios','microfibra','flanela','luva','pincel','aplicador','escova'], hint:'Acessórios para os cuidados'},
  {id:'kit', label:'Montar um kit', icon:'📦', terms:['kit','completo','completa'], hint:'Seleção de produtos complementares'}
]
const stop = new Set('quero queria preciso gostaria produto produtos para meu minha carro moto veiculo um uma de do da dos das com sem por ate maximo reais real rs r me ajuda escolha escolher melhor mais barato barata comparar compare comparar quais qual serve usar como uso e o a os as no na limpar limpeza lave lavar tirar remover tenho pode pode ser bom boa custa custam quanto preco valor orcamento gastar gastar montagem monte montar montar kit completo completa'.split(' '))
function contains(text, word){return (' '+text+' ').includes(' '+word+' ')}
function termScore(p, terms){
  const name=fold(p.name), cat=fold(p.category), desc=fold(p.description)
  return terms.reduce((sum,t)=>sum+(contains(name,t)?10:contains(cat,t)?8:contains(desc,t)?3:0),0)
}
export function parseRequest(text, prev={}){
  const q=fold(text)
  const budget=String(text).match(/(?:até|ate|orçamento(?: de)?|orcamento(?: de)?|no máximo|no maximo|r\$|gastar)\s*(?:r\$\s*)?(\d+(?:[.,]\d{1,2})?)/i) || String(text).match(/(\d+(?:[.,]\d{1,2})?)\s*reais\b/i)
  const matches=goals.filter(g=>g.id!=='kit').map(g=>({id:g.id,score:g.terms.reduce((s,t)=>s+(contains(q,t)?t.split(' ').length+1:0),0)})).filter(g=>g.score).sort((a,b)=>b.score-a.score)
  const goal=matches[0]?.id || prev.goal || ''
  const mode=/\b(kit|completo|completa|montar|monte)\b/.test(q)?'kit':/\b(comparar|compare|comparacao|diferenca)\b/.test(q)?'compare':prev.mode||'recommend'
  const newTerms=q.split(' ').filter(w=>w.length>2&&!stop.has(w)&&!/^\d+$/.test(w)&&!['pix','cartao','parcelado','maximo','economico','economica'].includes(w))
  const terms=matches.length?[]:newTerms.length?newTerms:(prev.terms||[])
  const nextBudget=budget?Number(budget[1].replace(',','.')):/\b(sem limite|qualquer valor)\b/.test(q)?null:prev.budget??null
  return {goal,mode,terms,budget:nextBudget,vehicle:/\bmoto\b/.test(q)?'Moto':/\bcarro\b/.test(q)?'Carro':prev.vehicle||'', cheap:/\b(barato|barata|economico|economica|menor preco)\b/.test(q)||Boolean(prev.cheap)}
}
export function recommend(products, state, cents){
  const goal=goals.find(g=>g.id===state.goal)
  const terms=state.terms||[]
  const cap=state.budget===null||state.budget===undefined?Infinity:Math.round(state.budget*100)
  const eligible=products.filter(p=>Number.isFinite(p.price)&&p.price>0&&cents(p)<=cap)
  function ranked(group, search=terms){
    return eligible.map(p=>({p,score:(group?termScore(p,group.terms):0)+(search.length?termScore(p,search)*2:0)}))
      .filter(({p,score})=>score>0&&(!search.length||search.some(t=>contains(fold([p.name,p.category,p.description,p.usage].join(' ')),t))))
      .sort((a,b)=>state.cheap?cents(a.p)-cents(b.p)||b.score-a.score:b.score-a.score||cents(a.p)-cents(b.p)).map(x=>x.p)
  }
  if(state.mode==='kit'){
    const groups=goal&&goal.id!=='kit'?[goal,goals[6]]:[goals[0],goals[1],goals[2],goals[3],goals[4],goals[6]]
    const kit=[]; let total=0
    for(const group of groups){
      const p=ranked(group,[]).find(p=>!kit.some(k=>k.p.id===p.id)&&total+cents(p)<=cap)
      if(p){kit.push({p,reason:group.hint});total+=cents(p)}
    }
    return kit
  }
  if(!goal&&!terms.length)return []
  return ranked(goal?.id==='kit'?null:goal).slice(0,state.mode==='compare'?3:5).map(p=>({p,reason:goal?.hint||'Relacionado à sua busca'}))
}
