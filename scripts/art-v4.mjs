// Slice the authored transparent atlases. No network access or generated scripts.
import sharp from 'sharp'
import {mkdirSync,existsSync} from 'node:fs'
import {groups,shifts,styles} from '../catalog.js'
const grid=[
 ['proof',3,1,['hello','work3','tears']],
 ['poses',4,4,'peek nap typing ask mail oops pass debug love book tea gasp pout idea star work0'.split(' ')],
 ['work',3,2,['work1','work2','work4','work5','work6','work7']],
 ['teama',2,2,groups],['teamb',2,2,shifts],
 ['birds',3,4,Array.from({length:12},(_,i)=>i)]
]
const clear='#0000'
const out='output/v4'
mkdirSync(out,{recursive:true})
// Find gutters from the atlas alpha projection. Only search near each nominal cut.
function cuts(axis,parts){
 const w=axis.length
 const ends=[0]
 for(let n=1;n<parts;n++){
   const at=w*n/parts
   let cut=Math.round(at),score=Infinity
   for(let x=Math.floor(at-.075*w/parts);x<at+.075*w/parts;x++){
     const s=axis[x]+axis[x-1]+Math.abs(x-at)/1000
     if(s<score){score=s;cut=x}
   }
   ends.push(cut)
 }
 return [...ends,w]
}
async function pack(sheet,cols,rows,keys,style){
 const px=style==='pixel',group=sheet.startsWith('team'),birds=sheet==='birds'
 const who=group?'quintet':birds?'birds':'xixi'
 const folder='assets/'+who+'/'+style+'/'
 mkdirSync(folder,{recursive:true})
 const file='art/v4/'+sheet+(px?'Px':'')+'.png'
 const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const xx=new Uint32Array(w),yy=new Uint32Array(h)
 if(!birds)for(let i=0;i<w*h;i++){
   const k=i*4+3
   if(data[k]>170){xx[i%w]++;yy[Math.floor(i/w)]++}
   data[k]=Math.min(255,Math.max(0,Math.round((data[k]-(px?115:24))*(px?1.98:1.12))))
 }
 const X=cuts(xx,cols),Y=cuts(yy,rows)
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const key=keys[y*cols+x],target=folder+key+'.webp'
  const pad=birds?4:0
  const part=await sharp(data,{raw:{width:w,height:h,channels:4}}).extract({left:X[x]+pad,top:Y[y]+pad,width:X[x+1]-X[x]-2*pad,height:Y[y+1]-Y[y]-2*pad}).png().toBuffer()
  const small=birds?part:await sharp(part).trim({threshold:55}).png().toBuffer()
  const width=birds?(px?144:432):group?(px?240:960):px?64:key==='hello'?512:288
  const height=birds?width*2/3:group?width*2/5:width
  const img=sharp(small).resize(width,height,{fit:birds?'cover':'contain',background:clear})
  if(!px)await img.webp({quality:92,alphaQuality:97}).toFile(target)
  else{
   const bytes=await img.ensureAlpha().raw().toBuffer()
   for(let i=3;i<bytes.length;i+=4)bytes[i]=bytes[i]>=130?255:0
   const png=await sharp(bytes,{raw:{width,height,channels:4}}).png({palette:true,colours:birds?116:group?90:54,dither:0}).toBuffer()
   await sharp(png).webp({lossless:true}).toFile(target)
  }
 }
}
for(const row of grid)for(const style of styles)await pack(...row,style)
// Bootstrap for isolated QA only. The release uses actual rc.5 screenshots.
for(const who of ['xixi','quintet'])for(const style of styles)for(const mode of ['light','dark']){
 const folder='assets/'+who+'/'+style+'/',file=folder+'preview-'+mode+'.webp'
 if(existsSync(file))continue
 const input=await sharp(folder+(who==='xixi'?'hello':'daily')+'.webp').resize(478,270,{fit:'contain',kernel:style==='pixel'?'nearest':'lanczos3',background:clear}).png().toBuffer()
 await sharp({create:{width:530,height:350,channels:3,background:mode==='light'?'#fff3d8':'#231831'}}).composite([{input,gravity:'centre'}]).webp().toFile(file)
}
