import { head, accent } from './portrait'
const rifle = `<g transform="translate(187,455) rotate(26)" stroke="#0b182d" stroke-width="3.5" stroke-linejoin="round">
 <path fill="#121c30" d="M-15 1L20 -20H205L239 12H649V60H252L179 95H74L14 135L-14 99Z"/>
 <path fill="#52627c" d="M-2 4L19 -15H203L211 -6H169L159 15H46V48H14L19 88L0 99Z"/>
 <path fill="#344659" d="M447 -7H755V54H447Z"/>
 <path fill="#10192b" d="M515 53H683V72H515Z"/>
 <path fill="#bacad4" d="M643 -1H755V14H643Z"/>
 <path fill="url(#steel)" d="M720 -24L772 -24L790 -12H849V60H785L751 75H720Z"/>
 <path fill="#111a2b" d="M749 -4H853V58H791L776 47H749Z"/>
 <path fill="ACCENT" d="M763 10H825V37H763Z"/>
 <path fill="none" stroke-width="9" d="M778 9V46M795 9V46M812 9V46"/>
 <path fill="#081229" d="M85 49H292V115H202L190 197L101 188L126 101Z"/>
 <path fill="#26384b" d="M268 71L352 66L374 198L281 218Z"/>
 <path fill="#50647c" d="M274 105L292 109L306 187L289 195Z"/>
 <path fill="ACCENT" d="M279 184L369 168L374 185L282 202Z"/>
 <path fill="#0c1b2b" d="M371 56H561L584 112H509L490 173H425L449 110H383Z"/>
 <path fill="url(#steel)" d="M132 -42H357L387 -26H581L611 -45H650V60L588 88H395L382 101H226L208 80H127Z"/>
 <path fill="#92a8b8" stroke="none" d="M133 -39H356L383 -23H226L187 8H135Z"/>
 <path fill="#162536" d="M184 27L231 -15H358L393 6H602L629 22V47L590 68H394L375 84H241L213 61H185Z"/>
 <path fill="#384a63" d="M370 23H540L514 54H399Z"/>
 <path fill="#1b3145" d="M119 -49L147 -69H342L363 -45Z"/>
 <path fill="ACCENT" d="M155 -17H181L156 24H130ZM191 -17H208L183 24H167ZM594 13L637 -9V43L576 70H542Z"/>
 <path fill="#cddbe1" d="M360 -39H545L572 -19H389Z"/>
 <path fill="#0e1a2c" d="M240 -53L249 -115H316L366 -78V-53Z"/>
 <path fill="#324761" d="M136 -120H351L379 -139H432V-69H374L346 -85H136Z"/>
 <path fill="#708397" d="M152 -118H335L318 -107H140Z"/>
 <path fill="#0a1222" d="M130 -133H187V-69H130ZM247 -131H281L293 -107V-68H232V-105ZM393 -141H433V-69H393Z"/>
 <path fill="ACCENT" d="M388 -139H405V-72H388ZM141 -132H152V-71H141Z"/>
 <ellipse fill="#13283c" cx="432" cy="-105" rx="14" ry="35"/>
 <ellipse fill="#31f1ff" cx="435" cy="-105" rx="8" ry="28"/>
 <ellipse fill="white" stroke="none" cx="437" cy="-118" rx="3" ry="11"/>
 <path fill="#62f7ff" d="M253 12H346L319 38H231Z"/>
 ${Array.from({ length: 8 }, (_, i) => `<path fill="#0d1a2c" d="M${410 + i * 17} -25h9l9 17h-9Z"/><path fill="#0d172a" d="M${402 + i * 18} 66h10v11h-10Z"/>`).join('')}
 <path stroke="#a1b4cc" stroke-width="2" d="M143 -40H349M387 -33H539M589 80L642 55M424 19H540M748 -21H773"/>
 <path fill="#f9f9ff" stroke="none" d="M405 32H459L451 40H427L433 46H447L437 56H427Z"/>
 <g font-family="monospace" fill="#fff" stroke="none" font-weight="bold"><text x="271" y="66" font-size="16">DF-97</text><text x="461" y="46" font-size="12">AR / 06</text></g>
 ${[193, 365, 557, 654, 727].map((i) => `<circle cx="${i}" cy="40" r="6" fill="#8c9baa"/>`).join('')}
 </g>`
const body = `<defs>
 <linearGradient id="cloth" x1="0" x2=".7" y2=".8"><stop stop-color="#556580"/><stop offset=".3" stop-color="#253650"/><stop offset="1" stop-color="#091627"/></linearGradient>
 <linearGradient id="coat" x2=".35" y2=".9"><stop stop-color="#fff"/><stop offset=".5" stop-color="#d9e5ee"/><stop offset="1" stop-color="#75869d"/></linearGradient>
 <linearGradient id="steel" x2=".1" y2=".95"><stop stop-color="#596b80"/><stop offset=".22" stop-color="#334359"/><stop offset=".28" stop-color="#25384b"/><stop offset="1" stop-color="#0c1829"/></linearGradient>
 <linearGradient id="orange" x2=".1" y2="1"><stop stop-color="#ffe28a"/><stop offset=".21" stop-color="ACCENT"/><stop offset="1" stop-color="#ac3236"/></linearGradient></defs>
 <g stroke="#101b31" stroke-width="4" stroke-linejoin="round">
 <!-- scarf tails and field pack -->
 <path fill="url(#orange)" d="M330 388Q193 289 97 343T-148 364Q-62 414 81 397L-25 431Q127 420 184 377L312 431Z"/>
 <path fill="ACCENT" d="M271 369Q138 390 21 451L-50 447L12 472L-36 480Q84 530 211 422L308 419Z"/>
 <path stroke="none" fill="#fff3b3" opacity=".55" d="M218 329Q153 322 88 362T-93 385Q17 411 108 366Q163 337 218 329"/>
 <path fill="#3d4d62" d="M232 382L98 433L21 702L68 810L257 811L328 438Z"/>
 <path fill="#131e32" d="M104 463L42 473L1 614L47 647L111 573Z"/>
 <path fill="#758397" d="M50 480L39 360L53 343L76 476Z"/>
 <path fill="ACCENT" d="M28 514L81 508L71 546L17 550Z"/>
 <path fill="url(#cloth)" d="M140 411L282 347L434 413Q543 405 583 477L655 663L536 764L516 905L167 920L226 674L102 619Z"/>
 <path fill="url(#coat)" d="M420 389Q551 373 579 454L627 556L536 648L492 513L421 498Z"/>
 <path fill="#526480" d="M503 420L565 454L598 537L528 465L494 474Z"/>
 <path fill="#15213b" d="M444 392L481 401L570 630L502 659Z"/>
 <path fill="ACCENT" d="M458 397L475 401L520 519L495 499Z"/>
 <path fill="#213249" d="M294 447L358 471L486 705L456 846L293 828L251 671Z"/>
 <path fill="#405570" d="M270 566Q360 688 462 663L420 688L327 687L383 709L455 708L432 744L323 729L350 764L442 776L433 822L319 804Z"/>
 <path fill="#0b192c" d="M345 687L416 700L440 820L356 814Z"/>
 <path fill="url(#coat)" d="M232 379L291 429L261 655L350 823L280 958L53 907L102 721L126 492Z"/>
 <path fill="#7188a3" d="M176 532L298 674L338 814L219 756L133 841L191 717L140 702Z"/>
 <path fill="url(#orange)" d="M266 413L299 434L323 786L291 784Z"/>
 <path fill="url(#steel)" d="M224 391L254 375L314 418L281 513L229 472Z"/>
 <path fill="url(#coat)" d="M140 405L215 325L258 343L294 453L251 477Z"/>
 <path fill="#73879e" d="M145 404L209 381L232 341L257 422Z"/>
 <path fill="ACCENT" d="M200 348L218 327L234 334L229 396Z"/>
 <path fill="#15233a" d="M548 589L612 573L680 730L566 800L487 775Z"/>
 <path fill="url(#steel)" d="M246 790L500 832L492 914L250 870Z"/>
 <path fill="#697990" d="M336 807L415 817L411 871L324 860Z"/>
 <path fill="#18263c" d="M346 818L399 827L396 859L340 849Z"/>
 <path fill="ACCENT" d="M321 817L335 819L327 846L312 842Z"/>
 <path fill="url(#cloth)" d="M211 767L286 779L281 881L209 898L181 858Z"/>
 <path fill="#445375" d="M211 774L285 785L270 815L245 821L201 805Z"/>
 <path fill="#f3ac31" d="M238 810L256 813L249 837L231 835Z"/>
 </g>`
const arms = `<g stroke="#0d192d" stroke-width="4" stroke-linejoin="round">
 <!-- padded jacket and plate -->
 <path fill="url(#coat)" d="M204 426L259 469L228 568L192 642L248 721L103 844L24 772L43 650L40 614L68 517L106 469Z"/>
 <path fill="#8399b4" stroke="none" d="M64 534L91 518L88 581L109 559L124 574L208 549L181 633L229 690L124 761L87 804L41 753L68 688L44 706L124 611L65 639L45 619Z"/>
 <path fill="#475d79" d="M41 620L88 614L110 568L206 558L198 594L135 597L80 635L59 679L29 677Z"/>
 <path fill="url(#steel)" d="M78 468L155 423L204 412L253 451L218 536L106 575L57 560L55 523Z"/>
 <path fill="#e1ecf1" d="M82 473L153 436L202 427L237 448L188 509L115 523L71 541L64 522Z"/>
 <path fill="#93aabe" stroke="none" d="M65 523L159 449L142 486L217 452L164 512L115 526L71 541Z"/>
 <path fill="ACCENT" d="M85 475L103 465L89 530L69 542ZM111 461L122 455L106 525L94 529Z"/>
 <path fill="#15253a" d="M139 486L151 447L217 422L194 474L163 501Z"/>
 <path fill="white" stroke="none" d="M153 464L199 445L168 487L164 474L175 470L182 461L153 473Z"/>
 <path fill="#1d3049" d="M64 674L103 650L161 652L140 672L206 672L216 740L118 789L76 752Z"/>
 <path fill="#263b54" d="M95 714L261 639L313 697L162 833L96 824L69 787Z"/>
 <!-- firing glove -->
 <path fill="#101d31" d="M230 651L245 601L294 564L304 540L338 548L342 576L391 588L414 602L401 618L364 610L362 627L349 641L340 664L298 695Z"/>
 <path fill="#425374" d="M269 616L311 572L327 586L365 590L366 609L323 606L342 621L315 660L268 643Z"/>
 <path fill="#667d97" d="M311 578L334 589L321 607L292 599Z"/>
 <path fill="#263a56" d="M324 607L361 614L352 635L324 630ZM312 631L348 639L337 655L304 649Z"/>
 <path fill="#637c93" d="M199 654L244 624L324 696L282 739Z"/>
 <path fill="#172337" d="M207 662L240 641L307 696L281 723Z"/>
 <path fill="ACCENT" d="M178 676L202 661L278 738L253 759Z"/>
 <path fill="#5be6ff" d="M228 665L238 657L265 677L256 687Z"/>
 <path fill="url(#coat)" d="M99 717L173 673L246 756L165 843L103 833L67 782Z"/>
 <path fill="#7991af" stroke="none" d="M79 790L187 715L165 758L209 731L224 751L145 829L107 829Z"/>
 <path fill="#101d31" d="M125 806L141 791L179 809L164 828Z"/>
 <!-- support glove -->
 <g transform="translate(586 747) rotate(25)">
 <path fill="#17283f" d="M-65 5L-45 -28L-6 -31L19 -62L43 -67L53 -45L75 -36L97 -9L95 28L44 70L-12 60L-75 105L-107 56Z"/>
 ${[0, 1, 2, 3].map((i) => `<path transform="translate(${-8 + i * 22},${i * 4})" fill="#344860" d="M-2 21L-10 -32L0 -53L13 -49L20 -21L19 15L9 27Z"/><path transform="translate(${-8 + i * 22},${i * 4})" fill="#647d99" d="M-6 -23L15 -23L16 -9L-5 -8Z"/>`).join('')}
 <path fill="#233750" d="M-45 -22L-19 -38L3 -31L4 15L-27 38L-57 19Z"/>
 <path fill="ACCENT" d="M-88 39L-65 21L-13 64L-36 79Z"/>
 </g>
 </g>`
const cache = new Map<string, string>()
export function portrait(id = 0, small = false) {
  const key = id + '-' + small
  if (cache.has(key)) return cache.get(key)!
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${small ? '172 17 413 413' : '-160 0 1150 980'}">
 ${body}${head(id)}
 <g stroke="#0a1729" stroke-width="4" stroke-linejoin="round">
 <path fill="url(#cloth)" d="M217 338L291 310L374 357L410 389L480 381L493 409L462 473L362 487L274 435Z"/>
 <path fill="#42536c" stroke="none" d="M242 337L291 317L356 349L295 338L369 382L442 405L342 388Z"/>
 <path fill="url(#orange)" d="M226 355L338 389L365 410L462 393L445 431L348 453L276 415Z"/>
 <path stroke="none" fill="#9c2932" d="M237 362L334 403L366 431L431 412L366 443L292 410Z"/>
 <path fill="#18283e" d="M265 406L343 440L448 424L419 463L338 480L290 455Z"/>
 </g>
 ${small ? '' : rifle + arms}</svg>`.replaceAll('ACCENT', accent(id))
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  cache.set(key, url)
  return url
}
