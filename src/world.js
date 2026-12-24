import { translate } from './language.js'
const world = document.querySelector('#world')
const islands = world.querySelector('.destinations')
const games = world.querySelector('.games')
const title = world.querySelector('h2')
const canvas = world.querySelector('canvas')
const choices = [...islands.children]
const exit = world.querySelector('.world-exit')
const countdown = exit.querySelector('.world-countdown')
const welcomeSeconds = 9
let countdownTimer
const slides = [...games.querySelectorAll('.game-slide')]
const pages = [...games.querySelectorAll('.game-pages button')]
const initialSlide = slides.findIndex(slide => slide.dataset.slot === 'center')
let current = initialSlide

function updateTitle() {
  title.textContent = translate(games.hidden ? 'Welcome to my world' : 'Discover Web Projects')
  for (const slide of slides) {
    const play = slide.querySelector('a')
    if (play) play.setAttribute('aria-label',translate('Play game')+' '+slide.querySelector('strong').textContent)
  }
}
document.addEventListener('portfolio-language', updateTitle)
let stage
let loading

function stopCountdown() {
  clearTimeout(countdownTimer)
  countdown.hidden = true
}

function startCountdown() {
  const deadline = performance.now() + welcomeSeconds * 1000
  countdown.hidden = false
  function tick() {
    const remaining = deadline - performance.now()
    if (remaining <= 0) {
      world.close()
      return
    }
    const seconds = Math.ceil(remaining / 1000)
    countdown.textContent = seconds + 's'
    countdown.style.setProperty('--remaining', (seconds / welcomeSeconds * 100) + '%')
    countdownTimer = setTimeout(tick, Math.ceil(remaining - (seconds - 1) * 1000))
  }
  tick()
}

function selectGame(index, animate = true) {
  const next = (index + slides.length) % slides.length
  if (animate && current === next) return
  current = next
  slides.forEach((slide,i) => {
    const offset = (i - current + slides.length) % slides.length
    slide.dataset.slot = ['center','right','left'][offset]
    slide.querySelector('.game-select').hidden = i === current
    const play = slide.querySelector('a')
    if (play) play.hidden = i !== current
    pages[i].setAttribute('aria-pressed', String(i === current))
  })
  if (animate) stage?.selectGame()
}

pages.forEach((dot,i) => {
  dot.onclick = () => selectGame(i)
  slides[i].querySelector('button').onclick = () => {
    selectGame(i)
    pages[i].focus({preventScroll:true})
  }
})
for (const arrow of games.querySelectorAll('[data-step]')) {
  arrow.onclick = () => selectGame(current + Number(arrow.dataset.step))
}
world.addEventListener('keydown',e => {
  if (games.hidden || !['ArrowLeft','ArrowRight'].includes(e.key)) return
  e.preventDefault()
  selectGame(current + (e.key === 'ArrowRight' ? 1 : -1))
  pages[current].focus({preventScroll:true})
})

// Keep ordinary taps and external links native. A horizontal swipe consumes
// the click that would otherwise launch a game on pointer release.
let gesture, swiped = false
games.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return
  swiped = false
  gesture = {id:e.pointerId,x:e.clientX,y:e.clientY}
}
games.onpointercancel = () => { gesture = null }
games.onpointerup = e => {
  if (gesture?.id !== e.pointerId) return
  const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y
  gesture = null
  if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)*1.3) return
  swiped = true
  selectGame(current + (dx < 0 ? 1 : -1))
}
games.addEventListener('click', e => {
  if (!swiped || e.detail === 0) return
  e.preventDefault()
  e.stopPropagation()
},true)

function showGames(enabled, focus = true) {
  stopCountdown()
  if (enabled) selectGame(initialSlide,false)
  else startCountdown()
  games.hidden = !enabled
  islands.hidden = enabled
  updateTitle()
  if (focus) (enabled ? title : choices[1]).focus({preventScroll:true})
  stage?.update()
}

function openWorld(projects = false) {
  showGames(projects, false)
  world.showModal()
  if (projects) title.focus({preventScroll:true})
  document.dispatchEvent(new Event('worldchange'))
  if (!loading) {
    loading = import('./islands.js').then(async ({createIslands}) => {
      stage = await createIslands(world,canvas,choices,games)
      stage?.update()
    }).catch(e => console.warn('Static destination menu',e))
  }
  stage?.update()
}

choices[0].onclick = () => {
  world.close()
  window.scrollTo({top:0,behavior:'instant'})
}
choices[1].onclick = () => showGames(true)
exit.onclick = () => world.close()
world.querySelector('.world-back').onclick = () => showGames(false)
world.oncancel = e => {
  if (!games.hidden) {
    e.preventDefault()
    showGames(false)
  }
}
world.onclose = () => {
  if (world.open) return
  stopCountdown()
  stage?.update()
  document.dispatchEvent(new Event('worldchange'))
}
document.querySelectorAll('.open-world').forEach(el => {
  el.onclick = () => openWorld(!!el.closest('footer'))
})
if (!location.hash) openWorld()
