import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import { solo, styles, collection } from '../../catalog.js'
import { createHash } from 'node:crypto'

// Only prepare the existing static poses. Nothing is fetched by this tool.
const dir = fileURLToPath(new URL('./obj/portrait/', import.meta.url))
await rm(dir, {recursive:true, force:true})
await mkdir(dir,{recursive:true})
const digests=new Set()
for (const name of solo) for (const kind of styles) for (const pose of collection(name)){
  const source=new URL('../../assets/'+(name==='phoebe'?'':name+'/')+kind+'/'+pose+'.webp',import.meta.url)
  const {data,info}=await sharp(await readFile(source)).ensureAlpha().png().toBuffer({resolveWithObject:true})
  assert.equal(info.channels,4)
  assert.equal(info.width,info.height)
  const filename=[name,kind,pose].join('-')+'.png'
  assert.match(filename,/^[a-z]+-(pixel|sticker)-[a-z0-9]+\.png$/)
  await writeFile(dir+filename,data)
  digests.add(createHash('sha256').update(data).digest('hex'))
}
assert.equal(digests.size,250,'missing or duplicated pose')
const sizes=[16,24,32,48,64,128,256]
const images=await Promise.all(sizes.map(n=>sharp(dir+'xixi-sticker-hello.png').resize(n,n).png().toBuffer()))
const header=Buffer.alloc(6+sizes.length*16)
header.writeUInt16LE(1,2)
header.writeUInt16LE(sizes.length,4)
let offset=header.length
for(let i=0;i<sizes.length;i++){
  const p=6+i*16
  header[p]=header[p+1]=sizes[i]%256
  header.writeUInt16LE(1,p+4);header.writeUInt16LE(32,p+6)
  header.writeUInt32LE(images[i].length,p+8);header.writeUInt32LE(offset,p+12)
  offset+=images[i].length
}
await writeFile(dir+'QuintetPet.ico',Buffer.concat([header,...images]))
console.log('250 unique transparent PNGs and seven icon sizes verified.')
