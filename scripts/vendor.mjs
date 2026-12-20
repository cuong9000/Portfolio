import {mkdir, readFile, writeFile, copyFile} from 'node:fs/promises'
const out='hosting/vendor/'
await mkdir(out,{recursive:true})
for(const [name,file] of Object.entries({
  'three.module.min.js':'build/three.module.min.js',
  'three.core.min.js':'build/three.core.min.js',
  'RoundedBoxGeometry.js':'examples/jsm/geometries/RoundedBoxGeometry.js',
  'BufferGeometryUtils.js':'examples/jsm/utils/BufferGeometryUtils.js',
  'three-license.txt':'LICENSE'
})) await copyFile('node_modules/three/'+file,out+name)
let css=''
const style=await readFile('src/style.css','utf8')
for(const [,pkg,file] of style.matchAll(/@import '(@fontsource[^']+)\/([^/']+\.css)'/g)){
  const dir='node_modules/'+pkg+'/'
  css+=(await readFile(dir+file,'utf8')).replaceAll('./files/','./')
  await copyFile(dir+'LICENSE',out+pkg.split('/').pop()+'-license.txt')
  for(const [,font] of css.matchAll(/url\(\.\/([\w.-]+)\)/g)){
    if(font.startsWith(pkg.split('/').pop()+'-'))await copyFile(dir+'files/'+font,out+font)
  }
}
await writeFile(out+'fonts.css',css)
