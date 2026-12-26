// Exercise the signed native executable. --check runs the normal AppKit loop
// without showing windows, adding a menu bar icon or writing preferences.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {once} from 'node:events'
import {resolve} from 'node:path'
const binary=resolve(process.argv[2] || '.lab/native41/darwin/QuintetPet.app/Contents/MacOS/QuintetPet')
const valid={type:'state',v:1,seq:1,character:'quintet',style:'pixel',size:'normal',status:'typing',quiet:false,dark:true,clock:null}
async function run(explicitStop){
  const helper=spawn(binary,['--dsh-linked','--check'],{stdio:['pipe','pipe','pipe']})
  const exit=once(helper,'exit')
  const timeout=setTimeout(()=>helper.kill('SIGTERM'),20000)
  helper.stderr.on('data',()=>{}) // macOS runtime diagnostics stay out of the protocol
  const stdout=createInterface({input:helper.stdout,crlfDelay:Infinity})[Symbol.asyncIterator]()
  async function next(){
    const row=await stdout.next()
    assert(!row.done,'unexpected process exit')
    assert(Buffer.byteLength(row.value)<=4096)
    return JSON.parse(row.value)
  }
  function send(obj){ helper.stdin.write(JSON.stringify(obj)+'\n') }
  try{
    assert.deepEqual(await next(),{type:'ready',v:1})
    const clock={type:'work',paused:false,end:Date.now()+1500000,left:0}
    const bad=[
      {type:'other'},{seq:-1},{seq:1.75},{seq:true},{size:'gigantic'},{quiet:0},{dark:1},
      {style:'external'},{character:'other'},{v:2},{v:'1'},{status:'done'},{path:'not-allowed'},
      {clock:{...clock,token:'unknown'}},{clock:{...clock,paused:true}},{clock:{...clock,left:1}},
      {clock:{...clock,type:'pause'}},{clock:undefined}
    ]
    for(const patch of bad) send({...valid,seq:100,...patch})
    send({type:'stop',extra:true})
    helper.stdin.write('{"v":1,'+JSON.stringify({...valid,seq:199}).slice(1)+'\n')
    helper.stdin.write(' '.repeat(4097)+JSON.stringify({...valid,seq:200})+'\n')
    helper.stdin.write('\nnull\n[]\n{broken}\n')
    helper.stdin.write(Buffer.from([0xff,0x0a]))
    const first=JSON.stringify(valid)
    helper.stdin.write(first.slice(0,33))
    helper.stdin.write(first.slice(33)+'\r\n')
    assert.deepEqual(await next(),{type:'ack',seq:1})
    send(valid)
    send({...valid,seq:0})
    let seq=1
    for (const character of ['xixi','phoebe','ai','nuo','yaya','trio','quartet','quintet']){
      for (const status of ['idle','typing','ask','oops','mail']) {
        ++seq
        send({...valid,seq,character,status,style:seq%2?'pixel':'sticker',quiet:seq%3===0,dark:seq%4===0,
          size:['small','normal','large'][seq%3],
          clock:[null,clock,{...clock,type:'rest'},{...clock,paused:true,end:0,left:25000}][seq%4]})
      }
    }
    send({type:'recover'})
    send({...valid,seq:++seq})
    for(let i=2;i<=seq;i++) assert.deepEqual(await next(),{type:'ack',seq:i})
    if(explicitStop) send({type:'stop'})
    else helper.stdin.end('{"type":"state"')
    assert.deepEqual(await exit,[0,null])
    assert((await stdout.next()).done)
    console.log('OK · JSONL ready, '+seq+' ACKs, rejected invalid and duplicate frames, '+(explicitStop?'stop':'EOF'))
  }finally{
    clearTimeout(timeout)
    if(helper.exitCode===null && !helper.killed) helper.kill('SIGTERM')
  }
}
await run(true)
await run(false)
