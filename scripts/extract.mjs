import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const base = sharp('artifacts/portfolio-source.png')
await mkdir('public/media',{recursive:true})
const regions = {
  hero:[754,0,1166,965], floor:[0,704,790,261], logo:[66,55,95,106],
  portfolio:[55,218,262,82], hello:[785,1045,210,80],
  profile:[146,1024,574,466], glow:[80,2184,1760,78],
  arena:[240,2067,88,84], google:[736,2066,90,91], ixdf:[1231,2066,90,90],
  email:[219,1570,31,32], phone:[219,1612,31,32], behance:[219,1656,31,32],
  thinking:[81,567,26,26], system:[282,567,26,26], product:[474,567,26,26]
}
;[219,299,393,482,558,627].forEach((x,i)=>regions['tool'+i]=[x,1808,53,54])
;['dfs','mekamic','tenten','branding','customer','buggo','kewpie','zalo'].forEach((name,i)=>{
  regions[name]=[i%2===0 ? 71 : 985,2508+536*Math.floor(i/2),864,486]
})
for(const [name,[left,top,width,height]] of Object.entries(regions)){
  await base.clone().extract({left,top,width,height}).webp({quality:94,lossless:width<340}).toFile('public/media/'+name+'.webp')
}
