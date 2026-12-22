const world = document.querySelector('#world')
const islands = world.querySelector('.destinations')
const games = world.querySelector('.games')
const title = world.querySelector('h2')
const canvas = world.querySelector('canvas')
const choices = [...islands.children]
import { translate } from './language.js'

function updateTitle() {
  title.textContent = translate(games.hidden ? 'Welcome to my world' : 'Discover Web Projects')
}
document.addEventListener('portfolio-language', updateTitle)
let stage
let loading

function showGames(enabled, focus = true) {
  games.hidden = !enabled
  islands.hidden = enabled
  canvas.hidden = enabled
  updateTitle()
  if (focus) (enabled ? games.querySelector('a') : choices[1]).focus({preventScroll:true})
  stage?.update()
}

function openWorld(projects = false) {
  showGames(projects, false)
  world.showModal()
  if (projects) games.querySelector('a').focus()
  document.dispatchEvent(new Event('worldchange'))
  if (!loading) {
    loading = import('./islands.js').then(async ({createIslands}) => {
      stage = await createIslands(world,canvas,choices)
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
world.querySelector('.world-exit').onclick = () => world.close()
world.querySelector('.world-back').onclick = () => showGames(false)
world.oncancel = e => {
  if (!games.hidden) {
    e.preventDefault()
    showGames(false)
  }
}
world.onclose = () => {
  stage?.update()
  document.dispatchEvent(new Event('worldchange'))
}
document.querySelectorAll('.open-world').forEach(el => {
  el.onclick = () => openWorld(!!el.closest('footer'))
})
if (!location.hash) openWorld()
