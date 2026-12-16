import sharp from 'sharp'
import {cast,styles,faces,groups,isTeam} from '../catalog.js'
const thumb=[],gallery=[],full=[],bar=[]
const blank=(width,height,background='#eee9f7')=>sharp({create:{width,height,channels:4,background}})
for(const [i,ch] of cast.entries()){
  for(const [j,kind] of styles.entries()){
    const dir=(ch==='phoebe'?'assets/':'assets/'+ch+'/')+kind+'/'
    for(const [k,mode] of ['light','dark'].entries()){
      const s=sharp('output/v2/'+ch+'-'+kind+'-'+mode+'.png')
      await s.clone().extract({left:364,top:95,width:820,height:542}).resize(530,350).webp({quality:89}).toFile(dir+'preview-'+mode+'.webp')
      full.push({input:await s.clone().resize(570).png().toBuffer(),left:8+(2*j+k)*578,top:8+i*374})
      if(j===k)thumb.push({input:await s.clone().extract({left:326,top:80,width:897,height:626}).resize(534,373).png().toBuffer(),left:8+(i%3)*542,top:8+(Math.floor(i/3)*2+j)*381})
    }
    const list=isTeam(ch)?groups:faces
    for(const [idx,key] of list.entries()){
      const w=isTeam(ch)?360:90
      const input=await sharp(dir+key+'.webp').resize(w,isTeam(ch)?180:90,{kernel:j?'nearest':'lanczos3',fit:'contain',background:'#0000'}).png().toBuffer()
      gallery.push({input,top:10+(i<4?i*206+j*100:824+(i-4)*380+j*185),left:isTeam(ch)?50+idx*400:10+idx*96})
    }
    if(i<4){
      const badge=['typing','debug','idea','book'][i]
      bar.push({input:await sharp(dir+badge+'.webp').resize(96,96,{kernel:j?'nearest':'lanczos3'}).png().toBuffer(),top:6,left:(j*4+i)*120+12})
    }
  }
}
await blank(1634,1532).composite(thumb).png().toFile('output/v2/highlights.png')
await blank(2320,2252).composite(full).png().toFile('output/v2/overview.png')
await blank(1646,1590,'#f7f3e9').composite(gallery).png().toFile('output/v2/album.png')
await blank(960,108,'#0000').composite(bar).webp({quality:95}).toFile('docs/preview.webp')
