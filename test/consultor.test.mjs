import test from 'node:test'
import assert from 'node:assert/strict'
import {parseRequest, recommend, initialState, fold} from '../src/loja/consultor.js'
const products=[
 {id:'a',name:'Vonixx V-Floc',category:'Lavagem',volume:'500 ml',price:32,description:'Shampoo neutro para lavagem da pintura'},
 {id:'b',name:'Vonixx Sintra Fast',category:'Limpeza interna',volume:'500 ml',price:30,description:'Limpador de uso interno para higienização'},
 {id:'c',name:'Vintex Lava Autos',category:'Lavagem',volume:'500 ml',price:17,description:'Shampoo para lavagem da pintura'},
 {id:'d',name:'Flanela de Microfibra',category:'Acessórios',volume:'40 x 40 cm',price:7,description:'Pano de microfibra'},
 {id:'e',name:'Vintex Pneu Pretinho',category:'Pneus e acabamento',volume:'500 ml',price:19,description:'Revitalizador para pneus'},
 {id:'f',name:'Vonixx V-Mol',category:'Lavagem',volume:'1,5 L',price:49,description:'Lava autos desincrustante'},
 {id:'g',name:'Área 51 Alien Aromatizante',category:'Aromatizantes',price:29,description:'Aromatizante'}
]
const run=(q,prev=initialState())=>{
 const state=parseRequest(q,prev,products), cost=p=>Math.round(p.price*100*(state.payment==='pix'?.9:1))
 const rows=recommend(products,state,cost)
 if(state.mode==='kit'&&state.budget!=null)assert.ok(rows.reduce((a,x)=>a+cost(x.p)*x.qty,0)<=Math.round(state.budget*100))
 return {state,rows}
}
test('valores abreviados são tratados como teto',()=>{
 for(const [q,b] of [['kit de 50',50],['kit 50',50],['kit 50,90',50.9],['kit de cinquenta',50],['kit 50 no cartão',50]])assert.equal(run(q).state.budget,b)
 assert.equal(run('kit 50 no cartão').state.payment,'card')
})
test('marca e valor são interpretados juntos, inclusive aliases',()=>{
 const {state,rows}=run('kit vonix de 100')
 assert.deepEqual(state.brands,['vonixx']);assert.equal(state.budget,100)
 assert.ok(rows.length>0);assert.ok(rows.every(x=>fold(x.p.name).startsWith('vonixx ')))
})
test('marca inexistente não é substituída silenciosamente',()=>{
 const {state,rows}=run('kit marca x')
 assert.equal(state.unknownBrand,'x');assert.equal(rows.length,0)
})
test('volumes e números de marca não são dinheiro',()=>{
 assert.equal(run('kit de 500 ml').state.budget,null)
 assert.equal(run('kit de 500 ml').state.volume,500)
 assert.equal(run('kit Área 51').state.budget,null)
 assert.equal(run('vfloc 500').state.volume,500)
})
test('a conversa mantém marca e orçamento',()=>{
 const first=run('kit Vonixx de 50').state
 const second=run('de 100',first).state
 assert.equal(second.budget,100);assert.deepEqual(second.brands,['vonixx'])
 const third=run('no cartão',second).state
 assert.equal(third.payment,'card');assert.equal(third.budget,100)
 assert.deepEqual(run('novo kit 50',third).state.brands,[])
})
test('o número de itens e o orçamento são respeitados',()=>{
 const {state,rows}=run('kit 50 com 2 itens')
 assert.equal(state.kitCount,2);assert.equal(rows.length,2)
})
test('misturar acessórios só quando autorizado',()=>{
 const strict=run('kit Vonixx de 50')
 assert.ok(strict.rows.every(x=>fold(x.p.name).startsWith('vonixx ')))
 const mixed=run('kit Vonixx de 50 com acessórios de outras marcas')
 assert.ok(mixed.state.allowAccessoryBrands);assert.ok(mixed.rows.some(x=>x.p.category==='Acessórios'))
})

test('kit de lavagem usa orçamento e etapas distintas, sem passar do teto',()=>{
 const {state,rows}=run('kit lavagem de 80')
 assert.equal(state.budget,80)
 assert.ok(rows.length>=3)
 assert.ok(rows.some(r=>r.p.category==='Lavagem'))
 const cost=rows.reduce((a,r)=>a+Math.round(r.p.price*90)*r.qty,0)
 assert.ok(cost<=8000)
 assert.ok(cost>=5000)
})

const inventory=[
 ...products,
 {name:'Vonixx Vexus',category:'Limpeza externa',description:'Limpador para rodas e motores'},
 {name:'H7 Desengraxante Multiuso',category:'Limpeza externa',description:'Limpeza pesada de motores'},
 {name:'Razux Foxy',category:'Limpeza externa',description:'Removedor de graxa para limpeza de correntes'},
 {name:'Escova Azul para Limpeza de Corrente',category:'Acessórios'},
 {name:'Motul C2 Chain Lube Road',category:'Lubrificantes',description:'Lubrificante para corrente limpa'},
 {name:'Vonixx Verniz de Motor',category:'Pneus e acabamento'},
 {name:'Cera em Spray',category:'Proteção e brilho',description:'Cera em spray para dar brilho à pintura'},
 {name:'Cera em Pasta',category:'Proteção e brilho',description:'Cera em pasta para pintura'},
 {name:'Óleo de Motor',category:'Óleos de motor'},
 {name:'V-Light',category:'Proteção e brilho',description:'Proteção de faróis'}
].map((p,i)=>({id:String(i),price:40,...p}))
function search(q,prev){
 const state=parseRequest(q,prev,inventory)
 return {state,items:recommend(inventory,state,p=>100*p.price).map(x=>x.p.name)}
}
test('sujeira no motor não leva a óleos, vernizes ou shampoos',()=>{
 for(const q of ['motor encardido','motro sujo','lavar o motor','motor cheio de óleo','tirar graxa do motor'])assert.deepEqual(search(q).items,['Vonixx Vexus','H7 Desengraxante Multiuso'],q)
 assert.deepEqual(search('motor encardido até 30 reais').items,[])
 assert.deepEqual(search('limpeza do motor por dentro').items,[])
 assert.deepEqual(search('motor sujo vonixx').items,['Vonixx Vexus'])
})
test('corrente distingue limpeza, escova, lubrificação e pedido combinado',()=>{
 const {state,items}=search('corrente')
 assert.ok(state.ask);assert.deepEqual(items,[])
 for(const q of ['limpar','limpar a corente','limpar corrente sem lubrificar','corrente da moto encardida'])assert.deepEqual(search(q,state).items,['Razux Foxy','Escova Azul para Limpeza de Corrente'],q)
 assert.deepEqual(search('lubrificar',state).items,['Motul C2 Chain Lube Road'])
 assert.equal(search('limpar e lubrificar a corrente').items.length,3)
})
test('brilho considera superfície, formato e continuação da conversa',()=>{
 for(const q of ['cera','quero dar brilho','carro sem brilho','deixar a pintura brilhando'])assert.deepEqual(search(q).items,['Cera em Spray','Cera em Pasta'],q)
 assert.deepEqual(search('em pasta',search('cera').state).items,['Cera em Pasta'])
 assert.deepEqual(search('brilho nos pneus').items,['Vintex Pneu Pretinho'])
 assert.deepEqual(search('brilho no motor').items,['Vonixx Verniz de Motor'])
})

import {conversation} from '../src/loja/consultor.js'
const shop={address:'Socorro',discount:10,cart:'R$ 57',total:()=>'R$ 62'}
const options=products.slice(0,2).map(p=>({p,qty:1}))
test('seleção por posição, inclusive após pergunta sobre a loja',()=>{
 const first=parseRequest('shampoo até 50',initialState(),products)
 const faq=conversation('onde fica a loja?',first,products,options,shop)
 assert.equal(faq.message,'Socorro')
 assert.equal(faq.state,first)
 const response=conversation('Como uso o segundo?',faq.state,products,options,shop)
 assert.equal(response.state.mode,'detail')
 assert.deepEqual(response.rows,[options[1]])
 assert.equal(response.state.budget,50)
})
test('preços, pagamento e referências à seleção',()=>{
 const s=initialState()
 assert.equal(conversation('e no cartão?',s,products,options,shop).state.payment,'card')
 assert.equal(conversation('qual a diferença entre os dois?',s,products,options,shop).state.mode,'compare')
 assert.match(conversation('quanto custam os dois juntos?',s,products,options,shop).message,/62/)
 assert.match(conversation('quanto tem no meu carrinho?',s,products,options,shop).message,/57/)
 assert.match(conversation('como pagar?',s,products,options,shop).message,/10%/)
 assert.match(conversation('e o terceiro?',s,products,options,shop).message,/nome/)
})
test('consulta técnica não inventa diluição ou disponibilidade',()=>{
 const s=initialState()
 const result=conversation('qual a diluição do V-Floc?',s,products,[],shop)
 assert.equal(result.state.mode,'detail')
 assert.match(result.message,/rótulo/)
 assert.match(conversation('tem V-Floc em estoque?',s,products,[],shop).message,/WhatsApp/)
})
