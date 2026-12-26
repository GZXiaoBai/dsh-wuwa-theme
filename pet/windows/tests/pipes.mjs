// Exercise the exact line parser with actual Node pipes on the build machine.
// A console test host supplies streams in place of the WinExe inherited handles.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import assert from 'node:assert/strict'

for (const method of ['stop','eof']){
  const proc=spawn('dotnet',['tests/bin/Release/net10.0/CoreTests.dll','--linked-probe'],{
    stdio:['pipe','pipe','inherit'],windowsHide:true
  })
  const exited=once(proc,'exit')
  const lines=createInterface({input:proc.stdout})[Symbol.asyncIterator]()
  const timer=setTimeout(()=>proc.kill(),15000)
  async function expect(value){
    const next=await lines.next()
    assert.equal(next.done,false)
    assert.deepEqual(JSON.parse(next.value),value)
  }
  try{
    await expect({type:'ready',v:1})
    const frame={type:'state',v:1,seq:1,character:'quintet',style:'pixel',size:'normal',status:'ask',
      quiet:false,dark:true,clock:{type:'work',paused:false,end:Date.now()+10000,left:0}}
    const first=JSON.stringify(frame)
    proc.stdin.write(first.slice(0,19))
    await new Promise(resolve=>setImmediate(resolve))
    proc.stdin.write(first.slice(19)+'\n')
    await expect({type:'ack',seq:1})
    proc.stdin.write(Buffer.from([0xff,0x00,0x0a]))
    proc.stdin.write(first+'\n'+'a'.repeat(4097)+'\n'+JSON.stringify({...frame,seq:2,status:'idle',clock:null})+'\r\n')
    await expect({type:'ack',seq:2})
    if(method==='stop')proc.stdin.write('{"type":"stop"}\n')
    else proc.stdin.end(first.slice(0,12))
    const [code]=await exited
    assert.equal(code,0,'expected clean exit on '+method)
    assert.equal((await lines.next()).done,true,'unexpected output')
  }finally{
    clearTimeout(timer)
    if(proc.exitCode===null)proc.kill()
  }
}
console.log('PASS: child_process.spawn probe, partial and invalid frames, stop and EOF exit.')
