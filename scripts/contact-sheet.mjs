import sharp from 'sharp'; import { readdir, mkdir } from 'node:fs/promises';
const dir=process.argv[2]||'src/assets/photos/candidates', out='.scratch/'+(process.argv[3]||''); await mkdir(out,{recursive:true});
const files=(await readdir(dir)).filter(f=>f.endsWith('.jpg')).sort();
const per=20, cols=5, W=300, H=380;
for (let s=0;s*per<files.length;s++){
  const chunk=files.slice(s*per,s*per+per);
  const comps=await Promise.all(chunk.map(async(f,i)=>{
    const img=await sharp(`${dir}/${f}`).resize(W,H,{fit:'contain',background:'#222'}).toBuffer();
    const label=Buffer.from(`<svg width="${W}" height="22"><rect width="100%" height="100%" fill="#000a"/><text x="4" y="16" font-size="14" fill="#fff" font-family="Arial">${f.replace('.jpg','')}</text></svg>`);
    const c=await sharp(img).composite([{input:label,top:0,left:0}]).toBuffer();
    return {input:c,left:(i%cols)*W,top:Math.floor(i/cols)*H};
  }));
  await sharp({create:{width:cols*W,height:Math.ceil(chunk.length/cols)*H,channels:3,background:'#111'}}).composite(comps).jpeg({quality:70}).toFile(`${out}/sheet-${s}.jpg`);
}
console.log(files.length,'files');
