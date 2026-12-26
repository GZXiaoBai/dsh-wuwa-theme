import sharp from 'sharp'
import {mkdirSync,existsSync} from 'node:fs'
import {styles,collection,cast,solo} from '../catalog.js'
const base='output/v4/'
mkdirSync(base,{recursive:true})
const clear='#0000'
const tile=(p,width,height,px)=>sharp(p).resize(width,height,{kernel:px?'nearest':'lanczos3',fit:'contain',background:clear}).png().toBuffer()
const canvas=(width,height,background,rows)=>sharp({create:{width,height,channels:4,background}}).composite(rows)
const dir=(actor,style)=>'assets/'+(actor==='phoebe'?'':actor+'/')+style+'/'
const bar=[]
for(const [i,ch] of solo.entries())for(const [j,style] of styles.entries()){
 const src=dir(ch,style)+'work'+[0,0,2,2,3][i]+'.webp'
 bar.push({input:await tile(src,128,128,j),left:6+(j*5+i)*140,top:4})
}
await canvas(1400,136,clear,bar).webp({quality:95}).toFile('docs/preview.webp')
for(const [who,cols,rows,w,h] of [['xixi',5,5,128,128],['quintet',2,4,480,192],['birds',3,4,288,192]]){
 const keys=who==='birds'?Array.from({length:12},(_,i)=>i):collection(who)
 const stack=[]
 for(const [j,s] of styles.entries()){
   const items=[]
   for(const [i,key] of keys.entries())items.push({
    input:await tile(dir(who,s)+key+'.webp',w,h,j),
    left:i%cols*(w+12)+12,top:Math.floor(i/cols)*(h+12)+12
   })
   const width=cols*(w+12)+12,height=rows*(h+12)+12
   const input=await canvas(width,height,j?'#231e36':'#fff2de',items).png().toBuffer()
   stack.push({input,left:j*width,top:0})
   if(j===1)await canvas(width*2,height,clear,stack).webp({quality:96}).toFile(base+who+'.webp')
 }
}
if(process.argv.includes('--shots')||process.argv.includes('--preview')){
 const preview=process.argv.includes('--preview')
 for(const prefix of preview?['']:['','room-']){
  const cards=[]
  for(const [i,ch] of cast.entries())for(const [j,style] of styles.entries())for(const [k,mode] of ['light','dark'].entries()){
   if(preview&&!['xixi','quintet'].includes(ch))continue
   const screen=base+(preview?'host/previews-desktop/':'screens/')+prefix+ch+'-'+style+'-'+mode+'.png'
   if(preview&&!existsSync(screen))continue
   const shot=sharp(screen)
   if(preview){
    await shot.clone().extract({left:292,top:64,width:974,height:643}).resize(530,350).webp({quality:89}).toFile(dir(ch,style)+'preview-'+mode+'.webp')
   }else{
    cards.push({input:await shot.resize(576,369).png().toBuffer(),left:12+(j*2+k)*588,top:12+i*381})
   }
  }
  if(!preview)await canvas(2364,cast.length*381+12,'#ddd7e9',cards).webp({quality:90}).toFile(base+prefix+'overview.webp')
 }
}
