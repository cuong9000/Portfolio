// The source artwork is flattened. Render the translated labels in the same
// 864 × 486 coordinate space for both the card and its enlarged preview.
const previews = {
  customer: `
    <g transform="matrix(1 .047 0 1 310 72)" fill="#26354a" font-size="4.7">
      <rect width="204" height="71" fill="#f4f6fb"/>
      <rect width="204" height="11" fill="#e6edf6"/>
      <text x="3" y="7" font-weight="bold">Customer details</text>
      <text x="64" y="7" word-spacing="9">Contacts Orders Support</text>
      <circle cx="6" cy="23" r="5" fill="#3287db"/>
      <text x="15" y="24" font-weight="bold">Individual customer</text>
      <text x="5" y="40">Contact information</text>
      <text x="5" y="53">Phone</text><text x="64" y="53">Email</text>
      <text x="106" y="40">Account details</text>
      <text x="106" y="53">Customer ID</text><text x="160" y="53">Status</text>
    </g>
    <g fill="#26354a" font-size="4.7">
      <rect x="520" y="85" width="100" height="69" rx="3" fill="#f5f6fb"/>
      <text x="527" y="105" font-weight="bold">Customer journey</text>
      ${['First contact','Consultation','Follow-up','Purchase'].map((value,i)=>`
        <text x="527" y="${117+i*10}">${value}</text>
        <rect x="597" y="${112+i*10}" width="16" height="5" rx="2" fill="${['#ff7377','#f9be5e','#58acf9','#36cfb8'][i]}"/>`).join('')}
      <rect x="308" y="150" width="207" height="12" fill="#e7edf7"/>
      <text x="312" y="158" font-weight="bold">Customer value</text>
      <rect x="308" y="162" width="207" height="14" fill="#f7f9fd"/>
      <text x="312" y="169">Revenue</text><text x="410" y="169">Orders</text>
      ${[360,460].map(x=>`<rect x="${x}" y="177" width="53" height="37" fill="#f7f9fd"/>
        <text x="${x+4}" y="187">Completed</text>
        <text x="${x+4}" y="197">Pending</text>
        <text x="${x+4}" y="207">Canceled</text>`).join('')}
      <rect x="520" y="158" width="99" height="133" fill="#f3f6fb"/>
      <text x="526" y="169" font-weight="bold">Activity history</text>
      <path d="M528 178V224" stroke="#509ce0" stroke-width=".6"/>
      ${['Contract signed','Quote sent','Demo scheduled','First contact'].map((value,i)=>`
        <circle cx="528" cy="${178+i*15}" r="1.8" fill="#3790ea"/>
        <text x="534" y="${180+i*15}">${value}</text>`).join('')}
      <text x="525" y="242" font-weight="bold">Shortcuts</text>
      <text x="525" y="257">Call customer</text><text x="525" y="270">Send email</text>
      <text x="525" y="283">New appointment</text>
      <rect x="306" y="222" width="209" height="11" fill="#e5ecf6"/>
      <text x="310" y="230" font-weight="bold">Products</text><text x="344" y="230">Campaigns</text>
      <text x="422" y="230" font-weight="bold">Service requests</text>
      <rect x="306" y="246" width="104" height="13" fill="#f7f9fc"/>
      <text x="310" y="253" font-size="4.2" word-spacing="5">Hosting Domains Email Security</text>
      <rect x="306" y="275" width="104" height="18" fill="#f7f9fc"/>
      <text x="310" y="284" font-size="4.2" word-spacing="5">Cloud Servers Software Services</text>
      <rect x="417" y="234" width="99" height="56" fill="#f4f7fb"/>
      <text x="424" y="245">Request</text><text x="487" y="245">Status</text>
      <text x="424" y="258">Account setup</text><text x="487" y="258">Done</text>
      <text x="424" y="270">Service renewal</text><text x="487" y="270">Pending</text>
      <text x="424" y="282">Technical support</text><text x="487" y="282">Open</text>
    </g>
    <rect x="309" y="63" width="78" height="9" fill="#f3f6fb"/>
    <text x="312" y="69" font-size="4.6">Customers / Overview</text>
    <rect x="673" y="212" width="81" height="73" rx="4" fill="#03162f"/>
    <g fill="#e9f6ff" font-size="5.5">
      <text x="676" y="223">Contract signed</text>
      <text x="676" y="241">CRM quote sent</text>
      <text x="676" y="259">Support request</text>
      <text x="676" y="277">Initial meeting</text>
      <text x="744" y="223" text-anchor="end">10:30</text>
      <text x="744" y="241" text-anchor="end">09:15</text>
      <text x="744" y="259" text-anchor="end">08:45</text>
      <text x="752" y="277" text-anchor="end">Yesterday</text>
    </g>`,
  buggo: `
    <defs>
      <radialGradient id="bug-sky-@">
        <stop stop-color="#724322"/><stop offset=".68" stop-color="#2c2113"/><stop offset="1" stop-color="#101e12"/>
      </radialGradient>
      <linearGradient id="bug-gold-@" x2="0" y2="1">
        <stop stop-color="#fff997"/><stop offset="1" stop-color="#ff9800"/>
      </linearGradient>
    </defs>
    <path d="M122 159 Q130 135 170 138 Q224 133 278 136 Q373 131 373 166 Q399 167 401 200 Q406 230 368 238 Q368 267 327 265 L182 265 Q143 265 133 236 Q91 241 91 207 Q89 174 122 170Z" fill="url(#bug-sky-@)" stroke="#9baf3a" stroke-width="2"/>
    <path d="M121 181l3 8 8 3-8 3-3 8-3-8-8-3 8-3z M373 199l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#fff8ae"/>
    <g text-anchor="middle" font-family="Kanit, sans-serif" font-weight="600">
      <g paint-order="stroke" stroke="#673001" stroke-width="5" stroke-linejoin="round" fill="url(#bug-gold-@)">
        <text x="246" y="177" font-size="42">Discover</text>
        <text x="246" y="216" font-size="47" stroke="#184100" fill="#c8ff3b">a world of</text>
        <text x="246" y="253" font-size="49">bugs!</text>
      </g>
      <rect x="153" y="269" width="193" height="23" rx="4" fill="#382551"/>
      <text x="250" y="285" font-size="12" fill="white">Tap, search and learn every day</text>
      <g font-size="7" fill="#c6faff">
        ${['EXPLORE','SEARCH','LEARN','COLLECT'].map((title,i)=>`
          <rect x="${141+i*59}" y="343" width="43" height="12" rx="5" fill="#032037"/>
          <text x="${162+i*59}" y="352">${title}</text>`).join('')}
      </g>
    </g>
    <rect x="189" y="420" width="122" height="29" fill="#061528"/>
    <rect x="52" y="451" width="269" height="18" fill="#061528"/>
    <text x="197" y="442" font-size="15" fill="#58caff">Mobile game</text>
    <text x="54" y="465" font-size="11" fill="#80d9ff">Explore, search, learn and have fun every day!</text>`,

  branding: `
    <defs>
      <linearGradient id="paper-@">
        <stop stop-color="#b9c0ce"/><stop offset="1" stop-color="#e6e7ec"/>
      </linearGradient>
    </defs>
    <g transform="matrix(1 .077 -.14 1 483 97)" fill="#192b52">
      <rect width="113" height="146" fill="url(#paper-@)"/>
      <text x="11" y="14" font-size="9" font-weight="700">Contents</text>
      ${['Our brand story','Brand logo','Logo proportions','Colors','Typography','Logo usage','Icons','Stationery','Email signatures','Brand resources'].map((label,i)=>`
        <text x="11" y="${28+i*12.1}" font-size="5">${label}</text>
        <text x="96" y="${28+i*12.1}" font-size="5" text-anchor="end">${[4,11,15,21,24,28,32,37,42,46][i]}</text>`).join('')}
    </g>
    <g transform="translate(295 294) rotate(4)">
      <rect width="97" height="35" fill="#061637" rx="3"/>
      <text x="3" y="21" fill="#e4efff" font-size="14" font-weight="bold">Brand story</text>
    </g>`,

  mekamic: `
    <g transform="translate(328 178) rotate(2.9)">
      <rect x="-1" y="-3" width="178" height="38" rx="3" fill="#121213"/>
      <text fill="white" x="6" y="11" font-size="9" font-weight="bold">FAST SOLUTIONS. TOP QUALITY.</text>
      <text fill="white" x="6" y="24" font-size="9" font-weight="bold">FAIR PRICES.</text>
      <rect x="3" y="43" width="34" height="10" rx="5" fill="#222" stroke="#aaa" stroke-width=".4"/>
      <text fill="white" x="8" y="49.5" font-size="4.5">Learn more</text>
    </g>
    <g transform="translate(314 300) rotate(3)">
      <rect width="240" height="23" fill="#fafafa"/>
      <text x="10" y="10" font-size="5.6" font-weight="bold">MEKAMIC INDUSTRIAL EQUIPMENT</text>
      <text x="10" y="17" font-size="5.6" font-weight="bold">AND INSTALLATION JSC</text>
      <text x="155" y="13" font-size="5.5" font-weight="bold">13 years</text>
      <text x="208" y="13" font-size="5.5" font-weight="bold">500+</text>
    </g>
    <g transform="translate(389 130) rotate(2)">
      <rect width="134" height="9" fill="#242426"/>
      <text x="3" y="6" font-size="3.6" fill="white" word-spacing="4">Home About Products Services News Contact</text>
    </g>`,

  kewpie: `
    <defs>
      <linearGradient id="cream-@">
        <stop stop-color="#fff6e7"/><stop offset="1" stop-color="#ffebcf"/>
      </linearGradient>
    </defs>
    <g font-weight="700">
      <g transform="translate(408 105) skewY(-4)">
        <path d="M-2 -7H145V34H110V93H-2Z" fill="url(#cream-@)"/>
        <text x="4" y="6" font-size="5" fill="#bd101e">FROM JAPAN</text>
        <text x="4" y="21" font-size="9">KEWPIE MAYONNAISE</text>
        <text x="4" y="34" font-size="6" fill="#bd101e" letter-spacing="1">KEWPIE VIETNAM</text>
        <text x="4" y="55" fill="#bf111d" font-size="13">BOLD FLAVOR.</text>
        <text x="4" y="72" fill="#bf111d" font-size="13">A FRESH TWIST!</text>
      </g>
      <rect x="409" y="187" width="55" height="16" rx="8" fill="#c11514"/>
      <text x="420" y="197" font-size="6" fill="white">JOIN NOW</text>
      <g transform="translate(478 60) rotate(-5)">
        <rect y="-3" width="241" height="23" fill="#fff8ed"/>
        <text x="4" y="12" font-size="4.8" word-spacing="5">About Products News Distributors FAQs</text>
        <rect x="188" y="2" width="51" height="16" rx="8" fill="#bd101e"/>
        <text x="197" y="12" fill="white" font-size="6">JOIN NOW</text>
      </g>
      <g fill="white" font-size="6">
        ${[[430,40,'Japanese','standards'],[504,44,'Over 100','years'],[589,78,'Spin to win','exciting prizes']].map(([x,w,a,b])=>`
          <rect x="${x}" y="242" width="${w}" height="27" fill="#b00d19"/>
          <text x="${x+3}" y="253">${a}</text><text x="${x+3}" y="262">${b}</text>`).join('')}
        <rect x="772" y="67" width="57" height="22" fill="#210705"/>
        <text x="800" y="75" text-anchor="middle" fill="#ff9a65" font-size="7">SCAN TO</text>
        <text x="800" y="84" text-anchor="middle" fill="#ff9a65" font-size="7">JOIN NOW!</text>
      </g>
      <g text-anchor="middle">
        <rect x="316" y="201" width="69" height="67" rx="3" fill="#fff2de"/>
        <text x="351" y="210" font-size="4" fill="#bd101e">FROM JAPAN</text>
        <text x="351" y="218" font-size="6">KEWPIE</text>
        <text x="351" y="226" font-size="6">MAYONNAISE</text>
        <text x="351" y="249" font-size="7" fill="#bd101e">BOLD FLAVOR.</text>
        <text x="351" y="260" font-size="7" fill="#bd101e">A FRESH TWIST!</text>
        <rect x="326" y="335" width="46" height="11" rx="5" fill="#bd101e"/>
        <text x="349" y="342" font-size="5" fill="white">JOIN NOW</text>
        <rect x="315" y="360" width="68" height="6" fill="#fff5e8"/>
        <text x="349" y="364.5" font-size="3.8" word-spacing="4">About Shop News FAQ</text>
      </g>
    </g>`,

  zalo: `
    <g transform="translate(390 51) rotate(10)" fill="white">
      <rect width="72" height="38" rx="4" fill="#060c22"/>
      <text x="4" y="11" font-size="9" font-weight="700">New order</text>
      <text x="4" y="22" font-size="7">You received a</text>
      <text x="4" y="31" font-size="7">customer order.</text>
    </g>
    <g transform="translate(676 129) rotate(-5)" fill="white">
      <rect y="1" width="94" height="35" rx="3" fill="#090f23"/>
      <text x="3" y="16" font-size="9">Adidas Samba</text>
      <text x="3" y="28" font-size="9">Vegan FV5927</text>
      <rect x="50" y="64" width="48" height="14" fill="#081126"/>
      <text x="55" y="74" font-size="8">2.5K sold</text>
    </g>
    <g transform="translate(657 413) rotate(15)">
      <rect width="74" height="34" fill="#10162c" rx="6"/>
      <text x="3" y="14" fill="white" font-size="10">Free shipping</text>
      <text x="3" y="26" fill="#dfe8ff" font-size="8">From ₫249K</text>
    </g>
    <g transform="matrix(1 -.095 -.195 1 506 56)">
      <rect x="8" y="6" width="104" height="12" rx="5" fill="#273e78"/>
      <text x="15" y="14" fill="white" font-size="5">Search products</text>
      <rect x="4" y="41" width="133" height="10" fill="#192f68"/>
      <text x="7" y="48" fill="white" font-size="5" word-spacing="6">Categories Deals Favorites Orders Vouchers</text>
    </g>
    <g transform="matrix(1 -.05 -.21 1 484 165)" font-size="5">
      <rect x="111" y="-4" width="27" height="11" fill="#ebeef7"/>
      <text x="114" y="3">View all</text>
      ${[0,70].map(x=>`<rect x="${x+2}" y="57" width="63" height="20" rx="2" fill="#edf0fa"/>
        <text x="${x+5}" y="65">Adidas Samba</text><text x="${x+5}" y="72">Vegan FV5927</text>
        <rect x="${x+32}" y="84" width="22" height="9" fill="#edf0fa"/>
        <text x="${x+33}" y="90" font-size="4">In stock</text>`).join('')}
    </g>
    <path d="M504 271H583L578 299H498Z" fill="#10369f"/>
    <text x="507" y="282" fill="white" font-size="6">New arrivals</text>
    <text x="506" y="294" fill="white" font-size="6">Shop now →</text>
    <path d="M452 308H590L584 339L446 337Z" fill="#f0f2fa"/>
    <text x="455" y="319" font-size="6" font-weight="bold">You might also like</text>
    <text x="454" y="333" font-size="5" word-spacing="5">All Bestsellers Fashion Home Beauty</text>
    <path d="M453 341H500L491 377H442Z" fill="#074995"/>
    <text x="456" y="355" fill="#ffdf64" font-size="6" font-weight="bold">SPIN TO WIN</text>
    <text x="452" y="365" fill="white" font-size="5">Try your luck</text>
    <path d="M439 381L567 386L564 403L436 396Z" fill="#f5f6fb"/>
    <text x="442" y="391" transform="rotate(3 442 391)" font-size="5" word-spacing="6">Samba shoes     View more</text>
    <path d="M117 398L303 390L298 446L115 455Z" fill="#020b1c"/>
    <g transform="translate(126 426) rotate(-3)">
      <text font-size="21" font-weight="bold" fill="#dfeaff">E-commerce App</text>
      <text y="21" font-size="17" fill="#54c9ff">Zalo Mini App</text>
    </g>`
}

export function localizePreview(container, project) {
  container.querySelector('.preview-copy')?.remove()
  const content = previews[project]
  if (!content) return
  const scope = container.classList.contains('project') ? 'grid' : 'viewer'
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox','0 0 864 486')
  svg.setAttribute('class','preview-copy')
  svg.setAttribute('aria-hidden','true')
  svg.innerHTML = content.replaceAll('-@', '-' + scope)
  container.append(svg)
}
