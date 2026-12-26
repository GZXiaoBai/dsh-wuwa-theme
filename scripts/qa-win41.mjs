// On the build machine the .NET test host supplies real stdio pipes to the
// exact Windows decoder, without invoking WinForms or simulating a Windows UI.
import {spawn,execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {strict as assert} from 'node:assert'
import {PetHost} from '../host/linked.js'
import {cast,styles} from '../catalog.js'
import {digest} from '../host/runtime.js'

const dll=resolve('pet/windows/tests/bin/Release/net10.0/CoreTests.dll')
const bin=resolve('native-runtime/win32/QuintetPet.exe')
const archive=process.argv[2]
const expected=JSON.parse(readFileSync('native-runtime/win32/files.json','utf8')).files['QuintetPet.exe']
assert.equal(await digest(bin),expected)
if(archive){
 const bytes=execFileSync('tar',['-xOf',archive,'package/native-runtime/win32/QuintetPet.exe'],{maxBuffer:110000000})
 assert.equal(createHash('sha256').update(bytes).digest('hex'),expected)
}
const check=execFileSync('dotnet',[dll,bin,resolve('pet/windows/bin/Release/net10.0-windows/win-x64/QuintetPet.dll')],{cwd:resolve('pet/windows'),encoding:'utf8'}).trim()
const probe=execFileSync(process.execPath,[join('tests','pipes.mjs')],{cwd:resolve('pet/windows'),encoding:'utf8'}).trim()
let child
const host=new PetHost({platform:'win32',arch:'x64',prepare:async()=>({remove:async()=>{}}),
 run:()=>child=spawn('dotnet',[dll,'--linked-probe'],{stdio:['pipe','pipe','inherit']})})
const client='qa-windows-linked-v41'
let seq=0
try{
 for(const character of cast)for(const style of styles)for(const size of ['small','normal','large'])
 for(const status of ['idle','typing','ask','mail','oops'])
 for(const clock of [null,{type:'work',paused:false,end:Date.now()+1500000,left:0},{type:'rest',paused:true,end:0,left:225000}]){
  const state={character,style,size,status,clock,quiet:seq%2===0,dark:seq%5===0}
  const result=await host.handle('sync',{client,state})
  assert.deepEqual(result,{linked:true,seq:++seq})
 }
 assert.equal(seq,720)
 assert.deepEqual(await host.handle('recover',{client}),{ok:true})
 assert.deepEqual(await host.handle('stop',{client}),{stopped:true})
 assert.equal(host.current,null)
 assert.equal(child.exitCode,0)
 console.log(JSON.stringify({target:'win-x64',buildPlatform:process.platform,uiTested:false,packageSHA256:archive&&await digest(archive),binarySHA256:expected,check,probe,confirmed:seq,exit:child.exitCode},null,2))
}finally{await host.dispose()}
