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
export function parseRequest(text,prev={},products=[]){
 const q=normalizeQuery(text), reset=/\b(novo kit|outro kit|recomecar|nova consulta|do zero)\b/.test(q), base=reset?initialState():{...initialState(),...prev},budget=readBudget(text,base)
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
 let names=identify(clean.replace(/\b\d{1,2}\s*w\s*\d{2}\b/g,'').replace(/\bdot\s*[345]\b/g,''),products)
 if(has(clean,'vanilla')&&matches.some(x=>x.id==='aroma'))names=[...new Set(products.filter(p=>has(fold(p.name),'vanilla')).map(family))]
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
   state.focus=focus;state.brands=brandMatches;state.volume=newVolume
   state.spec=spec;state.qty=qty?Math.max(1,Math.min(99,+qty[1])):1
   if(!explicitKit&&!explicitCompare&&!detail&&!price)state.mode='recommend'
 }else{
   if(brandMatches.length)state.brands=brandMatches
   if(newVolume)state.volume=newVolume
   if(qty)state.qty=Math.max(1,Math.min(99,+qty[1]))
   if(spec)state.spec=spec
   if(explicitKit&&!state.goal&&brandMatches.length)state.names=[]
 }
 if(anyBrand){state.brands=[];state.unknownBrand='';state.allowAccessoryBrands=false}
 if(brandMatches.length){state.brands=brandMatches;state.unknownBrand='';if(!names.length&&base.names?.length){state.names=[];state.volume=null;state.terms=[]}}
 if(explicitKit&&!unknownBrand&&!brandMatches.length&&!matches.length&&!names.length&&tokens.length){
   // A bare unknown term after kit is likely a brand or product, so don't invent a general kit.
   const relevant=tokens.filter(t=>!['monta','montar','monte','combo','conjunto','pacote','cesta','todos','todas'].includes(t))
   if(relevant.length&&!products.some(p=>relevant.some(t=>has(fold(p.name),t)||has(fold(p.category),t))))state.unknownBrand=relevant[0]
 }
 if(state.mode==='kit')state.qty=1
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
 const g=map.get(id),focus=opts.focus??state.focus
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
  }else if(g){
    if(!g.category.some(c=>fold(c)===x.c))continue
    score=35
    if(g.focus.length){const rel=g.focus.filter(t=>has(x.n,t)||has(x.d,t)).length;if(!rel&&['lavagem','pneus','interior','brilho'].includes(id))continue;score+=rel*4}
  }else if(state.terms?.length){
    const found=state.terms.filter(t=>has(x.t,t))
    if(found.length<Math.max(1,Math.ceil(state.terms.length/2)))continue
    score=found.reduce((s,t)=>s+(has(x.n,t)?20:has(x.c,t)?10:3),0)
  }else if(state.brands?.length)score=15
  else continue
  if(focus&&!opts.ignoreFocus&&(!state.names?.length||opts.kit)){const f=focusTerms[focus]||[];const m=f.filter(t=>has(x.n,t)||has(x.d,t)).length;if(!m)continue;score+=m*15}
  if(state.vehicle==='Moto'){
    if(id==='oleo'&&!state.names?.length&&!any(x.t,['moto','motos','motocicleta','motocicletas','2t','4t','dois tempos','quatro tempos']))continue
    if(has(x.t,'carro')&&!any(x.t,['moto','motos','motocicleta'])&&['oleo','lavagem'].includes(id))score-=15
    if(any(x.t,['moto','motos','motocicleta','motocicletas']))score+=20
  }
  if(id==='lavagem'&&!state.names?.length){if(any(x.n,['luva','bloco','clay bar']))continue;if(!focus&&risky.test(x.t))continue;if(state.vehicle==='Carro'&&has(x.n,'moto v'))continue}
  if(opts.safe&&risky.test(x.t))continue
  if(state.experience==='iniciante'&&risky.test(x.t)&&!state.names?.length)continue
  if(opts.role&&!opts.role(x))continue
  const reason=opts.reason||g?.hint||'Correspondência com sua busca'
  list.push({...x,score,reason})
 }
 return list.sort((a,b)=>state.cheap?a.cost-b.cost||b.score-a.score:b.score-a.score||a.cost-b.cost)
}
const role=(id,reason,test,focus='')=>({id,reason,test,focus})
const accessory=(reason,terms)=>role('',reason,x=>any(x.n,terms))
const shampoo=role('lavagem','1. Lavar a pintura',x=>!any(x.n,['luva','bloco','clay bar','moto v'])&&!risky.test(x.t))
const wax=role('brilho','2. Proteger a pintura',x=>!any(x.n,['verniz de motor','v light','v paint'])&&any(x.t,['cera','pintura','selante']))
const tireclean=role('pneus','Limpar pneus',x=>any(x.t,['delet','limpador para pneus','limpador de pneus']))
const tirefinish=role('pneus','Finalizar pneus',x=>any(x.t,['pretinho','preteador','revitalizador','finalizador'])&&!has(x.n,'delet'))
const cloth=accessory('Pano de microfibra para acabamento',['flanela de microfibra'])
const sponge=accessory('Acessório de aplicação',['aplicador de espuma','aplicador de microfibra'])
const glass=role('vidros','Limpar vidros',x=>any(x.t,['limpador','limpa vidro'])&&!any(x.t,['anti fog','chuva acida','polidor','restaurador']))
const inner=role('interior','Higienizar interior',x=>any(x.t,['multilimpador','limpador','estofados'])&&!has(x.n,'ar condicionado'))
const leatherClean=role('couro','Limpar couro',x=>any(x.t,['limpador','higicouro']))
const leatherHydrate=role('couro','Hidratar couro',x=>any(x.t,['hidratante','hidratacao','hidracouro']))
function kitRoles(state){
 const ids=state.goals?.length?state.goals:state.goal?[state.goal]:[]
 if(!ids.length){if(state.names?.length)return [role('','Produto solicitado',x=>state.names.includes(x.n)&&(!state.volume||x.v===state.volume)),cloth];if(state.vehicle==='Moto')return [role('lavagem','Lavar a moto',x=>has(x.n,'moto v')),cloth];return [shampoo,cloth,wax,inner,tireclean,tirefinish,glass]}
 const roles=[]
 for(const id of ids){
  if(id==='lavagem')roles.push(state.vehicle==='Moto'?role('lavagem','Lavar a moto',x=>has(x.n,'moto v')):state.focus?role('lavagem','Lavar o veículo',null,state.focus):shampoo,cloth)
  else if(id==='pneus'&&state.vehicle==='Moto')roles.push(tireclean,accessory('Escova de limpeza',['escova para limpeza de pneus']))
  else if(id==='pneus')roles.push(tireclean,tirefinish,accessory('Aplicador para pneus',['aplicador de pretinho','aplicador roxo para pneus']))
  else if(id==='brilho')roles.push(state.focus?role(id,'Proteção específica',null,state.focus):wax,sponge)
  else if(id==='couro')roles.push(leatherClean,leatherHydrate,cloth)
  else if(id==='interior')roles.push(state.focus?role(id,'Limpeza interna específica',null,state.focus):inner,cloth)
  else if(id==='vidros')roles.push(state.focus?role(id,'Cuidado específico de vidros',null,state.focus):glass,accessory('Pano para vidros',['flanela para vidros','flanela de microfibra']))
  else if(id==='plasticos')roles.push(role(id,'Revitalizar plásticos',null,state.focus),sponge)
  else if(id==='acessorios')roles.push(cloth,sponge,accessory('Escova ou pincel para detalhes',['escova','pincel']),accessory('Pulverizador',['pulverizador']))
  else if(id==='aroma')roles.push(role(id,'Aromatizar',null))
  else if(!mechanical.has(id))roles.push(role(id,map.get(id)?.hint||'Produto',null,state.focus))
 }
 if(state.names?.length)roles.unshift(role('','Produto solicitado',x=>state.names.includes(x.n)&&(!state.volume||x.v===state.volume)))
 return [...new Map(roles.map(r=>[r.reason,r])).values()]
}
export function recommend(products,state,cents){
 if(state.unknownBrand)return []
 const price=x=>cents(x)
 const cap=state.budget==null?Infinity:Math.round(state.budget*100)
 const min=state.minBudget==null?0:Math.round(state.minBudget*100)
 const qty=state.mode==='kit'?1:state.qty||1
 const items=products.filter(p=>Number.isFinite(p.price)&&p.price>0).map(p=>({...index(p),cost:price(p)})).filter(x=>Number.isFinite(x.cost)&&x.cost>0&&x.cost*qty<=cap)
 if(state.mode==='kit'){
  const roles=kitRoles(state),choices=[]
  for(const r of roles){
    let candidates
    if(!r.id)candidates=items.filter(x=>r.test(x)&&!state.exclude?.some(t=>has(x.t,t))&&(!state.brands?.length||state.brands.some(b=>has(x.n,b))||(state.allowAccessoryBrands&&r.reason!=='Produto solicitado'))).sort((a,b)=>a.cost-b.cost).map(x=>({...x,score:25,reason:r.reason}))
    else candidates=rank(items.filter(x=>!state.volume||x.v===state.volume),{...state,brands:state.brands||[],names:[],volume:null,cheap:false},r.id,{kit:true,focus:r.focus,role:r.test,safe:!r.focus,reason:r.reason})
    const sorted=[...candidates].sort((a,b)=>a.cost-b.cost);const shortlist=[...new Map([...candidates.slice(0,12),...sorted.slice(0,10)].map(x=>[x.p.id,x])).values()];choices.push(shortlist)
  }
  // Beam search: maximize covered kit steps before relevance/price; no duplicates.
  let plans=[{rows:[],total:0,score:0,priority:0}]
  for(const [step,options] of choices.entries()){
    let next=[]
    for(const plan of plans){next.push(plan);for(const x of options){if((state.kitCount&&plan.rows.length>=state.kitCount)||plan.total+x.cost>cap||plan.rows.some(r=>r.p.id===x.p.id||r.n===x.n))continue;next.push({rows:[...plan.rows,x],total:plan.total+x.cost,score:plan.score+x.score,priority:plan.priority+(step===0?4:step===1?2:1)})}}
    const order=(a,b)=>b.rows.length-a.rows.length||b.priority-a.priority||(state.cheap?a.total-b.total:b.score-a.score||a.total-b.total)
    next.sort(order)
    // Keep both relevant and inexpensive plans so an early expensive option cannot block a later step.
    const byCost=[...next].sort((a,b)=>b.rows.length-a.rows.length||a.total-b.total||b.priority-a.priority)
    const cheapest=new Map()
    for(const plan of byCost){const key=plan.rows.length+':'+plan.priority;if(!cheapest.has(key))cheapest.set(key,plan)}
    plans=[...new Set([...next.slice(0,200),...cheapest.values(),...byCost.slice(0,100)])]
  }
  const valid=plans.filter(p=>p.total>=min&&p.rows.some(x=>state.goal==='acessorios'||x.reason==='Produto solicitado'||!['acessorios'].includes(x.c)&&x.c!==fold('Acessórios')&&!/pano|aplicador|escova/i.test(x.reason)))
  const best=valid.sort((a,b)=>b.rows.length-a.rows.length||b.priority-a.priority||(state.cheap?a.total-b.total:b.score-a.score||a.total-b.total)).find(p=>!state.names?.length||p.rows.some(x=>x.reason==='Produto solicitado'))
  if(!best){
    if(!state.goal&&state.brands?.length&&!state.names?.length){
      return items.filter(x=>state.brands.some(b=>has(x.n,b))&&(!state.volume||x.v===state.volume)&&!state.exclude?.some(t=>has(x.t,t))&&x.cost>=min&&!risky.test(x.t)&&!mechanical.has(goals.find(g=>g.category.some(c=>fold(c)===x.c))?.id)).sort((a,b)=>a.cost-b.cost).slice(0,1).map(x=>({p:x.p,reason:'Produto da marca solicitada · kit não disponível',qty:1}))
    }
    return []
  }
  return best.rows.map(x=>({p:x.p,reason:x.reason,qty:1}))
 }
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
