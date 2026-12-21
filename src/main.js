import { mountCase } from './case.js'
import './world.js'
import { localizePreview } from './preview-copy.js'

const $ = selector => document.querySelector(selector)
const tools = ['Figma','Adobe XD','Photoshop','Illustrator','HTML5','CSS3']
$('.tools').innerHTML = tools.map((name,i)=>
  '<li><img loading="lazy" src="/media/tool'+i+'.webp" alt="">'+name+'</li>').join('')

const jobs = [
  ['2023 – Present', 'User-centered design', 'Senior UI/UX Designer'],
  ['2018 – 2022', 'Web and mobile apps for Japanese clients', 'UI/UX Designer, Front-end Designer'],
  ['2014 – 2017', 'Web, mobile and social media design', 'UI/UX Designer, Front-end Designer'],
  ['2012 – 2014', 'Social media and web design', 'Graphic Designer'],
]
$('.timeline').innerHTML = jobs.map(([years,name,role]) =>
  '<li><span>'+years+'</span>'+name+'<small>'+role+'</small></li>').join('')

const projects = [
  ['dfs','DFS Lineup Builder · Mobile App'],
  ['mekamic','Mekamic.com · Website'],
  ['tenten','Tenten.vn 14th Anniversary · Landing Page'],
  ['branding','GMO-Z.com RUNSYSTEM · Branding Guidelines'],
  ['customer','Customer 360 · Dashboard'],
  ['buggo','BugGO · Mobile Game'],
  ['kewpie','Kewpie · Responsive Website'],
  ['zalo','E-commerce · Zalo Mini App'],
]

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
for (const [id,title] of projects) {
  const el = document.createElement(id==='dfs'?'a':'button')
  el.className='project'
  el.dataset.project=id
  const src='/media/'+id+'.webp'
  if(id==='dfs') el.href='#featured'
  else {
    el.dataset.image=src
    el.dataset.title=title
  }
  el.innerHTML='<img loading="lazy" src="'+src+'" alt="'+title+'" width="864" height="486"><span aria-hidden="true">'+(id==='dfs'?'↓':'↗')+'</span>'
  localizePreview(el,id)
  el.onpointermove = e=>{
    if (reduced.matches || e.pointerType==='touch') return
    const b = el.getBoundingClientRect()
    el.style.transform = 'perspective(980px) rotateY('+((e.clientX-b.x)/b.width-.5)*10+'deg) rotateX('+(0.5-(e.clientY-b.y)/b.height)*10+'deg)'
  }
  el.onpointerleave=()=>{el.style.transform=''}
  $('.gallery').append(el)
}
mountCase($('#dfs'))

const dialog = $('dialog')
const downloadCV = $('.download-cv')
// Only descendants of a modal dialog are interactive while it is open.
dialog.addEventListener('close', () => {
  if (!dialog.open) document.body.prepend(downloadCV)
})
let slides = [], current, phone, revision=0
async function showDevice(image) {
  const id=++revision
  $('.device').hidden=true
  $('.large').hidden=false
  if (!image.includes('/wire-')) return
  const canvas=$('.device canvas')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl) return
  const [{createPhone}]=await Promise.all([import('./phone.js'),$('.large').decode()])
  if(revision!==id || !dialog.open) return
  phone ??= createPhone(canvas,gl)
  $('.device').hidden=false
  $('.large').hidden=true
  phone($('.large'))
}
function slide(index) {
  current = (index+slides.length)%slides.length
  const {image,title,project} = slides[current].dataset
  localizePreview($('.viewer-art'),project)
  $('.large').src=image
  $('.large').alt=title
  showDevice(image).catch(()=>{ $('.large').hidden=false; $('.device').hidden=true })
  $('#viewer-caption').textContent=title
  $('.controls span').textContent=(current+1)+' / '+slides.length
  $('.controls').hidden=slides.length<2
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-image]')
  if(!target) return
  slides = [...target.closest('article,section').querySelectorAll('[data-image]')]
  slide(slides.indexOf(target))
  dialog.showModal()
  dialog.append(downloadCV)
})
$('.close').onclick=()=>dialog.close()
$('.prev').onclick=()=>slide(current-1)
$('.next').onclick=()=>slide(current+1)
dialog.onclick=e=>{ if(e.target===dialog) dialog.close() }
dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft') slide(current-1)
  if(e.key==='ArrowRight') slide(current+1)
}
const canvas = $('.art canvas')
const desktopMotion = matchMedia('(min-width:1024px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
let reveals
function syncReveals() {
  reveals?.disconnect()
  document.querySelectorAll('.scroll-in').forEach(el => el.classList.remove('scroll-in'))
  if (!desktopMotion.matches || !('IntersectionObserver' in window)) return
  reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      reveals.unobserve(entry.target)
      if (entry.target.matches(':focus-within')) continue
      entry.target.classList.add('scroll-in')
    }
  }, { rootMargin:'0px 0px -32px 0px' })
  const targets = document.querySelectorAll(
    '.profile > *, .bio > :is(h2,p), .timeline li, .education h2, .courses li, #work h2, .project, #featured, #dfs figure, footer > *'
  )
  for (const el of targets) {
    if (el.getBoundingClientRect().top >= innerHeight - 32) reveals.observe(el)
  }
}
desktopMotion.addEventListener('change',syncReveals)
document.addEventListener('focusin', event => event.target.closest('.scroll-in')?.classList.remove('scroll-in'))
syncReveals()

function startHero() {
  if (reduced.matches) return
  reduced.removeEventListener('change',startHero)
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (context) {
    import('./scene.js').then(({start})=>start(canvas,context,reduced))
      .catch(error=>{console.error(error); canvas.hidden=true})
  }
}
reduced.addEventListener('change',startHero)
startHero()
