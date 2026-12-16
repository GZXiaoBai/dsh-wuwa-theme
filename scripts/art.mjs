import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'
import {names} from '../catalog.js'
export {names}

// Tile boundaries follow empty gutters, not fixed-width cuts through props.
export async function art(){
  for (const style of ['sticker','pixel']) {
    const pixel=style==='pixel'
    const dir='assets/'+style+'/'
    const atlas='art/'+(pixel?'pixels':'stickers')+'.png'
    const cutsX=[0,318,623,925,1254], cutsY=[0,322,631,934,1254]
    const {width}=await sharp(atlas).metadata()
    const scale=x=>Math.round(x*width/1254)
    for(const [i,name] of names.entries()){
      const x=i%4, y=i>>2, left=scale(cutsX[x]), top=scale(cutsY[y])
      const tile=await sharp(atlas).extract({left,top,width:scale(cutsX[x+1])-left,height:scale(cutsY[y+1])-top}).png().toBuffer()
      const trimmed=await sharp(tile).trim({threshold:18}).png().toBuffer()
      await portrait(trimmed,pixel,dir+name+'.webp')
    }
    const standard=await sharp('art/'+(pixel?'sitting':'standard')+'.png').trim({threshold:10}).png().toBuffer()
    await portrait(standard,pixel,dir+'hello.webp',pixel?96:234)
    if(!pixel){
      await sharp(standard).png().toFile('assets/icon.png')
      await portrait('art/typing.png',false,dir+'coder.webp',360)
    }

  }
}
async function portrait(input,pixel,path,size=208) {
  const n=pixel&&size===208?48:size
  const img=sharp(input).resize(n,n,{fit:'contain',background:'#0000',kernel:pixel&&n===96?'nearest':'lanczos3'})
  if(!pixel) return img.webp({quality:94}).toFile(path)
  // Snap opacity to a single grid cell and keep a compact indexed palette.
  const raw=await img.ensureAlpha().raw().toBuffer()
  for(let j=3;j<raw.length;j+=4)raw[j]=raw[j]>86?255:0
  const png=await sharp(raw,{raw:{width:n,height:n,channels:4}}).png({palette:true,colours:40,dither:0}).toBuffer()
  await writeFile(path,await sharp(png).webp({lossless:true}).toBuffer())
}
