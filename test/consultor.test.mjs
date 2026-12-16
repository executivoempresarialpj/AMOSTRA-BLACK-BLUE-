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
