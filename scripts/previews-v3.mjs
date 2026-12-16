import sharp from 'sharp'
import {cast,styles} from '../catalog.js'
const base='output/v3/'
const grid=(width,height,images)=>sharp({create:{width,height,channels:3,background:'#d9d4e5'}}).composite(images)
for(const prefix of ['','room-']){
 const cards=[]
 for(const [i,ch] of cast.entries())for(const [j,style] of styles.entries())for(const [k,mode] of ['light','dark'].entries()){
  const shot=sharp(base+'screens/'+prefix+ch+'-'+style+'-'+mode+'.png')
  if(!prefix){
   const dir='assets/'+(ch==='phoebe'?'':ch+'/')+style+'/'
   await shot.clone().extract({left:364,top:95,width:820,height:542}).resize(530,350).webp({quality:89}).toFile(dir+'preview-'+mode+'.webp')
  }
  cards.push({input:await shot.resize(576,369).png().toBuffer(),left:12+(j*2+k)*588,top:12+i*381})
 }
 await grid(2364,2298,cards).png().toFile(base+prefix+'overview.png')
}
const bar=[]
for(const [i,ch] of cast.slice(0,4).entries())for(const [j,style] of styles.entries()){
 const src='assets/'+(ch==='phoebe'?'':ch+'/')+style+'/work'+[0,0,2,2][i]+'.webp'
 bar.push({input:await sharp(src).resize(128,128,{kernel:j?'nearest':'lanczos3'}).png().toBuffer(),left:6+(j*4+i)*140,top:4})
}
await sharp({create:{width:1120,height:136,channels:4,background:'#0000'}}).composite(bar).webp({quality:95}).toFile('docs/preview.webp')
