import {execFileSync} from 'node:child_process'
import {readdir,readFile,mkdir,copyFile,lstat,rm,writeFile} from 'node:fs/promises'
import {join,dirname,resolve} from 'node:path'
import {digest,checkPath,targets} from '../host/runtime.js'
import assert from 'node:assert/strict'

const root=resolve('.lab/native41')
const dest=resolve('native-runtime')
const checkOnly=process.argv.includes('--check')
for(const [platform,bin] of Object.entries(targets)){
 const out=join(dest,platform)
 if(!checkOnly){
   if(process.argv.includes('--fresh'))execFileSync('bash',['scripts/build-pet-'+(platform==='darwin'?'mac':'win')+'.sh','--linked'],{stdio:'inherit'})
   const from=join(root,platform)
   assert((await lstat(join(from,bin))).isFile(),bin)
   const names=(await readdir(from,{recursive:true})).sort()
   const files={}
   await rm(out,{recursive:true,force:true})
   for(const n of names){
     const src=join(from,n),file=join(out,n)
     const meta=await lstat(src)
     if(meta.isDirectory())continue
     const key=n.replaceAll('\\','/')
     assert(meta.isFile(),key)
     const notice=platform==='win32'&&/^Notices\/[A-Za-z0-9._-]+\.txt$/.test(key)
     if(!notice)checkPath(platform,key)
     await mkdir(dirname(file),{recursive:true})
     await copyFile(src,file)
     if(!notice)files[key]=await digest(file)
   }
   await writeFile(join(out,'files.json'),JSON.stringify({version:1,files})+'\n')
 }
 const {files}=JSON.parse(await readFile(join(out,'files.json'),'utf8'))
 assert(files[bin])
 if(platform==='darwin'){
   assert.equal(Object.keys(files).filter(name=>name.endsWith('.png')).length,250)
   if(process.platform==='darwin')execFileSync('codesign',['--verify','--deep','--strict',join(out,'QuintetPet.app')])
 }else assert((await readdir(join(out,'Notices'))).some(n=>/license/i.test(n)))
 for(const [key,hash] of Object.entries(files)){
   checkPath(platform,key)
   assert.equal(await digest(join(out,key)),hash,key)
 }
 console.log(platform,bin,files[bin],Object.keys(files).length+' verified')
}
