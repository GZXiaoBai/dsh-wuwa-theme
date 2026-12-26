import {createHash} from 'node:crypto'
import {chmod,copyFile,lstat,mkdir,mkdtemp,readFile,realpath,rm} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'

export const targets={
  darwin:'QuintetPet.app/Contents/MacOS/QuintetPet',
  win32:'QuintetPet.exe'
}
export function supported(platform,arch){
  return platform==='darwin'?['arm64','x64'].includes(arch):platform==='win32'&&arch==='x64'
}
export async function digest(file){
  const hash=createHash('sha256')
  for await(const bytes of createReadStream(file))hash.update(bytes)
  return hash.digest('hex')
}
export function checkPath(platform,name){
  const parts=name.split('/')
  if(!name||parts.some(s=>!s||!/^[-a-zA-Z0-9._]+$/.test(s)||s.endsWith('.')))throw Error('Invalid native resource')
  if(platform==='win32'?name!==targets.win32:!name.startsWith('QuintetPet.app/Contents/'))throw Error('Unexpected native resource')
}
const runtimePath=fileURLToPath(new URL('../native-runtime/',import.meta.url))
// Always work on a private launch copy. pnpm can strip x bits and Windows
// cannot upgrade or remove an in-use executable. Never chmod the package.
export async function materialize(platform=process.platform,arch=process.arch,root=runtimePath){
  if(!supported(platform,arch))throw Error('Unsupported platform')
  const source=await realpath(join(root,platform))
  const list=JSON.parse(await readFile(join(source,'files.json'),'utf8'))
  if(list.version!==1||!Object.hasOwn(list.files,targets[platform]))throw Error('No native bundle')
  const dir=await mkdtemp(join(tmpdir(),'QuintetPet-'))
  const remove=()=>rm(dir,{recursive:true,force:true,maxRetries:6,retryDelay:160}).catch(()=>{})
  try{
    for(const [name,expected] of Object.entries(list.files)){
      checkPath(platform,name)
      const src=resolve(source,name),dest=join(dir,...name.split('/'))
      if(!(await lstat(src)).isFile()||!(await realpath(src)).startsWith(source+sep))throw Error('Invalid source')
      await mkdir(dirname(dest),{recursive:true})
      await copyFile(src,dest)
      if(await digest(dest)!==expected)throw Error('Invalid checksum')
    }
    const binary=join(dir,...targets[platform].split('/'))
    if(platform==='darwin')await chmod(binary,0o700)
    return {binary,dir,remove}
  }catch(error){await remove();throw error}
}
// Pass just OS and locale paths. In particular do not forward provider keys,
// project settings, debug flags or runtime startup hooks to the companion.
export function childEnv(env=process.env){
  const allow=['HOME','CFFIXED_USER_HOME','TMPDIR','LANG','LC_ALL','USER','LOGNAME','TMP','TEMP','APPDATA','LOCALAPPDATA','SYSTEMROOT','WINDIR','USERPROFILE','PROGRAMDATA','PROGRAMFILES','HOMEDRIVE','HOMEPATH','USERNAME','COMSPEC','SYSTEMDRIVE','__CF_USER_TEXT_ENCODING']
  return Object.fromEntries(Object.entries(env).filter(([key])=>allow.includes(key.toUpperCase())))
}
