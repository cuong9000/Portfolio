import './case.css'

const screens = [
  'Splash Screen', 'Notifications', 'Create a Lineup', 'Reset Password',
  'Empty State', 'News', 'Player List', 'Filtered Player List'
]

function artwork(name, title, description, width, height) {
  const url = '/dfs/' + name + '.webp'
  return `<button type="button" data-image="${url}" data-title="${title}" aria-label="Enlarge ${title}">
    <img src="${url}" alt="${description}" width="${width}" height="${height}" loading="lazy" decoding="async">
  </button>`
}

export function mountCase(container) {
  container.innerHTML = `
    ${artwork('rebanse', 'DFS application', 'Rebanse Sports Media basketball app, UI/UX design', 1776, 995)}
    <section class="dfs-summary">
      <h3>1. Project Overview</h3>
      <p>Rebanse DFS is a fantasy basketball app for fans who follow international tournaments. Fans can build lineups, vote for their favorite teams and players, and check live rankings.</p>
      <p>I designed the mobile interface to help fans find upcoming games, compare players and enter contests.</p>
      <img class="dfs-tools" src="/dfs/tools.webp" alt="Figma, Photoshop, Illustrator and ChatGPT" width="355" height="65" loading="lazy">
      <div class="dfs-facts">
        <dl>
          <dt>Project type</dt><dd>Fantasy sports mobile app</dd>
          <dt>My role</dt><dd>UI/UX Designer</dd>
          <dt>Scope</dt><dd>Research, user flows, wireframes, UI design and prototyping</dd>
          <dt>Timeline</dt><dd>3–4 weeks</dd>
          <dt>Goal</dt><dd>Make it easier to build teams, follow games<br> and enter contests.</dd>
        </dl>
      </div>
    </section>
    <section class="dfs-challenges">
      <div class="dfs-notes">
        <h3>2. Challenges and Solutions</h3>
        <div class="dfs-card">
          <h4>Challenges <span>Mekamic.com</span></h4>
          <ul>
            <li>Mekamic needed a website that showcased its precision engineering and manufacturing services.</li>
            <li>Some buttons were hard to recognize or gave no feedback when clicked.</li>
            <li>Several pages still mixed English and Vietnamese after visitors switched languages.</li>
            <li>Visitors could easily miss the links to contact the company, request a quote or download the catalog.</li>
          </ul>
        </div>
        <div class="dfs-card">
          <h4>Solutions</h4>
          <ul>
            <li>Design the layout for small screens first.</li>
            <li>Make text easier to read and leave enough space around buttons and links for touch input.</li>
            <li>Group products and services into clear navigation categories.</li>
            <li>Add breadcrumbs, search and filters to help visitors find products.</li>
          </ul>
        </div>
      </div>
      ${artwork('lineup', 'Build New Lineup', 'Rebanse tournament selection on a phone', 718, 1140)}
    </section>
    <section class="dfs-process">
      <h3>3. Design Process</h3>
      ${artwork('process', 'Design process', 'Understand, Define, Ideate, Design, Build. The completed lineup floats above a glowing orange plinth.', 1776, 1150)}
    </section>
    <section class="dfs-wireframes">
      <h3>4. Wireframes</h3>
      <p>I used wireframes to test how players would navigate the app before designing the final screens.</p>
      <div class="dfs-grid">
        ${screens.map((title, i) => `<figure>
          ${artwork('wire-' + (i + 1), title, title + ' wireframe', 350, 704)}
          <figcaption>${title}</figcaption>
        </figure>`).join('')}
      </div>
    </section>
    <section class="dfs-palette">
      <h3>5. Color Palette &amp; Typography</h3>
      ${artwork('style-guide', 'Color Palette &amp; Typography', 'Orange #EF7222, navy #042E5B and white. Russo One headings and Montserrat text.', 1620, 625)}
    </section>
    <section class="dfs-final">
      <h3>6. Final Designs</h3>
      ${artwork('final', 'Final Designs', 'DFS mobile designs including live games, polls, articles, login, team building and lineup previews.', 1776, 3119)}
    </section>`
}
