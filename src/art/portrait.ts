// The face is drawn once in its own coordinate system, then mounted on each operator's rig.
export const schemes = [
  ['#faffff', '#c9ddf0', '#7792ba', '#132445', '#ff611c', '#43efff'],
  ['#627398', '#334062', '#1b2442', '#10172f', '#9f74ff', '#e487ff'],
  ['#ffcd72', '#ed8736', '#a83c29', '#372030', '#ffb726', '#5efffb'],
  ['#d8fff6', '#84e2db', '#4695ae', '#123751', '#11bd9d', '#90ff9c'],
  ['#fef2c9', '#e6c291', '#987086', '#2e223a', '#6274fe', '#86bcff'],
  ['#bbbfc5', '#7a8795', '#414d5b', '#131f31', '#fd4148', '#ffba59'],
  ['#ffea82', '#ffc52f', '#c06437', '#362036', '#237df7', '#23edff'],
  ['#ffd3ec', '#b688fa', '#694a9a', '#241645', '#8c55e8', '#faa2ff'],
  ['#567075', '#28494c', '#192e3c', '#101b29', '#a9d22c', '#92ff54'],
  ['#ffe4c8', '#c7957d', '#7a4d4a', '#382431', '#efd261', '#81d6ff'],
]
export const accent = (id: number) => schemes[id][4]
function eye(x: number, y: number, a: number, s: number, male: boolean) {
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s} ${male ? 0.76 : 1})">
 <path fill="#fff" d="M-40 -9 Q-8 -27 30 -5 Q24 28 -2 25 Q-33 23 -40 -9"/>
 <path fill="#c7b5c2" d="M-40 -9 Q-10 -30 30 -5 L28 3 Q-10 -12 -36 3Z"/>
 <ellipse cx="1" cy="3" rx="20" ry="24" fill="url(#iris)" stroke="#182338" stroke-width="2"/>
 <path fill="#102244" d="M-19 -6 Q-21 -23 0 -22 Q22 -22 21 0 L10 -2 Q7 16 0 16 Q-8 13 -8 -2Z"/>
 <path fill="#fff" d="M-17 3l5 5 -4 2 M-9 17q10 6 21 -3q-6 12 -21 3" opacity=".96"/>
 <ellipse fill="white" cx="10" cy="-9" rx="6" ry="5"/><circle fill="white" cx="-9" cy="9" r="2.7"/>
 <path fill="INK" d="M-48 -21L-35 -17 Q-7 -28 32 -6 L35 -2 Q-9 -18 -36 -4 L-30 12 L-49 -8 L-39 -7Z"/>
 <path fill="none" stroke="#824953" stroke-width="1.4" d="M-39 -22Q-13 -34 22 -15 M-25 21Q-15 25 -7 25"/>
 </g>`
}
export function head(id: number) {
  const male = [1, 2, 5, 9].includes(id)
  return `<defs>
 <linearGradient id="hair" x1=".6" y1="0" x2=".3" y2="1"><stop stop-color="LIGHT"/><stop offset=".48" stop-color="MID"/><stop offset="1" stop-color="DEEP"/></linearGradient>
 <linearGradient id="skin" x1=".3" y1=".2" x2=".6" y2="1"><stop stop-color="#eda68f"/><stop offset=".52" stop-color="#ffd3b7"/><stop offset=".76" stop-color="#ffe1c7"/><stop offset="1" stop-color="#ffc4a9"/></linearGradient>
 <linearGradient id="iris" x2="0" y2="1"><stop stop-color="#081f54"/><stop offset=".5" stop-color="#12589c"/><stop offset="1" stop-color="GLOW"/></linearGradient>
 </defs>
 <g stroke="INK" stroke-width="3" stroke-linejoin="round">
 ${
   [3, 4, 6, 7, 8].includes(id)
     ? `<path fill="url(#hair)" d="M285 160Q223 23 136 118T-14 392Q81 378 107 307Q68 421 -12 449Q108 463 155 349Q128 495 45 496Q235 510 239 250L270 278Z"/>
 <path fill="LIGHT" stroke="none" d="M262 138Q160 19 84 261Q155 59 262 138M221 136Q154 114 114 240Q175 124 221 136"/>`
     : ''
 }
 <path fill="DEEP" d="M351 68Q229 55 184 183L133 245L182 227Q167 299 84 328Q158 326 183 300Q169 345 113 368L209 347L155 398Q220 394 281 339L238 386Q331 381 406 308L492 340L538 381L518 333L563 361Q525 286 542 212L504 134Z"/>
 <path fill="url(#hair)" d="M319 102Q208 43 155 94L221 85Q166 86 96 202Q174 138 198 139Q120 202 51 186Q126 246 234 170L266 120Z"/>
 <path fill="#de8d7b" d="M313 301L412 351L403 426 356 471 264 407Q332 388 313 301"/>
 <path fill="#9f5559" d="M298 313Q321 385 406 419L416 343Z"/>
 <!-- face -->
 <path fill="url(#skin)" d="M269 185Q295 96 421 101Q532 104 524 224L514 258Q518 279 508 310${male ? 'L487 354L439 380L408 379L317 330' : 'Q489 347 447 378Q441 382 429 379L378 358Q330 336 302 299'}L274 297L253 215Z"/>
 <path fill="#d17b73" opacity=".59" stroke="none" d="M286 193L426 116L513 163L523 223L493 224L468 179L442 233L431 217L358 257L375 230L322 274L295 259L318 318L273 280Z"/>
 <path fill="none" stroke="#fff3d6" stroke-width="4" d="M516 266Q524 312 484 348"/>
 <path fill="#fff3db" stroke="none" d="M440 265L454 269L457 285L449 285"/>
 <path fill="#b65e56" stroke="none" d="M449 288L460 287L450 293"/>
 <path fill="#fb947d" opacity=".35" stroke="none" d="M342 274Q373 262 389 281Q366 289 342 274M484 273L508 265L496 280"/>
 <path fill="#cb7d6b" stroke="none" d="M420 332L439 334L447 330Q430 342 420 332"/>
 <path stroke="#723940" fill="none" stroke-width="2.6" d="M404 317Q422 313 435 316L454 315"/>
 ${eye(388, 245, 10, 1.05, male)}${eye(491, 243, -10, -0.73, male)}
 <path fill="INK" stroke="none" d="M344 198Q369 208 420 221L418 216Q367 192 344 198M468 218L517 197Q495 198 468 210Z"/>
 ${male ? '<path fill="#b76c62" stroke="none" d="M331 326L407 356L436 358L422 363L451 360L490 334L478 362L433 381L398 372Z"/><path d="M359 292L376 264M349 292L358 279" stroke="#b65e56"/>' : '<path d="M350 281l4 -6M359 283l4 -6M368 283l4 -6" stroke="#dc8a74" stroke-width="1.4"/>'}
 <!-- windswept layered fringe -->
 <path fill="url(#hair)" d="M272 263Q244 274 181 267L212 245Q171 257 104 246Q189 216 215 159L175 176L249 109L209 121Q266 42 352 49Q316 19 279 32Q337 6 385 46Q476 39 517 118Q515 102 503 84Q553 116 546 199L565 245L540 230Q548 292 576 305Q541 301 511 276Q527 232 505 187L497 207L471 153Q463 206 418 236Q433 207 431 182Q400 219 336 227Q368 209 376 175Q345 212 315 220Q315 257 341 300L312 275L328 339Q288 311 272 263Z"/>
 <g fill="LIGHT" stroke="none">
 <path d="M249 152Q284 54 392 52Q498 65 516 146L461 97L477 137L443 110L439 127L386 109L405 129L352 120L308 148L319 126L264 172L292 137Z"/>
 <path d="M247 174L289 154L242 207L262 182L222 206ZM162 239Q239 226 280 176L235 230L251 220Q215 250 162 239"/>
 <path d="M383 129L364 154L399 135L376 156L414 144L431 135L417 131L437 129L440 115L361 114L343 143Z"/>
 <path d="M434 143L455 124L463 156L453 144L442 161L447 144ZM473 129L504 150L495 144L507 161L490 150L485 158Z"/>
 </g>
 <g fill="DEEP" stroke="none">
 <path d="M302 193L359 123L338 183L356 162L315 221L320 279L290 232ZM399 156Q402 194 356 218L382 200L372 214Q416 189 422 156L405 180Z"/>
 <path d="M451 160L438 212Q469 174 462 139ZM496 119L513 175L519 164L538 207L536 185L519 137L522 158Z"/>
 <path d="M224 178Q230 125 328 70L287 85L307 65Q237 100 208 154L232 140Z"/>
 </g>
 <g fill="none" stroke="INK" stroke-width="1.55" opacity=".72">
 <path d="M337 226Q393 196 394 142M431 182L433 158M315 220Q287 240 261 241M484 182L465 109Q496 134 513 178M362 84Q293 123 254 207M337 142Q289 205 209 223M277 117Q211 188 150 200M276 246Q256 342 179 354"/>
 <path d="M458 106Q392 21 283 84M374 75Q317 53 230 78Q305 24 374 75M337 60Q222 14 101 135M267 145Q201 214 65 222M211 299Q152 358 54 339"/>
 </g>
 <path fill="none" stroke="#fff" stroke-width="4" d="M384 48Q487 40 522 133M533 132L546 203M544 245L555 276"/>
 <!-- hair clips and headset -->
 <path fill="INK" d="M327 135L319 119L264 162L271 178Z"/>
 <path stroke="ACCENT" stroke-width="7" d="M282 160L317 132M293 172L332 141"/>
 <path fill="#222e48" d="M232 207Q204 76 357 45L345 55Q233 91 258 212Z"/>
 <path fill="#78899d" d="M214 197L201 134L212 127L239 201Z"/>
 <path fill="#25324a" d="M210 205L196 111L207 95L228 202Z"/>
 <path fill="#859db4" d="M199 124L202 106L215 173L209 177Z"/>
 <path fill="#10182e" d="M200 214L226 187L270 186L305 222L292 283L259 304L213 289L192 266Z"/>
 <path fill="#455c77" d="M209 218L237 194L264 199L291 228L278 278L256 288L219 280L202 259Z"/>
 <circle cx="247" cy="242" r="39" fill="#253043"/><circle cx="247" cy="242" r="30" fill="#0b1b2e" stroke="ACCENT" stroke-width="6" stroke-dasharray="118 10 50 10"/>
 <path stroke="none" fill="GLOW" d="M223 234H269L248 260L240 249L248 249L254 242H229Z"/>
 <path fill="ACCENT" d="M207 224L217 211L222 272L211 261Z"/>
 <path fill="none" stroke-width="7" d="M275 274Q312 324 374 326"/>
 <path fill="#324055" d="M353 317L383 319L388 331L361 333L350 327Z"/>
 <path stroke="GLOW" stroke-width="3" d="M370 325H381"/>
 ${id === 2 || id === 5 ? '<path fill="#25364d" d="M276 109L348 61L471 67L511 112L480 161L424 126L314 166Z"/><path fill="GLOW" d="M311 121L353 81L412 79L404 111L335 142ZM434 82L465 79L496 112L479 136L433 112Z"/>' : ''}
 ${[1, 5, 7, 9].includes(id) ? '<path fill="#15253b" d="M302 275L379 299L453 271L507 292L478 369L436 389L341 348Z"/><path fill="#364c6c" d="M320 289L373 307L456 282L420 325L413 363L347 335Z"/><path fill="ACCENT" d="M425 327L463 302L461 313L427 337ZM424 347L457 323L455 335L424 355Z"/>' : ''}
 </g>`.replace(
    /LIGHT|MID|DEEP|INK|ACCENT|GLOW/g,
    (k) => schemes[id][['LIGHT', 'MID', 'DEEP', 'INK', 'ACCENT', 'GLOW'].indexOf(k)],
  )
}
