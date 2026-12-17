// Motor local. As recomendações são derivadas exclusivamente do catálogo publicado.
export const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const has=(text,word)=>(' '+text+' ').includes(' '+fold(word)+' ')
const any=(text,terms)=>terms.some(t=>has(text,t))
const goal=(id,label,icon,category,terms,hint,focus=[])=>({id,label,icon,category,terms,hint,focus})
export const goals=[
 goal('lavagem','Lavagem externa','💧',['Lavagem'],['lavar','lavagem','shampoo','xampu','lava autos','lava auto','espuma','lavagem externa','pintura suja'],'Lavagem da carroceria',['shampoo','lava autos','lava motos','lavagem ecologica','lava autos desincrustante']),
 goal('brilho','Brilho e proteção','✨',['Proteção e brilho'],['brilho','cera','ceras','proteger','protecao','hidrorrepelente','selante','vitrificacao','vitrificador','pintura','carnauba'],'Proteção da pintura',['cera','pintura','selante','hidrorrepelente']),
 goal('interior','Bancos e interior','🧽',['Limpeza interna'],['interior','interna','estofado','estofados','banco','bancos','tecido','higienizar','apc','painel sujo'],'Higienização interna',['estofado','estofados','limpador','multilimpador','higienizacao']),
 goal('pneus','Pneus e rodas','🛞',['Pneus e acabamento'],['pneu','pneus','roda','rodas','pretinho','borracha','preteador','caixa de roda'],'Cuidado de pneus e rodas',['pneu','pneus','borracha','rodas']),
 goal('vidros','Vidros e espelhos','🪟',['Vidros'],['vidro','vidros','espelho','espelhos','para brisa','parabrisa','limpa vidro'],'Cuidados com os vidros',['vidros','limpador','restaurador']),
 goal('plasticos','Plásticos e painel','🚘',['Plásticos'],['plastico','plasticos','painel','acabamento','parachoque','para choque','renovar plasticos'],'Revitalização de plásticos',['plastico','plasticos','revitalizador']),
 goal('couro','Couro','🪑',['Couro'],['couro','banco de couro','hidratar couro','hidratação couro'],'Limpeza e hidratação do couro'),
 goal('aroma','Perfumar o carro','🌿',['Aromatizantes'],['aroma','aromatizante','aromatizantes','cheiro','perfume','perfumado','cheirinho','fragrancia'],'Aromatização do veículo'),
 goal('externa','Sujeira pesada','🧼',['Limpeza externa'],['sujeira pesada','desengraxante','desincrustante','graxa','cimento','ferroso','ferrugem','piche','chassi','barro','terra'],'Limpeza externa específica'),
 goal('polimento','Polimento','🪄',['Polimento'],['polimento','polir','polidor','lustro','risco','riscos','arranhao','arranhoes','boina'],'Polimento e correção da superfície'),
 goal('acessorios','Acessórios','🧤',['Acessórios'],['acessorios','acessorio','microfibra','flanela','luva','pincel','aplicador','escova','pulverizador','toalha','mangueira','snow foam'],'Acessórios de aplicação'),
 goal('oleo','Óleo de motor','🛢️',['Óleos de motor'],['oleo','oleos','lubrificante motor','viscosidade','10w30','10w40','20w50','5w30','15w40'],'Óleo de motor'),
 goal('arrefecimento','Radiador','🌡️',['Arrefecimento'],['radiador','arrefecimento','agua desmineralizada','fluido radiador'],'Sistema de arrefecimento'),
 goal('freio','Fluido de freio','⚙️',['Fluidos de freio'],['freio','freios','dot 3','dot 4','dot 5'],'Fluido de freio'),
 goal('manutencao','Aditivos e manutenção','🔧',['Aditivos e manutenção'],['aditivo','aditivos','combustivel','injecao','bico','diesel','flex','flush','carter'],'Aditivos e manutenção'),
 goal('lubrificantes','Lubrificantes e corrente','⛓️',['Lubrificantes'],['corrente','lubrificante','desengripante','vaselina','grafite','lubrificar'],'Lubrificação'),
 goal('vedantes','Adesivos e vedantes','🧰',['Adesivos e vedantes'],['adesivo','vedante','silicone uso geral','colar','vedacao'],'Adesivos e vedantes'),
 goal('tintas','Tintas','🎨',['Tintas e acabamento'],['tinta','tintas','spray pintura'],'Tintas e acabamento'),
 goal('equipamentos','Equipamentos','⚡',['Equipamentos'],['lavadora','alta pressao','equipamento','equipamentos'],'Equipamentos'),
 goal('kit','Montar um kit','📦',[],['kit','completo','completa'],'Produtos complementares')
]
const map=new Map(goals.map(g=>[g.id,g]))
const stop=new Set('oi ola bom boa dia tarde noite quero queria preciso gostaria pode me ajuda ajudar escolha escolher recomendacao recomenda recomendar indique indicar produto produtos para meu minha carro carros moto motos veiculo um uma de do da dos das com sem por ate maximo minimo reais real rs r melhor mais menos barato barata baratos baratas economico economica economicos economicas custo beneficio comparar compare comparacao diferenca quais qual serve usar como uso e o a os as no na nos nas limpar limpeza tirar remover tenho pode ser bom boa custa custam quanto preco precos valor valores orcamento gastar gasto montagem monte montar kit completo completa pix cartao credito debito parcelado parcela parcelas pagamento pagar dinheiro tenho disponivel disponiveis gostaria saber tem algum alguma quais mostrar mostre outro outra outros outras somente apenas so agora tambem mesmo litros litro l ml gramas g kg unidade unidades frasco frascos embalagem embalagens tamanho grande pequeno profissional iniciante uso casa propria pessoal lava jato lavajato marca marcas kit kits combo combos conjunto conjuntos cesta pacote pacotes novo nova novos novas outro outra tambem tanto faz contos conto pila pilas pila pila orçamento itens item produtos pecas peca tudo geral basico basica simples somente exclusivo exclusivamente prefiro preferencia pode misturar qualquer variar mistura misturado em linha linhas caprichado caprichada caprichados caprichadas top premium legal bom otimo otima basico basica beleza bacana barato qualidade geral geralzinho melhorzinho favor porfavor pra pro pros pras fiz fazer faz monta montar me mande manda envie oriente comprar compra'.split(' '))
const brands=['vonixx','vintex','nitro','nitrox','zacs','intercar','autoamerica','razux','areon','castrol','dulub','lubrax','motul','mobil','centralsul','wurth','hitech','gitanes','black blue','sigma tools','js','paraflu','tirreno','h7','det tagli','dettagli','rino','tekna','garden top','fluidtech','gt2000','gt premium','tec motor','tecbril','wendt','orbi','unipega','paintcolor','bomvink','alavel','dnk','mundial prime','area 51','car 80']
// Aliases habituais, inclusive digitações de clientes no celular.
const aliases=[
 ['vonnixx','vonixx'],['vonnix','vonixx'],['vonix','vonixx'],['vonyxx','vonixx'],['vonyx','vonixx'],['vonixs','vonixx'],
 ['nitro x','nitrox'],['auto america','autoamerica'],['blackblue','black blue'],['zaks','zacs'],['zack','zacs'],['vinteks','vintex'],
 ['vfloc','v floc'],['vmol','v mol'],['sintrafast','sintra fast'],['sintrapro','sintra pro'],['hidracouro','hidracouro'],['higicouro','higicouro'],
 ['lavagem geral','lavagem'],['limpeza por dentro','interior'],['lavar por dentro','interior'],['por fora','lavagem'],['limpar por fora','lavagem']
]
function normalizeQuery(value){
 let q=fold(value)
 for(const [from,to] of aliases)q=(' '+q+' ').replace(new RegExp(' '+from+' ','g'),' '+to+' ').trim()
 return q
}
const formatBrand=b=>({'vonixx':'Vonixx','nitrox':'NitroX','gt2000':'GT2000','h7':'H7','js':'JS','black blue':'Black Blue','area 51':'Área 51','wurth':'Würth','dnk':'DNK','rino':'Rino','car 80':'Car 80','gt premium':'GT Premium'}[b]||b.split(' ').map(w=>w[0]?.toUpperCase()+w.slice(1)).join(' '))
export const availableBrands=products=>brands.filter(b=>products.some(p=>has(fold(p.name),b))).map(b=>({value:b,label:formatBrand(b)}))
function detectBrands(q,products){
 const known=availableBrands(products).map(b=>b.value)
 // Prefer longer matches so "GT Premium" and "Black Blue" are not split.
 return known.sort((a,b)=>b.length-a.length).filter(b=>has(q,b))
}
const kitWords=/\b(kit|kits|completo|completa|montar|monte|monta|combo|combos|conjunto|pacote|cesta|combinar)\b/
const wordMoney=[['cento e cinquenta','150'],['cento e vinte','120'],['cento e dez','110'],['duzentos e cinquenta','250'],['quinhentos','500'],['quatrocentos','400'],['trezentos','300'],['duzentos','200'],['cinquentinha','50'],['cinquenta','50'],['sessenta','60'],['setenta','70'],['oitenta','80'],['noventa','90'],['quarenta','40'],['trinta','30'],['vinte','20'],['dez','10'],['cem','100']]
function moneyWords(q){
 for(const [word,n] of wordMoney)q=q.replace(new RegExp('\\b'+word+'(?=\\s*(?:reais|real|contos?|pila|pilas|no pix|no cartao|$))','g'),n)
 return q
}
const generic=new Set([...stop,...brands.flatMap(b=>b.split(' ')),...goals.flatMap(g=>g.terms.flatMap(t=>t.split(' '))), 'fast','pro','plus','max','black','spray','wax','gel','liquida','liquido','premium','automotivo','automotiva','dot'])
const qtyRx=/\b(\d{1,2})\s*(?:unidades?|frascos?|embalagens?|potes?|garrafas?)\b/i
const amt='(?:\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)'
function amount(s){const v=s.includes(',')?s.replace(/\./g,'').replace(',','.'):s.replace(/\.(?=\d{3}(?:\.|$))/g,'');const n=Number(v);return Number.isFinite(n)&&n>=0&&n<=1000000?Math.round(n*100):null}
export function readBudget(text,prev={}){
 let q=String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 q=moneyWords(q)
 if(kitWords.test(fold(q))||prev.mode==='kit')for(const [word,n] of wordMoney)q=q.replace(new RegExp('\\b'+word+'\\b','g'),n)
 if(/\b(sem limite|qualquer valor|sem orcamento|qualquer preco)\b/.test(q))return {budget:null,minBudget:null,budgetSource:'unlimited'}
 // Do not mistake volumes, viscosities, dimensions, quantities or model numbers for money.
 const scan=q.replace(/\b\d+(?:[.,]\d+)?\s*(?:ml|litros?|l|kg|gramas?|g|cm|mm|unidades?|frascos?|embalagens?|potes?|garrafas?|itens?|produtos?|pecas?)\b/g,' ')
   .replace(/\b\d{1,2}\s*w\s*-?\s*\d{2}\b/g,' ').replace(/\bdot\s*[345](?:\.1)?\b/g,' ').replace(/\b(?:area\s*51|car\s*80)\b/g,' ').replace(/\b\d+\s*(?:em|x|×)\s*\d+\b/g,' ')
 const range=scan.match(new RegExp('(?:entre|de)\\s*(?:r\\$\\s*)?('+amt+')\\s*(?:a|e|ate)\\s*(?:r\\$\\s*)?('+amt+')(?![\\d.,])','i'))
 if(range){const a=amount(range[1]),b=amount(range[2]);if(a!=null&&b!=null)return {budget:Math.max(a,b)/100,minBudget:Math.min(a,b)/100,budgetSource:'range'}}
 const explicit=scan.match(new RegExp('(?:ate|no maximo|maximo|menos de|abaixo de|orcamento(?: de| e)?|gastar|tenho|limite(?: de)?|r\\$)\\s*(?:r\\$\\s*)?('+amt+')(?![\\d.,])','i'))
   ||scan.match(new RegExp('('+amt+')\\s*(?:reais|real|contos?|pilas?)\\b','i'))
   ||scan.match(new RegExp('('+amt+')\\s*(?:no|na|em)\\s*(?:pix|cartao|credito|debito)\\b','i'))
 if(explicit){const n=amount(explicit[1]);if(n!=null)return {budget:n/100,minBudget:null,budgetSource:'explicit'}}
 // "kit de 50", "kit 50 vonixx", "kit vonixx de 50", "50" / "de 50" in a conversation.
 const kitContext=kitWords.test(fold(q))||prev.mode==='kit'
 const contextual=(prev.goal||prev.terms?.length||prev.names?.length||prev.brands?.length||prev.mode==='kit')
 let implicit=contextual&&scan.match(new RegExp('^\\s*(?:(?:de|por|com|uns|uns de)\\s*)?('+amt+')\\s*(?:mesmo|isso|por favor)?\\s*$','i'))
 if(!implicit&&kitContext){
  const candidates=[...scan.matchAll(new RegExp('(?:^|\\s)('+amt+')(?=\\s|$|[!?])','g'))]
  if(candidates.length===1)implicit=candidates[0]
 }
 if(implicit){const n=amount(implicit[1]);if(n!=null)return {budget:n/100,minBudget:null,budgetSource:'assumed'}}
 return {budget:prev.budget??null,minBudget:prev.minBudget??null,budgetSource:prev.budgetSource||''}
}
function liters(s){const m=String(s||'').toLowerCase().match(/(\d+(?:[.,]\d+)?)\s*(ml|litros?|l)\b/);return m?Math.round(Number(m[1].replace(',','.'))*(m[2]==='ml'?1:1000)):null}
function nameTokens(p){return fold(p.name).split(' ').filter(t=>!generic.has(t)&&t.length>1&&!/^\d+(?:w)?$/.test(t))}
function family(p){return fold(p.name)}
export function initialState(){return {goal:'',goals:[],mode:'recommend',budget:null,minBudget:null,budgetSource:'',payment:'pix',terms:[],names:[],brands:[],allowAccessoryBrands:false,unknownBrand:'',volume:null,qty:1,kitCount:null,vehicle:'',cheap:false,focus:'',exclude:[],query:'',detail:false,unknown:false,spec:'',experience:''}}
function identify(q,products){
 const best=new Map()
 for(const p of products){
   const n=family(p), tokens=nameTokens(p)
   const specific=tokens.filter(t=>has(q,t))
   let score=has(q,n)?100:specific.length?10*specific.length:0
   if(score&&specific.length<tokens.length)score-=2*(tokens.length-specific.length)
   if(score>0){const old=best.get(n);if(!old||score>old.score)best.set(n,{name:n,score,tokens:specific})}
 }
 const list=[...best.values()].sort((a,b)=>b.score-a.score)
 // Only keep distinct strongly matching names; avoid generic phrases and incidental fragments.
 const result=[]
 for(const a of list){if(a.score<7||result.some(r=>a.tokens.length&&a.tokens.every(t=>r.tokens.includes(t))))continue;result.push(a);if(result.length===4)break}
 return result.map(x=>x.name)
}
// Correct only unambiguous single edits in a narrow vocabulary.
const vocabulary='encardido encardida corrente correntes motor pneus pneu brilho brilhante brilhando cera ceras lavar limpar lavagem estofado estofados vidro vidros banco bancos painel couro rodas plastico plasticos desbotado lubrificar desengraxar parabrisa polimento hidratar espelhado'.split(' ')
function near(a,b){
 if(Math.abs(a.length-b.length)>1)return false
 if(a.length>b.length)return near(b,a)
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length!==b.length)return a.slice(i)===b.slice(i+1)
 return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)
}
function conversational(q,products){
 const protectedWords=new Set([...generic,...products.flatMap(p=>fold(p.name).split(' '))])
 return q.replace(/\bsera que\b/g,'').replace(/\bsem brilho\b/g,'opaco').replace(/\b(?:dar um grau|dar aquele trato) na pintura\b/g,'brilho na pintura')
 .replace(/\b(?:encerar|enceramento|encerada)\b/g,'cera')
 .replace(/\b(?:limpando|limpah|limpazinho)\b/g,'limpar')
 .replace(/\b(?:cheiroso|cheirosinho|perfumada|cheirosa|perfumar)\b/g,'aroma')
 .replace(/\b(?:riscado|riscada|arranhado|arranhada|micro riscos)\b/g,'riscos')
 .replace(/\b[a-z]{4,}\b/g,w=>{
   if(protectedWords.has(w)||vocabulary.includes(w))return w
   const hits=vocabulary.filter(t=>near(w,t))
   return hits.length===1?hits[0]:w
 })
}
// Require evidence from the product itself, even when categories overlap.
const tasks={
 motor:['externa','Limpeza externa do motor',x=>x.c==='limpeza externa'&&/\bmotores\b|\bmotor\b/.test(x.t)&&/limp|desengrax/.test(x.t)],
 verniz:['brilho','Acabamento do motor',x=>has(x.n,'verniz de motor')],
 corrente:['externa','Limpeza da corrente',x=>/\bcorrentes?\b/.test(x.t)&&/limp|desengrax|removedor/.test(x.t)&&!/(lubrificant|chain lube)/.test(x.n)&&x.c!=='lubrificantes'],
 lubrificar:['lubrificantes','Lubrificação da corrente',x=>x.c==='lubrificantes'&&/\bcorrentes?\b|chain lube/.test(x.t)],
 cera:['brilho','Cera para a pintura',x=>x.c==='protecao e brilho'&&/\b(cera|wax|waxx)\b/.test(x.n+' '+x.d)],
 brilho:['brilho','Brilho da pintura',x=>x.c==='protecao e brilho'&&/pintura|carroceria|cera/.test(x.d)&&/brilho|lustro|cera/.test(x.d)],
 banco:['interior','Limpeza de estofados',x=>x.c==='limpeza interna'&&/estofad|tecido|bancos/.test(x.d)&&/limp/.test(x.d)],
 painel:['interior','Limpeza de plásticos internos',x=>x.c==='limpeza interna'&&/paineis|painel|plasticos/.test(x.d)],
 rodas:['externa','Limpeza de rodas',x=>x.c==='limpeza externa'&&/\brodas?\b/.test(x.d)&&/limp/.test(x.d)&&!risky.test(x.d)],
 rodasBrilho:['pneus','Proteção das rodas',x=>/\brodas?\b/.test(x.d)&&/coating|selante/.test(x.d)],
 pneus:['pneus','Acabamento dos pneus',x=>/\bpneus?\b/.test(x.n+' '+x.d)&&x.c==='pneus e acabamento'&&/pretinho|preteador|revitalizador|selante|gel para pneus/.test(x.n+' '+x.d)],
 vidro:['vidros','Limpeza dos vidros',x=>x.c==='vidros'&&/limpador|limpa para brisa/.test(x.n+' '+x.d)&&!/anti fog|antiembacante/.test(x.n)],
 gordura:['externa','Remoção de graxa',x=>x.c==='limpeza externa'&&/graxa/.test(x.d)],
 piche:['externa','Remoção de piche',x=>x.c==='limpeza externa'&&has(x.d,'piche')],
 odores:['interior','Neutralização de odores',x=>/neutralizar odores|elimina odores/.test(x.d)],
 farois:['brilho','Proteção dos faróis',x=>/farois|farol/.test(x.d)&&/prote/.test(x.d)]
}
function need(q,focus){
 const dirty=/\b(lav\w*|limp\w*|encard\w*|suj\w*|marrom|amarelado|engordur\w*|oleos\w*|desengrax\w*|graxa|barro|lama|manch\w*|imund\w*|ensebad\w*|empoeir\w*|grud\w*|desencard\w*|gordura)\b/.test(q)
 const shine=/\b(brilh\w*|espelhad\w*|opac\w*|lustra\w*|reluz\w*|sem vida|efeito molhado|fosco de sol|apagada)\b/.test(q)
 const task=k=>[k,tasks[k][0]]
 if(/\b(fedendo|mau cheiro|cheiro ruim|fedor|tirar cheiro|tirar o cheiro|neutralizar odores)\b/.test(q))return task('odores')
 if(/\bcorrentes?\b/.test(q)){
   if(/lubrific|oleo|chain lube|engraxar/.test(q)&&!dirty)return task('lubrificar')
   if(dirty||has(q,'escova'))return task('corrente')
 }
 if(has(q,'motor')&&!/carter|flush|radiador|aditivo|injecao|combustivel/.test(q)){
   if(dirty||/cheio de oleo|vazou oleo|tirar (o )?oleo|remover (o )?oleo/.test(q))return task('motor')
   if(shine||/verniz|acabamento/.test(q))return task('verniz')
 }
 if(/\b(escova|aplicador|flanela|luva|pincel|toalha|boina)\b/.test(q))return null
 if(has(q,'couro'))return dirty?['couro limpar','couro']:[/hidrat|ressec/.test(q)?'couro hidratar':'','couro']
 if(/\bpneus?\b|pretinho|preteador/.test(q))return dirty&&!shine&&!has(q,'pretinho')?['pneu limpeza','pneus']:task('pneus')
 if(/\brodas?\b/.test(q)&&!has(q,'caixa')&&focus!=='ferroso')return shine||has(q,'proteger')?task('rodasBrilho'):task('rodas')
 if(/\b(vidros?|para brisa|parabrisa|espelhos?)\b/.test(q)){
   if(/embac|anti fog/.test(q))return ['antiembacante','vidros']
   if(/chuva acida|minera|marca.*agua|mancha.*agua/.test(q))return ['chuva acida','vidros']
   if(dirty&&!/polir|polidor|adesivo/.test(q))return task('vidro')
   return null
 }
 if(/\b(bancos?|estofados?|tecidos?|carpete|tapetes?)\b/.test(q))return task('banco')
 if(has(q,'painel')||has(q,'plastico interno'))return dirty?task('painel'):['plastico interno','plasticos']
 if(/\b(plasticos?|para choque|parachoque)\b/.test(q))return ['plastico externo','plasticos']
 if(/\b(farol|farois)\b/.test(q))return task('farois')
 if(/\b(ceras?|wax|carnauba)\b/.test(q)&&!/shampoo|lava autos|lavagem com cera/.test(q))return task('cera')
 if(has(q,'piche'))return task('piche')
 if(has(q,'graxa'))return task('gordura')
 if(shine&&!/polir|polimento|risco|lustro/.test(q))return task('brilho')
 if(dirty&&/\b(carro|carroceria|pintura|lataria|moto)\b/.test(q)&&(!focus||focus==='pintura escura')&&!/interior|por dentro|ar condicionado|cimento|piche|oleo|freio|radiador/.test(q))return ['','lavagem']
 return null
}
export function parseRequest(text,prev={},products=[]){
 let q=conversational(normalizeQuery(text),products)
 if(prev.subject&&/^(?:quero |pra |para )?(limpar|lavar|lubrificar|dar brilho|desengraxar|encardido|sujo|verniz|oleo)$/.test(q))q+=' '+prev.subject
 if(['cera','brilho'].includes(prev.focus)&&/^(?:em |na |no |para |pra |de )?(spray|pasta|liquida|carnauba|carro preto)$/.test(q))q=prev.focus+' '+q
 const reset=/\b(novo kit|outro kit|recomecar|nova consulta|do zero)\b/.test(q), base=reset?initialState():{...initialState(),...prev},budget=readBudget(text,base)
 const payment=/\b(cartao|credito|parcelado|debito|parcelas)\b/.test(q)?'card':/\b(pix|dinheiro|a vista)\b/.test(q)?'pix':base.payment
 const explicitKit=kitWords.test(q)
 const explicitCompare=/\b(comparar|compare|comparacao|diferenca|versus|vs)\b/.test(q)
 const detail=/\b(como usar|como aplicar|como funciona|para que serve|serve para|modo de uso|qual a funcao|qual e a funcao)\b/.test(q)
 const price=/\b(quanto custa|qual o preco|qual valor|quanto sai|preco de|valor de|quanto fica)\b/.test(q)
 const mode=explicitKit?'kit':explicitCompare?'compare':price?'price':detail?'detail':base.mode
 const vehicle=/\b(moto|motocicleta|motocicletas)\b/.test(q)?'Moto':/\b(carro|automovel|carros)\b/.test(q)?'Carro':base.vehicle
 const excluded=q.match(/\b(?:sem|nao quero|nao gosto de)\s+(cera|silicone|aroma|perfume|pretinho|brilho|alcool)\b/g)||[]
 const exclude=excluded.length?excluded.map(s=>s.replace(/^(sem|nao quero|nao gosto de)\s+/,'')):base.exclude
 const clean=q.replace(/\b(?:pode misturar acessorios|com acessorios de outras marcas|acessorios de qualquer marca)\b/g,'').replace(/\bbaunilha\b/g,'vanilla').replace(/\b(?:sem|nao quero|nao gosto de)\s+(cera|silicone|aroma|perfume|pretinho|brilho|alcool)\b/g,'')
 let matches=goals.filter(g=>g.id!=='kit').map(g=>({id:g.id,score:g.terms.reduce((s,t)=>s+(has(clean,t)?t.split(' ').length+1:0),0)})).filter(x=>x.score).sort((a,b)=>b.score-a.score)
 let focus=''
 const focuses=[
 ['chuva acida','vidros',['chuva acida','manchas de agua','marcas minerais','depositos minerais']],
 ['antiembacante','vidros',['embacado','embaca','embaçamento','antiembacante','anti fog','desembacar']],
 ['pneu limpeza','pneus',['limpar pneu','limpar pneus','pneu sujo','pneus sujos','limpeza dos pneus','limpeza de pneus']],
 ['pneu brilho','pneus',['pretinho','preteador','brilho no pneu','brilho nos pneus','pneu brilhando','pneu preto']],
 ['couro hidratar','couro',['hidratar couro','hidratar banco','hidratante','ressecado']],
 ['couro limpar','couro',['limpar couro','limpar banco de couro','limpeza de couro']],
 ['ferroso','externa',['ferroso','particulas de ferro','descontaminacao ferrosa']],
 ['cimento','externa',['cimento','argamassa']],
 ['barro','lavagem',['barro','lama','terra']],
 ['lavagem neutra','lavagem',['ph neutro','shampoo neutro','lavagem de manutencao']],
 ['lavagem seca','lavagem',['lavagem a seco','sem agua','ecologica']],
 ['motor','externa',['limpar motor','limpeza do motor','motor sujo']],
 ['ar condicionado','interior',['ar condicionado','ar condicionado sujo']],
 ['farol','brilho',['farol','farois']],
 ['pintura escura','brilho',['carro preto','pintura escura','pintura preta','carro escuro']],
 ['plastico externo','plasticos',['plastico externo','parachoque','para choque','plastico desbotado']],
 ['plastico interno','plasticos',['plastico interno','painel interno','painel do carro','limpar painel','painel sujo']]
 ]
 for(const [f,id,words] of focuses){if(any(clean,words)){focus=f;matches=[{id,score:99},...matches.filter(x=>x.id!==id)];break}}
 const subject=clean.match(/^(?:(?:eu|quero|um|uma|para|o|a|pra|pro|produto|algo|preciso|de|meu|minha) )*(motor|corrente)(?: d[ao] (?:carro|moto))?$/)?.[1]
 const intent=need(clean,focus)
 if(intent){
   focus=intent[0]
   matches=[{id:intent[1],score:100},...(explicitKit&&has(clean,'e')?matches.filter(m=>m.id!==intent[1]&&!mechanical.has(m.id)):[])]
 }
 let names=identify(clean.replace(/\b\d{1,2}\s*w\s*\d{2}\b/g,'').replace(/\bdot\s*[345]\b/g,''),products)
 if(has(clean,'vanilla')&&matches.some(x=>x.id==='aroma'))names=[...new Set(products.filter(p=>has(fold(p.name),'vanilla')).map(family))]
 if(intent){
   // Ignore incidental fragments such as "motor" in "verniz de motor".
   const descriptors=/^(motor|correntes?|limpa|limpeza|escova|verniz|azul|paste|pasta|spray|carnauba|hidratante|para|brisa|ar|alto|brilho|desengraxante|gel|interno|externo|pretinho|preto|roxo|pneus?|vidros?|rodas?|tecido|couro|estofados?|bancos?|limpador|cera|wax|carro|moto|de|automotivo|mini|hidratacao|espuma|protege|protecao|oleo|liquida)$/
   names=names.filter(n=>has(clean,n)||nameTokens({name:n}).some(t=>has(clean,t)&&!descriptors.test(t)))
 }
 const brandMatches=detectBrands(clean,products)
 const anyBrand=/\b(qualquer marca|sem preferencia de marca|sem marca especifica|pode misturar marcas|todas as marcas)\b/.test(q)
 // Unknown explicit brands should ask for clarification, not silently recommend competitors.
 const brandClaim=clean.match(/\b(?:marca|fabricante)\s+(?:da\s+|de\s+)?([a-z][a-z0-9]*(?:\s+[a-z][a-z0-9]*)?)/)
 let unknownBrand=!brandMatches.length&&!anyBrand&&brandClaim&&!['qualquer','tanto','especifica','boa','melhor'].includes(brandClaim[1].split(' ')[0])?brandClaim[1].split(' ')[0]:''
 const kitProductCount=String(text).match(/\b(\d{1,2})\s*(?:produtos?|itens?|pe[cç]as?)\b/i)

 let newVolume=liters(text)
 // Product shorthand: "vfloc 500" or "v floc 1,5" refers to a real size when it exists.
 if(!newVolume&&names.length&&!/\b(?:ate|orcamento|reais|contos?|pix|cartao)\b/i.test(q)&&!String(text).includes('R$')){
   const raw=String(text).match(/(?:^|\s)(\d+(?:[,.]\d+)?)\s*$/)
   if(raw&&!/\b(?:de|por|com)\s+\d/.test(q)){
     const n=Number(raw[1].replace(',','.')),size=n<20?Math.round(n*1000):Math.round(n)
     if(products.some(p=>names.includes(family(p))&&liters(p.volume)===size)){newVolume=size;if(budget.budgetSource==='assumed'){budget.budget=base.budget??null;budget.minBudget=base.minBudget??null;budget.budgetSource=base.budgetSource||''}}
   }
 }

 const qty=String(text).match(qtyRx)
 const spec=(q.match(/\b\d{1,2}\s*w\s*\d{2}\b/)?.[0]||q.match(/\bdot\s*[345]\s*1?\b/)?.[0]||'').replace(/\s/g,'')
 const tokens=clean.split(' ').filter(w=>w.length>2&&!stop.has(w)&&!/^\d+$/.test(w)&&!brands.flatMap(b=>b.split(' ')).includes(w)&&!wordMoney.some(([wrd])=>wrd.split(' ').includes(w)))
 const goalIds=matches.map(x=>x.id).filter(id=>!(focus.startsWith('couro')&&id==='interior')&&!(focus.startsWith('pneu')&&id==='brilho'))
 const newTopic=Boolean(matches.length||names.length||tokens.length&&!explicitCompare&&!explicitKit)
 // Explicit new requests clear old product constraints. Short follow-ups retain context.
 const state={...base,...budget,payment,vehicle,exclude,mode,query:text,allowAccessoryBrands:/\b(pode misturar acessorios|com acessorios de outras marcas|acessorios de qualquer marca)\b/.test(q)?true:brandMatches.length?false:base.allowAccessoryBrands,unknownBrand:unknownBrand||(!brandMatches.length&&!anyBrand&&!newTopic?base.unknownBrand:''),kitCount:kitProductCount?Math.max(1,Math.min(20,+kitProductCount[1])):base.kitCount,detail:detail||mode==='detail',cheap:/\b(barato|barata|economico|economica|menor preco)\b/.test(q)?true:/\b(melhor qualidade|premium|profissional)\b/.test(q)?false:base.cheap,experience:/\b(iniciante|primeira vez)\b/.test(q)?'iniciante':/\b(profissional|lava jato|lavajato)\b/.test(q)?'profissional':base.experience}
 if(newTopic){
   state.goal=goalIds[0]||'';state.goals=goalIds
   state.names=names;state.terms=names.length||goalIds.length?[]:tokens
   state.focus=focus;state.attributes=tasks[focus]?clean.split(' ').filter(t=>/^(pasta|spray|liquida|carnauba|escova|pret[oa]|escur[ao])$/.test(t)):[];
   if(newTopic&&!excluded.length)state.exclude=[]
   state.brands=brandMatches;state.volume=newVolume
   state.spec=spec;state.qty=qty?Math.max(1,Math.min(99,+qty[1])):1
   if(!explicitKit&&!explicitCompare&&!detail&&!price)state.mode='recommend'
 }else{
   if(brandMatches.length)state.brands=brandMatches
   if(newVolume)state.volume=newVolume
   if(qty)state.qty=Math.max(1,Math.min(99,+qty[1]))
   if(spec)state.spec=spec
   if(explicitKit&&!state.goal&&brandMatches.length)state.names=[]
 }
 if(newTopic||subject){
   state.subject=subject||''
   state.ask=subject==='motor'?'Você quer limpar o motor por fora, dar acabamento ou procurar óleo?':subject==='corrente'?'Você quer limpar ou lubrificar a corrente?':''
   state.chainBoth=focus==='corrente'&&/e (depois )?lubrificar|lubrificar e (limpar|lavar)/.test(clean)&&!/sem lubrificar|nao (quero )?lubrificar/.test(clean)
   if(state.chainBoth)state.mode='kit'
   if(focus==='motor'&&/por dentro|intern[ao]|interior/.test(clean))state.ask='A limpeza interna do motor é diferente da lavagem externa. Confirme o procedimento com um mecânico antes de escolher o produto.'
   if(focus==='pneus'&&vehicle==='Moto')state.ask='Para pneus de moto, não indico pretinho ou produtos de brilho. Se quiser remover a sujeira, digite “limpar pneus”.'
   if(['corrente','lubrificar'].includes(focus)&&/bicicleta|bike/.test(clean))state.ask='Não confirmei no catálogo a indicação para correntes de bicicleta. Consulte a equipe para verificar a compatibilidade.'
   if(focus==='piche'&&vehicle==='Carro')state.ask='Não confirmei um removedor de piche para essa aplicação no carro. Consulte a equipe para verificar a superfície.'
   if(focus==='farois'&&/amarel|restaur|polir|limpar/.test(clean))state.ask='Encontrei proteção para faróis, mas não confirmei um restaurador de lentes no catálogo. Consulte a equipe antes de comprar.'
 }
 if(anyBrand){state.brands=[];state.unknownBrand='';state.allowAccessoryBrands=false}
 if(brandMatches.length){state.brands=brandMatches;state.unknownBrand='';if(!names.length&&base.names?.length){state.names=[];state.volume=null;state.terms=[]}}
 if(explicitKit&&!unknownBrand&&!brandMatches.length&&!matches.length&&!names.length&&tokens.length){
   // A bare unknown term after kit is likely a brand or product, so don't invent a general kit.
   const relevant=tokens.filter(t=>!['monta','montar','monte','combo','conjunto','pacote','cesta','todos','todas'].includes(t))
   if(relevant.length&&!products.some(p=>relevant.some(t=>has(fold(p.name),t)||has(fold(p.category),t))))state.unknownBrand=relevant[0]
 }
 if(state.mode==='kit'){
   state.qty=1
   const chosen=products.find(p=>state.names.includes(family(p)))
   state.namedGoal=chosen?goals.find(g=>g.category.some(c=>fold(c)===fold(chosen.category)))?.id||'':''
 }
 state.unknown=!!state.unknownBrand||!(state.goal||state.terms.length||state.names.length||state.brands.length||state.mode==='kit')
 return state
}
const focusTerms={
 'chuva acida':['chuva acida','depositos minerais','marcas minerais'],
 'antiembacante':['anti fog','antiembacante','embacamento'],
 'pneu limpeza':['limpador para pneus','limpador de pneus','delet','limpeza de pneus'],
 'pneu brilho':['pretinho','preteador','revitalizador','finalizador','alto brilho'],
 'couro hidratar':['hidratante','hidrata','hidratacao','hidratar'],
 'couro limpar':['limpador','limpeza','higicouro'],
 'ferroso':['ferroso','particulas de ferro'],
 'cimento':['cimento','argamassa'],
 'barro':['barro','terra','sujeira aderida'],
 'lavagem neutra':['ph neutro','neutro'],
 'lavagem seca':['ecologica','lavagem a seco','sem agua'],
 'motor':['motor','chassi'],
 'ar condicionado':['ar condicionado','higienizador'],
 'farol':['farol','farois'],
 'pintura escura':['pinturas escuras','black edition','pintura escura'],
 'plastico externo':['plastico externo','plasticos externos','parachoque','externos'],
 'plastico interno':['plastico interno','plasticos internos','painel','internos']
}
const mechanical=new Set(['oleo','freio','arrefecimento','manutencao','lubrificantes'])
const risky=/\b(acido|acida|desincrustante|querosene|solvente|removedor de cimento|desengraxante de chassi)\b/
function index(p){const n=fold(p.name),c=fold(p.category),d=fold([p.description,p.usage].join(' '));return {p,n,c,d,t:n+' '+c+' '+d,v:liters(p.volume)}}
function rank(items,state,id,opts={}){
 const g=map.get(id),focus=opts.focus??state.focus,task=tasks[focus]
 let list=[]
 for(const x of items){
  if(state.brands?.length&&!state.brands.some(b=>has(x.n,b)))continue
  if(state.volume&&!opts.kit&&x.v!==state.volume)continue
  if(state.exclude?.some(t=>has(x.t,t)))continue
  if(state.spec&&!x.t.replace(/\s/g,'').includes(state.spec))continue
  let score=0
  if(state.names?.length&&!opts.kit){
    if(!state.names.includes(x.n))continue
    score=100
  }else if(task){score=35}
  else if(g){
    if(!g.category.some(c=>fold(c)===x.c))continue
    score=35
    if(g.focus.length){const rel=g.focus.filter(t=>has(x.n,t)||has(x.d,t)).length;if(!rel&&['lavagem','pneus','interior','brilho'].includes(id))continue;score+=rel*4}
  }else if(state.terms?.length){
    const found=state.terms.filter(t=>has(x.t,t))
    if(found.length<Math.max(1,Math.ceil(state.terms.length/2)))continue
    score=found.reduce((s,t)=>s+(has(x.n,t)?20:has(x.c,t)?10:3),0)
  }else if(state.brands?.length)score=15
  else continue
  if(task){
    if(!task[2](x))continue
    const attrs=state.attributes||[]
    if(focus==='corrente'){
      if(attrs.includes('escova')&&!has(x.n,'escova'))continue
      if(!has(x.n,'escova'))score+=30
    }
    if(focus==='cera'||focus==='brilho'){
      if(attrs.some(t=>['pasta','spray','liquida','carnauba'].includes(t)&&!has(x.t,t)))continue
      if(/black edition|pinturas escuras/.test(x.t))score+=attrs.some(t=>/pret|escur/.test(t))?40:-30
      if(has(x.d,'brilho'))score+=10
      if(has(x.d,'cera'))score+=6
    }
  }else if(focus&&!opts.ignoreFocus&&(!state.names?.length||opts.kit)){const f=focusTerms[focus]||[];const m=f.filter(t=>has(x.n,t)||has(x.d,t)).length;if(!m)continue;score+=m*15}
  if(state.vehicle==='Carro'&&id==='oleo'&&any(x.t,['moto','motos','motocicleta','motocicletas']))continue
  if(state.vehicle==='Moto'){
    if(id==='oleo'&&!state.names?.length&&!any(x.t,['moto','motos','motocicleta','motocicletas','2t','4t','dois tempos','quatro tempos']))continue
    if(has(x.t,'carro')&&!any(x.t,['moto','motos','motocicleta'])&&['oleo','lavagem'].includes(id))score-=15
    if(any(x.t,['moto','motos','motocicleta','motocicletas']))score+=20
  }
  if(id==='lavagem'&&!state.names?.length){if(any(x.n,['luva','bloco','clay bar']))continue;if(!focus&&risky.test(x.t))continue;if(state.vehicle==='Carro'&&has(x.n,'moto v'))continue}
  if(opts.safe&&risky.test(x.t))continue
  if(state.experience==='iniciante'&&risky.test(x.t)&&!state.names?.length)continue
  if(opts.role&&!opts.role(x))continue
  const reason=opts.reason||task?.[1]||g?.hint||'Correspondência com sua busca'
  list.push({...x,score,reason})
 }
 return list.sort((a,b)=>state.cheap?a.cost-b.cost||b.score-a.score:b.score-a.score||a.cost-b.cost)
}
const role=(id,reason,test,focus='',priority=2)=>({id,reason,test,focus,priority})
const accessory=(reason,terms,priority=2)=>role('',reason,x=>any(x.n,terms),'',priority)
// Each step has a specific purpose. Products of the same formulation are variants, not extra steps.
const shampoo=role('lavagem','Shampoo para lavar a pintura',x=>!any(x.n,['luva','bloco','clay bar','moto v','v eco','carnauba plus'])&&!risky.test(x.t)&&any(x.d,['shampoo','lava autos','lavagem']),'',6)
const wax=role('brilho','Cera ou proteção da pintura',x=>!any(x.n,['verniz de motor','v light','v paint','gladius','makker','black edition'])&&any(x.d,['cera','selante','pintura'])&&!has(x.d,'pinturas vitrificadas'),'',4)
const tireclean=role('pneus','Limpeza dos pneus',x=>any(x.t,['delet','limpador para pneus','limpador de pneus']),'',5)
const tirefinish=role('pneus','Pretinho para finalizar pneus',x=>any(x.d,['pretinho','preteador','revitalizador','finalizador','gel maquiador','selante sintetico para pneus','restaurador pigmentado para pneus','gel para realcar'])&&any(x.t,['pneu','pneus','lateral dos pneus'])&&!any(x.n,['delet','ecoblack','verniz de motor','sinergy wheel']),'',3)
const cloth=accessory('Flanela para secar e dar acabamento',['flanela de microfibra','toalha magica'],4)
const mitt=accessory('Luva ou esponja para aplicar shampoo',['luva de microfibra','luva azul de microfibra','bloco de espuma'],5)
const sponge=accessory('Aplicador de cera ou revitalizador',['aplicador de espuma','aplicador de microfibra'],2)
const tireapp=accessory('Aplicador para lateral dos pneus',['aplicador de pretinho','aplicador roxo para pneus'],2)
const brush=accessory('Pincel para limpar cantos e frestas',['pincel de cerdas macias','kit de escovas manuais'],3)
const tirebrush=accessory('Escova para limpar pneus',['escova para limpeza de pneus','escova para caixa de roda'],3)
const glass=role('vidros','Limpeza dos vidros',x=>any(x.d,['limpador','limpa vidro'])&&!any(x.t,['anti fog','chuva acida','polidor','restaurador','reservatorio','palhetas']),'',3)
const glasscloth=accessory('Flanela exclusiva para vidros',['flanela para vidros'],3)
const inner=role('interior','Higienização de bancos e interior',x=>any(x.d,['multilimpador','limpador','estofados'])&&!any(x.n,['ar condicionado','flexus']),'',5)
const interiorPlastic=role('plasticos','Acabamento de plásticos internos',x=>any(x.d,['plasticos internos','paineis','laterais de portas'])&&!any(x.d,['vitrificador','coating']),'',3)
const aroma=role('aroma','Aromatizante para finalizar o interior',null,'',1)
const leatherClean=role('couro','Limpeza do couro',x=>any(x.t,['limpador','higicouro']),'',5)
const leatherHydrate=role('couro','Hidratação do couro',x=>any(x.t,['hidratante','hidratacao','hidracouro']),'',5)
const antiFog=role('vidros','Antiembaçante para a face interna',x=>any(x.t,['anti fog','antiembacante','embacamento']),'',2)
const glassProtection=role('vidros','Proteção hidrorrepelente dos vidros',x=>any(x.d,['selante hidrorrepelente para vidros']),'',2)
const motorcycleWash=role('lavagem','Shampoo específico para moto',x=>has(x.n,'moto v'),' ',6)
const washExterior=[shampoo,mitt,cloth,wax,tirefinish,glass,tireclean,tirebrush,glasscloth]
const fullCare=[shampoo,mitt,cloth,wax,inner,tirefinish,glass,tireclean,interiorPlastic,brush,aroma]
function kitRoles(state){
 const ids=state.goals?.length?state.goals:state.goal?[state.goal]:[]
 const named=state.names?.length?role('','Produto solicitado',x=>state.names.includes(x.n)&&(!state.volume||x.v===state.volume),'',8):null
 if(!ids.length){
   if(named){
     const productGoal=state.namedGoal
     if(productGoal==='lavagem')return [named,mitt,cloth,wax,tirefinish,glass]
     if(productGoal==='brilho')return [named,cloth,sponge,shampoo]
     if(productGoal==='pneus')return [named,tirebrush,tireapp,cloth]
     if(productGoal==='interior')return [named,cloth,brush,interiorPlastic,aroma]
     return [named,cloth]
   }
   if(state.vehicle==='Moto')return [motorcycleWash,mitt,cloth,brush]
   return fullCare
 }
 const roles=[]
 if(tasks[state.focus]){
   const [id,reason]=tasks[state.focus]
   const primary=role(id,reason,x=>(!state.names.length||state.names.includes(x.n))&&(state.focus!=='corrente'||!has(x.n,'escova')||state.attributes?.includes('escova')),state.focus,8)
   if(state.focus==='corrente')return [primary,accessory('Escova para a corrente',['escova azul para limpeza de corrente']),...(state.chainBoth?[role('lubrificantes',tasks.lubrificar[1],null,'lubrificar',6)]:[])]
   if(state.focus==='lubrificar')return [primary]
   const extras=ids.slice(1).flatMap(goal=>kitRoles({...state,goal,goals:[goal],focus:'',names:[]}))
   const complements=['cera','brilho'].includes(state.focus)?[sponge,cloth,shampoo,mitt]:state.focus==='pneus'?[tireapp,cloth]:state.focus==='vidro'?[glasscloth]:[cloth]
   return [...new Map([primary,...complements,...extras.filter(r=>r.id!==id)].map(r=>[r.reason,r])).values()]
 }

 for(const id of ids){
  if(id==='lavagem'){
    if(state.vehicle==='Moto')roles.push(motorcycleWash,mitt,cloth,brush)
    else if(state.focus==='lavagem seca')roles.push(role('lavagem','Lavagem ecológica ou a seco',null,state.focus,6),cloth,glass)
    else if(state.focus)roles.push(role('lavagem','Lavagem específica do veículo',null,state.focus,6),mitt,cloth,wax,tirefinish,glass)
    else roles.push(...washExterior)
  }
  else if(id==='pneus'&&state.vehicle==='Moto')roles.push(tireclean,tirebrush)
  else if(id==='pneus')roles.push(tireclean,tirefinish,tirebrush,tireapp)
  else if(id==='brilho')roles.push(state.focus?role(id,'Proteção específica da pintura',null,state.focus,6):wax,sponge,cloth,shampoo,mitt)
  else if(id==='couro')roles.push(leatherClean,leatherHydrate,cloth,sponge)
  else if(id==='interior')roles.push(state.focus?role(id,'Limpeza interna específica',null,state.focus,6):inner,cloth,brush,interiorPlastic,glass,aroma)
  else if(id==='vidros')roles.push(state.focus?role(id,'Cuidado específico de vidros',null,state.focus,6):glass,glasscloth,glassProtection,antiFog)
  else if(id==='plasticos')roles.push(role(id,'Revitalizar plásticos',null,state.focus,6),sponge,cloth,inner)
  else if(id==='acessorios')roles.push(mitt,cloth,sponge,brush,tirebrush,accessory('Pulverizador',['pulverizador']))
  else if(id==='aroma')roles.push(aroma,inner,cloth)
  else if(id==='polimento')roles.push(role(id,'Produto de polimento',null,state.focus,6),cloth,accessory('Boina para polimento',['boina']))
  else if(!mechanical.has(id))roles.push(role(id,map.get(id)?.hint||'Produto',null,state.focus,6))
 }
 if(named)roles.unshift(named)
 return [...new Map(roles.map(r=>[r.reason,r])).values()]
}
function kitCandidates(items,state,r){
 const brandOkay=x=>!state.brands?.length||state.brands.some(b=>has(x.n,b))||(state.allowAccessoryBrands&&r.reason!=='Produto solicitado'&&any(x.c,['acessorios','lavagem','vidros'])&&r.id==='')
 let candidates
 if(!r.id)candidates=items.filter(x=>r.test(x)&&!state.exclude?.some(t=>has(x.t,t))&&brandOkay(x)).map(x=>({...x,score:25,reason:r.reason}))
 else candidates=rank(items.filter(x=>!state.volume||state.names?.length||x.v===state.volume),{...state,brands:state.brands||[],names:[],volume:null,cheap:false},r.id,{kit:true,focus:r.focus.trim(),role:r.test,safe:!r.focus.trim(),reason:r.reason})
 return candidates.map(x=>({...x,priority:r.priority,role:r.reason})).sort((a,b)=>b.score-a.score||a.cost-b.cost)
}
const familyConflict=(rows,x)=>rows.some(r=>r.p.id===x.p.id||r.n===x.n||
  (r.reason===wax.reason&&has(x.n,'lava autos com cera'))||
  (x.reason===wax.reason&&has(r.n,'lava autos com cera')))
function meaningful(plan,state){
 const reasons=plan.rows.map(x=>x.reason)
 if(state.goal==='acessorios')return true
 if(reasons.includes(glasscloth.reason)&&!reasons.includes(glass.reason)&&state.goal!=='vidros')return false
 if(state.focus!=='pneus'&&reasons.includes(tireapp.reason)&&!reasons.includes(tirefinish.reason))return false
 if(!['brilho','cera'].includes(state.focus)&&reasons.includes(sponge.reason)&&!reasons.includes(wax.reason)&&!reasons.includes(leatherHydrate.reason)&&!reasons.some(r=>/prote[cç][aã]o|revitalizar/.test(r.toLowerCase())))return false
 return true
}
function kitItems(products,state,cents){
 return products.filter(p=>Number.isFinite(p.price)&&p.price>0).map(p=>({...index(p),cost:cents(p)})).filter(x=>Number.isFinite(x.cost)&&x.cost>0&&x.cost<= (state.budget==null?Infinity:Math.round(state.budget*100)))
}
function kitResult(x){return {p:x.p,reason:x.reason,qty:1}}
function selectKit(products,state,cents){
 const cap=state.budget==null?Infinity:Math.round(state.budget*100),min=state.minBudget==null?0:Math.round(state.minBudget*100)
 const items=kitItems(products,state,cents),roles=kitRoles(state)
 const choices=roles.map(r=>kitCandidates(items,state,r))
 const required=roles[0]?.reason
 let plans=[{rows:[],total:0,score:0,priority:0}]
 // Preserve a range of exact cost points instead of discarding pricier candidates early.
 // One best plan per 1%-of-budget bucket / step count / leading-role presence.
 const bucketSize=Number.isFinite(cap)?Math.max(1,Math.ceil(cap/160)):100
 for(const options of choices){
   const buckets=new Map()
   const keep=p=>{
     const hasPrimary=p.rows.some(r=>r.reason===required)?1:0
     const k=p.rows.length+':'+hasPrimary+':'+Math.floor(p.total/bucketSize)
     const old=buckets.get(k)
     if(!old||p.priority>old.priority||p.priority===old.priority&&(state.cheap?p.total<old.total:p.total>old.total)||p.priority===old.priority&&p.total===old.total&&p.score>old.score)buckets.set(k,p)
   }
   for(const plan of plans){
      keep(plan)
      for(const x of options){
        if((state.kitCount&&plan.rows.length>=state.kitCount)||plan.total+x.cost>cap||familyConflict(plan.rows,x))continue
        keep({rows:[...plan.rows,x],total:plan.total+x.cost,score:plan.score+x.score,priority:plan.priority+x.priority})
      }
   }
   plans=[...buckets.values()]
 }
 let valid=plans.filter(p=>meaningful(p,state)&&p.total>=min&&p.rows.length&&p.rows.some(x=>x.reason===required||state.goal==='acessorios'||!['acessorios', 'vidros'].includes(x.c)&&!/pano|aplicador|escova|flanela|luva/i.test(x.reason)))
 if(tasks[state.focus])valid=valid.filter(p=>p.rows.some(x=>x.reason===required))
 else if(state.names?.length)valid=valid.filter(p=>p.rows.some(x=>x.reason==='Produto solicitado'))
 if(valid.some(p=>p.rows.some(x=>x.reason===required)))valid=valid.filter(p=>p.rows.some(x=>x.reason===required))
 // Real kits use multiple distinct steps when the budget permits.
 if((state.kitCount||2)>1&&valid.some(p=>p.rows.length>=2))valid=valid.filter(p=>p.rows.length>=2)
 if(state.kitCount&&valid.some(p=>p.rows.length===state.kitCount))valid=valid.filter(p=>p.rows.length===state.kitCount)
 const richest=Math.max(0,...valid.map(p=>p.rows.length))
 if(state.cheap||!Number.isFinite(cap)){
   // Economic option: focus on the core stages, no artificial spend.
   if(state.cheap&&!state.kitCount){const core=valid.filter(p=>p.rows.length<=3);if(core.length)valid=core}
   valid.sort((a,b)=>b.rows.length-a.rows.length||b.priority-a.priority||a.total-b.total||b.score-a.score)
 }else{
   const near=valid.filter(p=>p.rows.length>=Math.max(2,richest-1))
   if(near.length)valid=near
   const tolerance=Math.max(1,Math.round(cap*.0025))
   const maxTotal=Math.max(0,...valid.map(p=>p.total))
   // Use the closest feasible total; when almost tied, prefer coverage and useful stages.
   valid.sort((a,b)=>{
      const at=a.total>=maxTotal-tolerance,bt=b.total>=maxTotal-tolerance
      if(at!==bt)return Number(bt)-Number(at)
      return at?b.rows.length-a.rows.length||b.priority-a.priority||b.total-a.total||b.score-a.score:b.total-a.total||b.priority-a.priority
   })
 }
 const primary=valid[0]
 let best=primary
 if(primary&&state.kitVariant){
   const first=new Set(primary.rows.map(x=>x.p.id))
   const alternate=valid.filter(p=>p.rows.length>=Math.max(1,primary.rows.length-1)&&(!Number.isFinite(cap)||p.total>=primary.total-Math.max(100,Math.round(cap*.06)))&&p.rows.filter(x=>!first.has(x.p.id)).length>=Math.min(2,primary.rows.length))
   if(alternate.length)best=alternate[(state.kitVariant-1)%alternate.length]
 }
 if(best)return best.rows.map(kitResult)
 if(!state.goal&&state.brands?.length&&!state.names?.length){
    return items.filter(x=>state.brands.some(b=>has(x.n,b))&&(!state.volume||x.v===state.volume)&&!state.exclude?.some(t=>has(x.t,t))&&x.cost>=min&&!risky.test(x.t)&&!mechanical.has(goals.find(g=>g.category.some(c=>fold(c)===x.c))?.id)).sort((a,b)=>state.cheap?a.cost-b.cost:b.cost-a.cost).slice(0,1).map(x=>({p:x.p,reason:'Produto da marca solicitada · kit não disponível',qty:1}))
 }
 return []
}
export function kitAlternatives(products,state,cents,rows){
 if(state.mode!=='kit')return {}
 const items=kitItems(products,state,cents),roles=kitRoles(state),cap=state.budget==null?Infinity:Math.round(state.budget*100)
 const total=rows.reduce((a,x)=>a+cents(x.p)*x.qty,0),out={}
 for(const row of rows){
    const r=roles.find(r=>r.reason===row.reason)
    if(!r)continue
    const others=rows.filter(x=>x.p.id!==row.p.id).map(x=>({...index(x.p),reason:x.reason}))
    const alt=kitCandidates(items,state,r).filter(x=>x.p.id!==row.p.id&&!familyConflict(others,x)&&total-cents(row.p)+x.cost<=cap&&meaningful({rows:[...others,x]},state))
    alt.sort((a,b)=>state.cheap?a.cost-b.cost:b.cost-a.cost||b.score-a.score)
    if(alt.length)out[row.p.id]=alt.slice(0,4).map(kitResult)
 }
 return out
}
export function recommend(products,state,cents){
 if(state.unknownBrand||state.ask)return []
 const price=x=>cents(x)
 const cap=state.budget==null?Infinity:Math.round(state.budget*100)
 const min=state.minBudget==null?0:Math.round(state.minBudget*100)
 const qty=state.mode==='kit'?1:state.qty||1
 const items=products.filter(p=>Number.isFinite(p.price)&&p.price>0).map(p=>({...index(p),cost:price(p)})).filter(x=>Number.isFinite(x.cost)&&x.cost>0&&x.cost*qty<=cap)
 if(state.mode==='kit')return selectKit(products,state,cents)
 let all=rank(items,state,state.goal).filter(x=>x.cost*qty>=min)
 if(state.mode==='compare'&&state.names?.length>1){const result=[];for(const name of state.names){const item=all.find(x=>x.n===name);if(item)result.push(item)}all=result}
 else if(!state.names?.length&&!state.volume){const seen=new Set();all=all.filter(x=>{if(seen.has(x.n))return false;seen.add(x.n);return true})}
 return all.slice(0,state.mode==='compare'?4:state.mode==='price'||state.mode==='detail'?8:6).map(x=>({p:x.p,reason:x.reason,qty}))
}
export function kitStepCount(state){return state.kitCount||kitRoles(state).length}
export function brandLabel(b){return formatBrand(b)}
export function caution(state){
 if(state.goals?.some(id=>mechanical.has(id))||mechanical.has(state.goal))return 'Para óleo, fluido, aditivo ou lubrificante, confirme a especificação exata no manual do veículo antes de comprar. O consultor não determina compatibilidade mecânica.'
 if(state.vehicle==='Moto')return 'Em motos, não aplique produtos de acabamento na banda de rodagem, freios ou áreas de contato. Confira a indicação no rótulo.'
 if(['externa','polimento'].includes(state.goal))return 'Confira as superfícies compatíveis e as instruções do fabricante. Produtos concentrados ou abrasivos podem danificar materiais se usados incorretamente.'
 return ''
}
export function costPerLiter(p,cents){const v=liters(p.volume);return v?Math.round(cents*1000/v):null}


// Resolve references against the last list the customer actually saw.
export function conversation(text,prev,products,rows,site){
 const q=fold(text)
 const answers=[]
 const say=(rx,value)=>{if(rx.test(q)&&value)answers.push(value)}
 say(/\b(endereco|localizacao|onde (fica|voces ficam|e a loja|estao localizados)|como chegar|loja fisica)\b/,site.address)
 say(/\b(horario|abre|fecha|abert[oa]s?|funcionamento|atende hoje|funciona hoje)\b/,'Confirme o horário de atendimento pelo WhatsApp antes de sair.')
 say(/\b(whats(?:app)?|zap|telefone|contato|atendente|falar com (alguem|vendedor|a loja))\b/,'WhatsApp da Black Blue +'+site.phone+'.')
 say(/\b(insta|instagram)\b/,site.instagram)
 say(/\b(frete|entreg\w*|retir\w*|enviam|prazo|delivery|cep)\b/,'Combine entrega ou retirada pelo WhatsApp. Informe seu CEP à equipe para confirmar frete e prazo.')
 say(/\b(como (faco para |posso |eu )?(comprar|pedir|finalizar|fazer (um |o )?pedido)|fechar pedido|checkout)\b/,'Adicione os produtos, ajuste as quantidades no carrinho e toque em “Finalizar pedido”. Envie a lista pelo WhatsApp para confirmar com a loja.')
 say(/\b(formas? de pagamento|como (eu )?(pago|pagar)|aceita\w*|parcel\w*|juros|desconto|cupom|pagar pelo site)\b/,'O pagamento é combinado pelo WhatsApp. A loja oferece Pix'+(site.discount?' com '+site.discount+'% de desconto':'')+' e cartão parcelado sem juros. Confirme as parcelas e demais condições com a equipe.')
 say(/\b(favorit\w*|salvar produtos?)\b/,'Toque no coração do produto e abra Favoritos para rever a seleção neste navegador.')
 say(/\b(carrinho|minha sacola)\b/,site.cart)
 say(/\b(quais marcas|que marcas|marcas disponiveis)\b/,'Marcas identificadas no catálogo: '+availableBrands(products).map(b=>b.label).join(', ')+'.')
 say(/\b(categorias|o que (voces )?vendem|quais tipos de produtos)\b/,site.categories)
 say(/\b(troca de produto|devolucao|garantia|rastreio|rastrear|status do pedido|meu pedido chegou|cancelar pedido)\b/,'Fale com a equipe pelo WhatsApp com os dados do pedido para confirmar as condições ou consultar o andamento.')
 if(/^(oi|ola|opa|bom dia|boa tarde|boa noite|oi tudo bem|o que voce faz|ajuda)$/.test(q))answers.push('Posso indicar produtos, comparar opções, montar kits e explicar como comprar. Qual parte do veículo você quer cuidar?')
 const parsed=parseRequest(text,prev,products)
 const explicit=identify(normalizeQuery(text),products)
 const info=answers.join(' ')
 const stock=/\b(estoque|disponivel|disponiveis|pronta entrega)\b/.test(q)
 const usage=/\b(como (eu )?(uso|usar|aplico|aplicar|passo|passar|diluir|diluo)|dilui\w*|rende\w*|rendimento|modo de uso|aplicacao|serve|funcao|finalidade|posso usar|pode usar|compativel|misturar com|ph)\b/.test(q)
 const compare=/\b(mais barato|mais barata|menor preco|mais em conta|custo beneficio|compara\w*|diferenca|melhor|vale mais|compensa|versus|vs)\b/.test(q)
 const price=/\b(preco|valor|custa|sai|fica|quanto da|quanto e|economizo)\b/.test(q)
 const ordinals=['primeir','segund','terceir','quart','quint','sext','setim','oitav']
 const positions=[...q.matchAll(/\b(primeir|segund|terceir|quart|quint|sext|setim|oitav)[oa]\b/g)].map(m=>ordinals.indexOf(m[1]))
 if(/\bultim[oa]\b/.test(q))positions.push(rows.length-1)
 const follow=/\b(esse|essa|este|esta ai|esses|esses dois|desses|dessas|deles|delas|dele|dela|nele|nisso|ele|ela|os dois|os dois juntos|todos juntos)\b/.test(q)
 const direct=/^(?:e |mas )?(?:qual |o que |como |quanto |pra que |para que )?(?:a |o |eu )?(?:uso|aplico|usar|aplicar|diluicao|rendimento|serve|funciona|preco|valor|custa|fica|sai|diferenca|mais barato|mais barata|melhor|compensa|vale mais|e o melhor|e o mais barato)(?: no pix| no cartao| entre os dois)?$/.test(q)
 const simple=/^(e |mas |agora )?(no |por |com |pelo |ate |somente |so |mais |o mais |a mais )?(pix|cartao|credito|barat[oa]s?|economic[oa]s?|sem limite|(?:r )?\d+(?: \d+)?(?: reais| ml| l| litros?| unidades?)?)$/.test(q)
 if(info&&!explicit.length&&!positions.length&&(!parsed.goal||parsed.goal===prev.goal||!/\b(quero|indique|indica|recomenda|preciso|kit)\b/.test(q)))return {state:prev,message:info,only:true}
 const payment=/\b(cartao|credito|pix)\b/.test(q)?parsed.payment:prev.payment
 const old={...prev,payment}
 const notice=stock?'A loja confirma a disponibilidade pelo WhatsApp.':''
 const detailNote=/\b(serve|compativel|posso|pode|misturar|ph|dilui\w*|rende\w*)\b/.test(q)?'Confira a indicação e o modo de uso abaixo. Se o rótulo ou a ficha não confirmar essa aplicação ou proporção, consulte a equipe antes de usar.':''
 if(!explicit.length&&(positions.length||follow||direct||(!simple&&(usage||compare||price||stock)&&!parsed.goal&&!parsed.names.length&&!parsed.terms.length&&!parsed.brands.length&&!kitWords.test(q)))){
   if(!rows.length||positions.some(i=>!rows[i]))return {state:prev,only:true,message:'Qual é o nome do produto ou a opção que você quer consultar?'}
   const chosen=positions.length?[...new Set(positions)].map(i=>rows[i]):/\bos dois\b/.test(q)?rows.slice(0,2):rows
   if(/\b(juntos|somados|total de todos)\b/.test(q))return {state:prev,only:true,message:'A soma dessas opções é '+site.total(chosen)+'.'}
   if(prev.mode==='kit'&&!positions.length&&price&&!usage&&!compare)return {state:old,rows,message:'O kit fica em '+site.total(chosen)+'.'}
   const state={...old,mode:usage?'detail':compare?'compare':price?'price':'detail',names:chosen.map(r=>family(r.p)),terms:[],unknown:false,ask:''}
   return {state,rows:chosen,message:[info,notice,detailNote].filter(Boolean).join(' ')}
 }
 if(simple&&!explicit.length&&(rows.length||prev.goal||prev.names.length||prev.mode==="kit")){
   const state={...old,...readBudget(text,prev),cheap:parsed.cheap}
   if(/sem limite/.test(q)){state.budget=null;state.minBudget=null}
   if(liters(text))state.volume=liters(text)
   if(qtyRx.test(q))state.qty=parsed.qty
   return {state}
 }
 if(!parsed.goal&&!parsed.names.length&&!parsed.unknownBrand&&parsed.mode!=='kit'&&parsed.terms.length){
   // Ignore conversation fillers when searching published descriptions and usage.
   const words=parsed.terms.filter(t=>!/^(voces|vcs|teriam|vcs|indica|sugere|recomendam|recomenda|algo|coisa|algum|alguma|como|usado|posso|funciona|serve|melhores|manda|encontro|vende|vendem|procuro|busco|estou|querendo|seria|queria|gostaria|deixar|precisando|utilizar|usar|muito|bem|aqui|estoque|encontrar)$/.test(t))
   if(words.length)parsed.terms=words
 }
 if(explicit.length&&(usage||price||compare||stock)&&!kitWords.test(q)){
   Object.assign(parsed,{mode:usage?'detail':compare?'compare':'price',names:explicit,terms:[],goal:'',goals:[],focus:'',unknown:false,attributes:[]})
 }
 return {state:parsed,message:[info,notice,usage&&explicit.length?detailNote:''].filter(Boolean).join(' ')}
}
