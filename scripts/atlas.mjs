import {mkdir} from 'node:fs/promises'
import sharp from 'sharp'
import {names,groups,styles} from '../catalog.js'

// Only split inside the measured empty gutters. Where an icon reaches into
// the neighbouring cell the separator varies with its row.
export async function atlas(){
  for(const style of styles){
    const px=style==='pixel'
    async function source(name){
      const path='art/v2/'+name+(px&&name!=='yayaModels'?'Px':'')+'.png'
      const {width,height}=await sharp(path).metadata()
      return async(x1,y1,x2,y2,base=1254,h=base)=>{
        const x=v=>Math.round(v*width/base), y=v=>Math.round(v*height/h)
        const box={left:x(x1),top:y(y1),width:x(x2)-x(x1),height:y(y2)-y(y1)}
        const piece=await sharp(path).extract(box).png().toBuffer()
        return sharp(piece).trim({threshold:24}).png().toBuffer()
      }
    }
    const models=await source('models')
    for(const [index,ch] of ['nuo','ai','yaya','trio','quartet'].entries()){
      const dir='assets/'+ch+'/'+style
      await mkdir(dir,{recursive:true})
      async function save(tile,key,w,h=w){
        const dest=dir+'/'+key+'.webp'
        const img=sharp(await tile).resize(w,h,{fit:'contain',background:'#0000',kernel:px&&w===96?'nearest':'lanczos3'})
        if(!px)return img.webp({quality:91,alphaQuality:95}).toFile(dest)
        const data=await img.ensureAlpha().raw().toBuffer()
        for(let i=3;i<data.length;i+=4)data[i]=data[i]>100?255:0
        const png=await sharp(data,{raw:{width:w,height:h,channels:4}}).png({palette:true,colours:w>100?72:42,dither:0}).toBuffer()
        await sharp(png).webp({lossless:true}).toFile(dest)
      }
      if(ch==='trio'||ch==='quartet'){
        const four=ch==='quartet'
        const group=await source(four?'quartet':'group')
        const xx=four?[0,921,1860]:[0,887,1774], yy=four?[0,404,846]:[0,440,887]
        for(const [i,key] of groups.entries()){
          const x=i%2,y=i>>1
          await save(group(xx[x],yy[y],xx[x+1],yy[y+1],xx[2],yy[2]),key,px?(four?240:192):(four?960:864),px?104:(four?416:468))
        }
        continue
      }
      if(ch==='yaya')await save((await source('yayaModels'))(px?887:0,0,px?1774:887,887,1774,887),'hello',px?96:560)
      else await save(models(index*887,0,index*887+887,887,1774,887),'hello',px?96:560)
      const sheet=await source(ch)
      const rows=px?[0,315,630,942,1254]:ch==='ai'?[0,313,625,940,1254]:[0,316,628,935,1254]
      for(const [i,key] of names.entries()){
        const x=i%4,y=i>>2
        const cols=ch==='yaya'?[0,314,625,938,1254]:px?[0,312,y===3?609:620,939,1254]:ch==='ai'?[0,315,621,939,1254]:[0,312,y===3?606:621,940,1254]
        await save(sheet(cols[x],rows[y],cols[x+1],rows[y+1]),key,px?48:288)
      }
    }
  }
}
