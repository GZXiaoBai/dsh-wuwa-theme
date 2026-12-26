import { readFileSync, copyFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const destination=process.argv[2]
const deps=JSON.parse(readFileSync('bin/Release/net10.0-windows/win-x64/QuintetPet.deps.json'))
const assets=JSON.parse(readFileSync('obj/project.assets.json'))
const roots=Object.keys(assets.packageFolders)
const licenses=join(destination,'Notices')
mkdirSync(licenses,{recursive:true})
for(const [name,file,out] of [
  ['Microsoft.NETCore.App.Runtime.win-x64','LICENSE.TXT','NET-LICENSE.txt'],
  ['Microsoft.NETCore.App.Runtime.win-x64','THIRD-PARTY-NOTICES.TXT','NET-NOTICES.txt'],
  ['Microsoft.WindowsDesktop.App.Runtime.win-x64','LICENSE','WINFORMS-LICENSE.txt'],
]){
  const version=Object.keys(deps.libraries).find(v=>v.startsWith('runtimepack.'+name+'/'))?.split('/')[1]
  assert(version,name)
  let copied=false
  for(const root of roots)try{
    copyFileSync(join(root,name.toLowerCase(),version,file),join(licenses,out))
    copied=true
    break
  }catch{}
  assert(copied,'Missing .NET runtime notices for '+name)
}
copyFileSync('xixi.json',join(destination,'xixi.json'))
writeFileSync(join(destination,'README.txt'),'\ufeff'+readFileSync('README.md','utf8').replace(/\r?\n/g,'\r\n'))
const sums=['QuintetPet.exe','xixi.json','README.txt','Notices/NET-LICENSE.txt','Notices/NET-NOTICES.txt','Notices/WINFORMS-LICENSE.txt'].map(name=>{
  const bytes=readFileSync(join(destination,name))
  return createHash('sha256').update(bytes).digest('hex')+'  '+name
})
writeFileSync(join(destination,'SHA256SUMS.txt'),sums.join('\r\n')+'\r\n')
