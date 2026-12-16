import sharp from 'sharp'
import {solo,shifts,workKeys,styles} from '../catalog.js'
const overview=[]
for(const [s,style] of styles.entries()){
 for(const [k,code] of ['A','B','Q'].entries()){
  const sheet='art/v3/work'+code+(s?'Px':'')+'.png'
  const {width,height}=await sharp(sheet).metadata()
  const group=k===2
  const X=group?[0,923,width]:[0,311,624,937,width]
  const Y=group?[0,399,height]:[0,317,628,940,height]
  for(let y=0;y<Y.length-1;y++)for(let x=0;x<X.length-1;x++){
   const index=y*(group?2:4)+x
   const actor=group?'quartet':solo[k*2+(y>>1)],key=group?shifts[index]:workKeys[index%8]
   const file='assets/'+(actor==='phoebe'?'':actor+'/')+style+'/'+key+'.webp'
   const piece=await sharp(sheet).extract({left:X[x],top:Y[y],width:X[x+1]-X[x],height:Y[y+1]-Y[y]}).png().toBuffer()
   const cropped=await sharp(piece).trim({threshold:55}).png().toBuffer()
   const w=group?(s?240:920):(s?64:288),h=group?(s?104:400):w
   const img=sharp(cropped).resize(w,h,{fit:'contain',background:'#0000'})
   if(!s)await img.webp({quality:91}).toFile(file)
   else{
    const data=await img.ensureAlpha().raw().toBuffer()
    for(let n=3;n<data.length;n+=4)data[n]=data[n]>=128?255:0
    const png=await sharp(data,{raw:{width:w,height:h,channels:4}}).png({palette:true,colours:group?72:42,dither:0}).toBuffer()
    await sharp(png).webp({lossless:true}).toFile(file)
   }
   const size=group?300:144
   const input=await sharp(file).resize(size,144,{fit:'contain',background:'#0000',kernel:s?'nearest':'lanczos3'}).png().toBuffer()
   overview.push({input,left:10+(index%(group?4:8))*(group?312:156),top:6+(group?8+s:4*k+(y>>1)*2+s)*154})
  }
 }
}
await sharp({create:{width:1260,height:1540,channels:3,background:'#f7f3eb'}}).composite(overview).png().toFile('output/v3/workday.png')
