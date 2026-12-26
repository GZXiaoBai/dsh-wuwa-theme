// macOS only. Usage: node scripts/qa-native41.mjs [dist/<local 4.1 .tgz>]
// Uses PetHost's normal transport with the hidden AppKit child. No interaction
// with a running desktop, no model requests, no desktop profiles or credentials.
import assert from 'node:assert/strict'
import {execFileSync,spawn} from 'node:child_process'
import {chmod,cp,lstat,mkdir,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {createInterface} from 'node:readline'
import {once} from 'node:events'
import {tmpdir} from 'node:os'
import {dirname,join,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {PetHost} from '../host/linked.js'
import {checkPath,childEnv,digest,materialize,targets} from '../host/runtime.js'

assert.equal(process.platform,'darwin','Run on a Mac after npm run native:stage')
const workspace=fileURLToPath(new URL('../',import.meta.url))
const archive=process.argv[2] && resolve(process.argv[2])
const stage=join(workspace,'native-runtime','darwin')
const scratch=await mkdtemp(join(tmpdir(),'DSH 桌宠 regression '))
const unpacked=join(scratch,'插件 副本')
const packageRoot=join(unpacked,'package')
const root=join(packageRoot,'native-runtime')
const copy=join(root,'darwin'), manifest=join(copy,'files.json')
const buildHome=join(scratch,'测试 Home')
const temp=join(scratch,'私有 运行副本')
const prevTmp=process.env.TMPDIR
const binary=targets.darwin
const client='hidden-regression-0001'
const base={character:'xixi',style:'sticker',size:'normal',quiet:false,dark:false,status:'idle',clock:null}
const casts=['phoebe','nuo','ai','yaya','xixi','trio','quartet','quintet']
const statuses=['idle','typing','ask','mail','oops']
const styles=['sticker','pixel'],sizes=['small','normal','large']
const env=childEnv({HOME:buildHome,CFFIXED_USER_HOME:buildHome,LANG:'zh_CN.UTF-8',TMPDIR:temp+sep,
  DEEPSEEK_API_KEY:'fixture',NODE_OPTIONS:'fixture'})
assert.deepEqual(Object.keys(env).sort(),['CFFIXED_USER_HOME','HOME','LANG','TMPDIR'])
const runs=[]
const report={version:'4.1.0',platform:process.platform,arch:process.arch,hidden:true,source:archive?'packed':'staged'}
const host=new PetHost({
  heartbeat:150,
  timeout:20000,
  prepare:async (platform,arch)=> {
    // Exercise the launch copy with a non-executable pnpm-like source.
    const bundle=await materialize(platform,arch,root)
    assert.equal(dirname(bundle.dir),temp)
    assert(bundle.binary.includes(' '))
    assert.equal((await lstat(bundle.binary)).mode & 0o777,0o700)
    assert.equal((await lstat(join(copy,binary))).mode & 0o777,0o644)
    assert.equal(await digest(bundle.binary),report.binarySHA256)
    const app=join(bundle.dir,'QuintetPet.app')
    execFileSync('/usr/bin/codesign',['--verify','--all-architectures','--deep','--strict',app],{stdio:'pipe'})
    if(!runs.length){
      // Built-in tests invoke native menu selectors against a collecting
      // emitter, separate from the real JSONL round trips below.
      const qa=execFileSync(bundle.binary,['--check-bundle'],{encoding:'utf8',env,cwd:bundle.dir,stdio:'pipe',timeout:20000})
      assert.match(qa,/menu events/)
      report.hiddenAppKitSelfTest=qa.trim().split('\n')
    }
    return bundle
  },
  run:bundle=>{
    const child=spawn(bundle.binary,['--dsh-linked','--check'],{
      cwd:bundle.dir,env,stdio:['pipe','pipe','ignore'],shell:false
    })
    const lines=createInterface({input:child.stdout,crlfDelay:Infinity})
    const run={dir:bundle.dir,child,ready:0,seqs:[],badFrames:0}
    lines.on('line',line=>{
      let message
      try { message=JSON.parse(line) } catch { run.badFrames++;return }
      if(message?.type==='ready' && message.v===1 && !run.seqs.length) run.ready++
      else if(message?.type==='ack' && Number.isSafeInteger(message.seq)) run.seqs.push(message.seq)
      else run.badFrames++
    })
    runs.push(run)
    return child
  }
})
const send=(op,fields={})=>host.handle(op,{client,...fields})
const sync=state=>send('sync',{state})
async function cleaned(expected) {
  const run=runs.at(-1)
  await host.clean
  assert.equal(run.child.signalCode,null)
  assert.equal(run.child.exitCode,0)
  assert.equal(run.ready,1)
  assert.equal(run.badFrames,0)
  assert.deepEqual(run.seqs,Array.from({length:expected},(_,i)=>i+1))
  await assert.rejects(lstat(run.dir),{code:'ENOENT'})
  assert.equal(host.current,null)
}
try{
  await Promise.all([temp,unpacked,buildHome].map(p=>mkdir(p,{recursive:true})))
  process.env.TMPDIR=temp
  const listing=JSON.parse(await readFile(join(stage,'files.json'),'utf8'))
  assert.equal(listing.version,1)
  assert.equal(Object.keys(listing.files).filter(p=>p.endsWith('.png')).length,250)
  report.binarySHA256=listing.files[binary]
  if(archive){
    assert(archive.endsWith('.tgz'))
    report.packageSHA256=await digest(archive)
    // Only accept the local build's known resource names; extract no scripts.
    // Reject archives with unexpected paths or symlinks before unpacking.
    const prefix='package/native-runtime/darwin/'
    const expected=new Set(['files.json',...Object.keys(listing.files)].map(n=>prefix+n))
    const entries=execFileSync('/usr/bin/tar',['-tzf',archive,'--',prefix],{encoding:'utf8'}).trim().split('\n')
    assert.equal(entries.length,expected.size)
    for(const k of entries) assert(expected.delete(k),'Unexpected archive entry')
    const modes=execFileSync('/usr/bin/tar',['-tvzf',archive,'--',prefix],{encoding:'utf8'}).trim().split('\n')
    assert.equal(modes.length,entries.length)
    assert(modes.every(row=>row.startsWith('-')),'Native files must be regular files')
    execFileSync('/usr/bin/tar',['-xzf',archive,'-C',unpacked,'--',prefix])
    // Refuse to test stale code from a different build.
    for(const name of ['host/linked.js','host/runtime.js','catalog.js']){
      const file=execFileSync('/usr/bin/tar',['-xOzf',archive,'--','package/'+name])
      assert(file.equals(await readFile(join(workspace,name))),name+' differs from source')
    }
  } else {
    await cp(stage,copy,{recursive:true})
  }
  assert.deepEqual(JSON.parse(await readFile(manifest,'utf8')),listing)
  for(const [name,sha] of Object.entries(listing.files)){
    checkPath('darwin',name)
    assert((await lstat(join(copy,name))).isFile())
    assert.equal(await digest(join(copy,name)),sha)
  }
  await chmod(join(copy,binary),0o644)
  // Bad checksums stop at the launch copy and leave the staged package alone.
  const bad=structuredClone(listing)
  bad.files[binary]='0'.repeat(64)
  await writeFile(manifest,JSON.stringify(bad))
  await assert.rejects(materialize('darwin',process.arch,root),/Invalid checksum/)
  assert.deepEqual(await readdir(temp),[])
  await writeFile(manifest,JSON.stringify(listing))
  report.checksumRejection=true
  for(const invalid of [{...base,note:'private'},{...base,clock:{type:'work'}},{...base,character:'other'}]){
    assert.deepEqual(await sync(invalid),{error:'invalid'})
  }
  assert.equal(runs.length,0)
  assert.deepEqual(await sync(base),{linked:true,seq:1})
  assert.deepEqual(await send('sync',{client:'hidden-follower-0002',state:base}),{error:'follower'})
  assert.deepEqual(await send('stop',{client:'hidden-follower-0002'}),{error:'follower'})
  assert.equal(runs.length,1)
  const clocks=[null,...['work','rest'].flatMap((type,i)=>[
    {type,paused:false,end:Date.now()+(i?300000:1500000),left:0},
    {type,paused:true,end:0,left:i?120000:650000}
  ])]
  let seq=1
  for(const character of casts)for(const style of styles)for(const dark of [false,true])
    for(const status of statuses)for(const clock of clocks){
      const size=sizes[seq%sizes.length],quiet=seq%2===0
      const res=await sync({character,style,size,status,quiet,dark,clock})
      assert.deepEqual(res,{linked:true,seq:++seq})
    }
  report.matrixCases=seq-1
  // A queued resume came from the previous paused clock. Reading the event
  // after a new timer is shown must retain the old ACK on the renderer side.
  const previousSeq=seq
  host.receive(host.current,{type:'action',op:'resume'})
  assert.deepEqual(await send('recover'),{ok:true})
  assert.deepEqual(await sync({...base,clock:clocks[1]}),{linked:true,seq:++seq})
  assert.deepEqual(await send('next'),{event:{type:'action',op:'resume',ackSeq:previousSeq}})
  report.queuedClockAckPreserved=true
  assert.deepEqual(await send('next'),{event:null})
  report.recoverThenAck=true
  // Exercise the host side of the menu contract with synthetic payloads.
  // This does not click or automate the user's macOS menu bar.
  host.receive(host.current,{type:'action',op:'start'})
  host.receive(host.current,{type:'action',op:'size',value:'bad'})
  host.receive(host.current,{type:'action',op:'pause',ackSeq:99999})
  const events=[
    {type:'action',op:'character',value:'quintet'},
    {type:'action',op:'style',value:'pixel'},
    {type:'action',op:'size',value:'small'},
    ...['desk','focus','birds','pause','resume'].map(op=>({type:'action',op}))
  ]
  for(const event of events){
    const pending=send('next')
    host.receive(host.current,event)
    const expected=['pause','resume'].includes(event.op)?{...event,ackSeq:seq}:event
    assert.deepEqual(await pending,{event:expected})
  }
  report.hostSyntheticMenuCases=events.length
  assert.deepEqual(await send('stop'),{stopped:true})
  await cleaned(seq)
  report.stopAcks=seq
  // Peer EOF: child terminates itself, host notices and removes its private copy.
  assert.deepEqual(await sync(base),{linked:true,seq:1})
  const child=runs.at(-1).child
  const closed=once(child,'close')
  child.stdin.end()
  const timeout=setTimeout(()=>child.kill('SIGTERM'),8000)
  try{await closed}finally{clearTimeout(timeout)}
  await cleaned(1)
  report.eof=true
  // A new owner can attach after a polite stop and an unexpected disconnect.
  assert.deepEqual(await sync({...base,character:'trio'}),{linked:true,seq:1})
  const waiting=send('next')
  await host.dispose()
  assert.deepEqual(await waiting,{error:'closed'})
  await cleaned(1)
  assert.deepEqual(await sync(base),{error:'closed'})
  assert.equal(runs.length,3)
  assert.equal(new Set(runs.map(r=>r.dir)).size,3)
  assert.equal((await lstat(join(copy,binary))).mode & 0o777,0o644)
  report.totalAcks=runs.reduce((total,r)=>total+r.seqs.length,0)
  report.cleanExits=runs.length
}finally{
  await host.dispose()
  if(prevTmp===undefined)delete process.env.TMPDIR
  else process.env.TMPDIR=prevTmp
  await rm(scratch,{recursive:true,force:true,maxRetries:3})
}
await assert.rejects(lstat(scratch),{code:'ENOENT'})
console.log(JSON.stringify({...report,cleaned:true},null,2))
