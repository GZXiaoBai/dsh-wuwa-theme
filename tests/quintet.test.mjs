import { test } from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import vm from 'node:vm'
import sharp from 'sharp'
import {cast,styles,teams,solo,owner,collection,legacyLook,parseLook,lookOf,defaults,portraitField,selected} from '../catalog.js'
import {sceneRows,scriptsByMood,fifthScenes} from '../src/duty/talk.js'

test('v3 looks gain only new portrait defaults; invalid v4 input never becomes a legacy import',()=>{
 const v3=legacyLook({...defaults,style:'pixel',character:'quartet',quartetPortrait:'review'})
 assert.equal(Object.hasOwn(v3,'xixiPortrait'),false)
 const parsed=parseLook(v3)
 assert.deepEqual(parsed,{...v3,xixiPortrait:'hello',quintetPortrait:'daily'})
 assert.equal(selected(parsed),'review')
 const current=lookOf({...defaults,character:'quintet',quintetPortrait:'home',xixiPortrait:'work4'})
 assert.deepEqual(parseLook(current),current)
 assert.equal(legacyLook(current).character,'phoebe')
 assert.equal('journal' in current,false)
 for(const key of ['journal','__proto__','html','css','url','bookmark','book','constructor']){
   const bad={...v3,[key]:'https://example.invalid/'}
   delete bad.motion
   assert.throws(()=>parseLook(bad))
 }
 for(const raw of [null,[],{...v3,character:'xixi'},{...v3,xixiPortrait:'hello'},
    {...current,quintetPortrait:'work3'},{...current,customColor:'url(foo)'},{...current,character:'<img>'}])
   assert.throws(()=>parseLook(raw))
})
test('legacy teams stay intact, five-person scenes have a line per role',()=>{
 assert.deepEqual(teams.trio,['phoebe','nuo','ai'])
 assert.deepEqual(teams.quartet,[...teams.trio,'yaya'])
 assert.deepEqual(teams.quintet,[...teams.quartet,'xixi'])
 assert.equal(Object.keys(fifthScenes).length,8)
 const lines=Object.keys(scriptsByMood).flatMap(mood=>{
   assert.equal(sceneRows(mood,'trio'),scriptsByMood[mood])
   assert.equal(sceneRows(mood,'quartet'),scriptsByMood[mood])
   const rows=sceneRows(mood,'quintet')
   for(const row of rows){
    assert.equal(row.length,solo.length)
    assert.ok(row.every(value=>typeof value==='string'&&value.trim()))
   }
   return rows.flat()
 })
 assert.equal(lines.length,200)
 assert.equal(new Set(lines).size,200)
 assert.equal(owner('quintet','peek'),'xixi')
 assert.equal(owner('quintet','ask'),'ai')
 assert.equal(owner('quintet','typing'),'phoebe')
 assert.equal(owner('quintet','oops'),'nuo')
 assert.equal(owner('quintet','tea'),'yaya')
})
test('all 290 character assets and 24 field notes decode from hashed package files',async()=>{
 const seen=new Set()
 const files=readdirSync('lib/assets')
 for(const hero of [...cast,'birds'])for(const style of styles){
   const birds=hero==='birds'
   const keys=birds?Array.from({length:12},(_,n)=>n):collection(hero)
   for(const key of keys){
     const prefix=hero+'-'+style+'-'+key+'-'
     const matches=files.filter(f=>f.startsWith(prefix))
     assert.equal(matches.length,1,prefix)
     if(!birds)assert.equal(selected({[portraitField[hero]]:key},hero),key)
     const data=readFileSync('lib/assets/'+matches[0])
     const {data:raw,info}=await sharp(data).ensureAlpha().raw().toBuffer({resolveWithObject:true})
     const id=createHash('sha256').update(raw).digest('hex')
     assert.ok(!seen.has(id),prefix+' duplicate decoded image')
     seen.add(id)
     if(birds) assert.equal(info.width*2,info.height*3)
     else if(['quintet','xixi'].includes(hero)){
       if(hero==='quintet')assert.equal(info.width*2,info.height*5)
       let clear=0,solid=0
       for(let i=3;i<raw.length;i+=4){
        if(raw[i]===0)clear++
        else if(raw[i]===255)solid++
        else if(style==='pixel')assert.fail(prefix+' fractional pixel alpha')
       }
       assert.ok(clear>0&&solid>0,prefix+' missing alpha or content')
     }
   }
 }
 assert.equal(seen.size,314)
})
test('twenty stock prompts retain stable ids and provide four per companion',()=>{
 const js=readFileSync('src/lazy/prompts.js','utf8')
 const rows=vm.runInNewContext(js+';stock',{solo})
 assert.equal(rows.length,20)
 for(const [i,r] of rows.entries()){
  assert.equal(r.id,'stock'+i)
  assert.equal(r.hero,solo[Math.floor(i/4)])
  assert.ok(r.body.length>15)
 }
})
test('11 rc.5 slots retained and scripts reference only relative local resources',()=>{
 const js=readFileSync('client.js','utf8')
 const slots=[...js.matchAll(/\bslot\('([^']+)'/g)].map(m=>m[1])
 assert.equal(new Set(slots).size,11)
 for(const name of ['room','studio','album','prompts','birds','card']){
  const file='client.'+name+'.js'
  assert.ok(js.includes("require.async('./"+file+"')"))
  assert.doesNotMatch(readFileSync(file,'utf8'),/https?:\/\/|\bfetch\s*\(|\bXMLHttpRequest\b/)
 }
})
