import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import sharp from 'sharp'

// Render the WebGL alternatives at a fixed pose for clients without WebGL.
const server=await createServer({server:{host:'127.0.0.1',port:4198,hmr:false}})
await server.listen()
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage({viewport:{width:2000,height:1300},reducedMotion:'reduce'})
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForSelector('#world.rendered')
  await page.addStyleTag({content:`
    html,body,#world,#world::backdrop { background:transparent!important; backdrop-filter:none }
    body > :not(#world),#world > :not(canvas) { visibility:hidden!important }
  `})
  if(!process.argv.includes('--games')) for(const name of ['hub','arcade']){
    const clip=await page.locator('.'+name).boundingBox()
    clip.y-=clip.height*.08
    clip.height*=1.16
    const frame=await page.screenshot({clip,omitBackground:true})
    await sharp(frame).webp({quality:90}).toFile('public/world/'+name+'.webp')
  }
  await page.addStyleTag({content:'.game-slide:not([data-slot=center]) {left:200vw}'})
  await page.locator('.arcade').evaluate(el=>el.click())
  await page.waitForSelector('#world.games-rendered')
  for(const [index,button] of (await page.locator('.game-pages button').all()).entries()){
    await button.evaluate(el=>el.click())
    const slide=page.locator('.game-slide').nth(index)
    const name=await slide.getAttribute('data-game')
    const clip=await slide.boundingBox()
    const padding=clip.width*.13
    clip.x-=padding
    clip.y-=padding
    clip.width+=2*padding
    clip.height+=2*padding
    const frame=await page.screenshot({clip,omitBackground:true})
    await sharp(frame).webp({quality:91}).toFile('public/world/'+name+'.webp')
  }
} finally {
  await browser.close()
  await server.close()
}
