import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const editions = {
  portfolio: '../public/Nguyen-Manh-Cuong-CV.pdf',
  classic: '../artifacts/Nguyen-Manh-Cuong-CV-Classic.pdf'
}
const artifacts = new URL('../artifacts/', import.meta.url)
await mkdir(artifacts, { recursive: true })
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome' })

async function render(page, edition) {
  await page.evaluate(async name => {
    document.body.className = name
    await document.fonts.ready
    await Promise.all([...document.images].map(image => image.decode()))
  }, edition)

  const layout = await page.evaluate(() => ({
    font: document.fonts.check('600 32pt Poppins'),
    width: document.body.scrollWidth,
    height: Math.ceil(document.body.getBoundingClientRect().height),
    links: [...document.querySelectorAll('address a')].map(a => a.href),
    images: [...document.images].filter(image => image.offsetWidth > 0).length
  }))
  console.log(edition, layout.width, layout.height, 'px')
  await page.screenshot({ path: 'artifacts/cv-' + edition + '-layout.png', fullPage: true })
  assert(layout.font, 'Could not load the CV typeface')
  assert.equal(layout.images, edition === 'classic' ? 1 : 4, 'Missing CV artwork')
  assert.equal(layout.links.length, 3)
  assert(layout.width <= 794 && layout.height <= 1123, edition + ' content exceeds the A4 margins')

  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true })
  const data = pdf.toString('latin1')
  assert.equal(data.match(/\/Type\s*\/Page\b/g)?.length, 1, 'CV must fit on one A4 page')
  assert(data.includes('/Subtype /Image'), 'PDF does not contain an embedded portrait')
  for (const link of layout.links) assert(data.includes(link), 'Missing PDF link: ' + link)
  return pdf
}

try {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } })
  await page.emulateMedia({ media: 'print' })
  await page.goto(new URL('./cv.html', import.meta.url).href)
  // Supply full-resolution JPEG streams for PDF embedding. Keep the originals intact.
  for (const img of await page.locator('img').all()) {
    const src = await img.evaluate(el => el.src)
    const jpeg = await sharp(fileURLToPath(src)).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer()
    await img.evaluate((el, data) => { el.src = data }, 'data:image/jpeg;base64,' + jpeg.toString('base64'))
  }
  const outputs = []
  for (const [edition, path] of Object.entries(editions)) {
    outputs.push({ path: new URL(path, import.meta.url), pdf: await render(page, edition) })
  }
  for (const { path, pdf } of outputs) {
    await writeFile(path, pdf)
    console.log('Saved', path.pathname, pdf.length, 'bytes')
  }
} finally {
  await browser.close()
}
