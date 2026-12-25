// 그림. 모두 이 앱을 위해 새로 그린 것.
// 그림체: 파스텔 색, 같은 색 계열의 조금 진한 테두리, 오른쪽 옅은 그림자, 살짝 흔들리는 선(#rough, #rough-s 필터는 index.html에 있다)
const O=(f,l,w=2)=>`fill="${f}" stroke="${l}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN=(l,w=2)=>`fill="none" stroke="${l}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const C={K:'#ffdec6',KS:'#f8cbad',KL:'#e5ad89',H:'#5a3a2c',HL:'#3e2820',HH:'#86604e',EY:'#3b2a22',BL:'#f7928f',MO:'#c74b5a',ML:'#a83a48',TG:'#f28c98',
 R:['#f5a3ae','#d87f8c'],Y:['#ffd96a','#e3b443'],B:['#9fd2ee','#6fb0d6'],N:['#7d92c4','#5f75a8'],G:['#a9d68c','#7fb365'],W:['#fffaf4','#d9cbbd'],P:['#f7b9c6','#de8fa1']};
const BG={y:'#fff0b8',b:'#d6eefa',g:'#e3f1c8',o:'#ffe2c4',n:'#8496c6'};
const pic=(b,bg=BG.y)=>`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="16" fill="${bg}"/><g filter="url(#rough-s)">${b}</g></svg>`;
const blush=(x1,x2,y,r=6)=>`<ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r*.6}" fill="${C.BL}" opacity=".5"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r*.6}" fill="${C.BL}" opacity=".5"/>`;
const dots=(x1,x2,y,r=2.6)=>`<ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r*1.2}" fill="${C.EY}"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r*1.2}" fill="${C.EY}"/><circle cx="${x1+r*.35}" cy="${y-r*.45}" r="${r*.35}" fill="#fff"/><circle cx="${x2+r*.35}" cy="${y-r*.45}" r="${r*.35}" fill="#fff"/>`;
const nose=(x,y)=>`<circle cx="${x}" cy="${y}" r="1.5" fill="#e58b80"/>`;
const openMouth=(x,y,w=7)=>`<path d="M${x-w} ${y}q${w} ${w*1.6} ${w*2} 0z" ${O(C.MO,C.ML,1.5)}/><path d="M${x-w*.5} ${y+w*.85}q${w*.5} -${w*.45} ${w} 0q-${w*.5} ${w*.45} -${w} 0z" fill="${C.TG}"/>`;
const smile=(x,y,w=6)=>`<path d="M${x-w} ${y}q${w} ${w} ${w*2} 0" ${LN(C.ML,2.4)}/>`;
const fx=(x,y,s=1)=>`<path d="M${x} ${y}l${s*4} -6M${x+s*7} ${y+6}l${s*7} -4M${x+s*9} ${y+16}l${s*8} -1" ${LN('#ffa24a',2.6)}/>`;
// 아이콘용 상반신. back: 뒷머리, front: 앞머리, shirt: [색, 테두리], extra: 얼굴과 소품
const bust=(back,front,shirt,extra)=>`${back}<path d="M16 100c2-20 16-27 34-27s32 7 34 27z" ${O(...shirt)}/><circle cx="25" cy="50" r="5.5" ${O(C.K,C.KL)}/><circle cx="75" cy="50" r="5.5" ${O(C.KS,C.KL)}/><path d="M50 22c15 0 25 11 25 27s-10 27-25 27-25-11-25-27 10-27 25-27z" fill="${C.K}"/><path d="M62 25c14 8 17 30 6 43-4 5-10 8-16 8 18-12 20-38 10-51z" fill="${C.KS}" opacity=".8"/><path d="M50 22c15 0 25 11 25 27s-10 27-25 27-25-11-25-27 10-27 25-27z" ${LN(C.KL)}/>${front}${extra}`;
const palm=(x,y,s)=>{const f=[[-5,-13],[-1,-15],[3,-14],[7,-10]].map(([dx,dy])=>`M${x+s*dx*.4} ${y-4}l${s*dx*.6} ${dy*.8}`).join('')+`M${x-s*6} ${y}l${-s*7} -3`;return `<path d="${f}" ${LN(C.KL,6.4)}/><ellipse cx="${x}" cy="${y}" rx="8" ry="9" ${O(C.K,C.KL)}/><path d="${f}" ${LN(C.K,4)}/>`;};
const HAND='M34 94V58L20 42c-4-7 5-12 10-6l9 10V18c0-8 10-8 10 0v20-26c0-8 10-8 10 0v26-20c0-8 10-8 10 0v24-10c0-8 9-8 9 0v32c0 14-6 18-10 30z';
const hand=`<path d="${HAND}" fill="${C.K}"/><path d="M62 40c8 0 12-2 16-6v20c0 14-6 18-10 30h-8c6-14 8-28 2-44z" fill="${C.KS}" opacity=".8"/><path d="${HAND}" ${LN(C.KL)}/><path d="M44 62q6 4 12 0" ${LN(C.KL,1.6)}/><path d="M28 88h44v12H28z" ${O(...C.Y)}/>`;
const PIC={
'ママ':pic(bust(`<path d="M22 82c-6-28-4-58 28-60 32 2 34 32 28 60z" ${O(C.H,C.HL)}/>`,`<path d="M26 47c-1-16 10-25 24-25s25 9 24 25c-8-2-16-8-20-15-4 8-14 14-28 15z" ${O(C.H,C.HL)}/><path d="M37 28l-1 10M50 25v8M63 28l1 10" ${LN(C.HH,2.2)}/>`,C.R,
 `<path d="M40 76l10 9 10-9" ${O(...C.W,1.6)}/>${dots(42,58,51)}${blush(35,65,59)}${nose(50,56)}${smile(50,62,5)}`)),
'パパ':pic(bust('',`<path d="M25 47c-2-19 8-27 25-27s27 8 25 27l-5-11c-9 2-31 2-40 0z" ${O(C.H,C.HL)}/><path d="M40 24l-3 10M54 22l-1 10" ${LN(C.HH,2.2)}/>`,C.B,
 `<path d="M38 76l12 10 12-10-6-4-6 6-6-6z" ${O('#fffaf4','#c9d6de',1.6)}/><path d="M34 41q6-3 11 0M55 41q6-3 11 0" ${LN(C.H,2.2)}/>${dots(41,59,51,2.2)}<g ${LN('#6b5a50',1.8)}><circle cx="41" cy="51" r="7"/><circle cx="59" cy="51" r="7"/><path d="M48 51h4"/></g>${blush(33,67,60,5)}${nose(50,57)}${smile(50,63,5)}`),BG.b),
'まんま':pic(`<path d="M38 22q-4-6 0-10M50 18q-4-6 0-10M62 22q-4-6 0-10" ${LN('#fff',2.6)}/><path d="M20 52c0-26 60-26 60 0z" ${O('#fffdf8','#d9cbbd')}/><path d="M34 40l3 2M46 34l3 1M58 38l3 2M42 46l3 1M64 46l2 2M30 48l2 1" ${LN('#e6dccf',1.6)}/>
 <path d="M16 50h68c0 22-14 34-34 34S16 72 16 50z" fill="${C.R[0]}"/><path d="M64 50h20c0 20-12 32-32 34 16-8 14-22 12-34z" fill="#ec8f9c"/><path d="M16 50h68c0 22-14 34-34 34S16 72 16 50z" ${LN(C.R[1])}/>
 <g fill="#fff4f4"><circle cx="30" cy="62" r="3"/><circle cx="44" cy="70" r="3"/><circle cx="58" cy="64" r="3"/><circle cx="70" cy="58" r="2.6"/></g><path d="M36 84h28v5H36z" ${O('#e88896','#c96a78',1.6)}/><path d="M60 24l26 18M66 18l24 20" ${LN('#c98f5a',3.6)}/>`),
'ねんね':pic(`<path d="M74 10a16 16 0 1 0 14 24 13 13 0 0 1-14-24z" ${O('#ffe38a','#e9c25a')}/><g fill="#fff7cc"><circle cx="18" cy="16" r="2"/><circle cx="40" cy="10" r="1.6"/><circle cx="52" cy="26" r="1.8"/></g><path d="M50 32h8l-8 8h8M62 22h6l-6 6h6" ${LN('#fff',2.2)}/>
 <rect x="8" y="58" width="84" height="32" rx="10" ${O('#fffaf4','#c9c3d6')}/><circle cx="30" cy="58" r="15" ${O(C.K,C.KL)}/><path d="M27 44q-1-6 4-6 4 1 2 5" ${LN(C.H,2.2)}/><path d="M22 58q4 3 7 0M33 58q4 3 7 0" ${LN(C.EY,2.2)}/>${blush(21,40,63,3.6)}
 <path d="M44 58h48v22a10 10 0 0 1-10 10H40c-2-12 0-24 4-32z" ${O(...C.P)}/><g fill="#fff3f6"><circle cx="56" cy="68" r="3"/><circle cx="72" cy="64" r="3"/><circle cx="66" cy="80" r="3"/><circle cx="84" cy="76" r="3"/></g>`,BG.n),
'いないいないばあ':pic(`<path d="M12 22l6 6M88 22l-6 6M8 36h7M92 36h-7" ${LN('#ffa24a',2.6)}/>`+bust('',`<path d="M26 45c0-16 10-25 24-25s24 9 24 25c-6-6-14-9-24-9s-18 3-24 9z" ${O(C.H,C.HL)}/>`,C.P,
 `<path d="M34 39q5-4 10-1M56 38q5-3 10 1" ${LN(C.H,2)}/>${dots(41,59,48,3.2)}${blush(33,67,57)}${openMouth(50,58,8)}${palm(14,50,-1)}${palm(86,50,1)}`),BG.o),
'ばいばい':pic(`<path d="M10 22q6 8 2 18M88 22q-5 8-1 18M4 30q4 6 1 12M95 30q-4 6-1 12" ${LN('#fff',3.4)}/>${hand}`,BG.b),
'わんわん':pic(`<path d="M24 30c-12 6-14 26-6 34l12-8V34zM76 30c12 6 14 26 6 34l-12-8V34z" ${O('#b9814f','#946238')}/><circle cx="50" cy="52" r="29" ${O('#e7b37c','#c48e57')}/><path d="M64 28c14 8 18 30 6 44-4 4-10 8-16 8 16-14 18-38 10-52z" fill="#dca46c" opacity=".8"/>
 <ellipse cx="40" cy="38" rx="4" ry="2.6" fill="#fff3e0"/><ellipse cx="60" cy="38" rx="4" ry="2.6" fill="#fff3e0"/><ellipse cx="50" cy="63" rx="16" ry="13" ${O('#fffaf4','#d9cbbd',1.6)}/><ellipse cx="50" cy="56" rx="5.5" ry="4" fill="#4a3428"/><path d="M50 60v4M44 64q6 5 12 0" ${LN('#4a3428',1.8)}/><path d="M46 66q4 8 8 0z" ${O('#f28c98','#d86a7a',1.4)}/>${dots(39,61,47,2.6)}${blush(31,69,57,5)}
 <path d="M30 78q20 10 40 0v5q-20 10-40 0z" ${O('#ef8a8f','#d0686f',1.6)}/><circle cx="50" cy="86" r="3.6" ${O(...C.Y,1.4)}/>`,BG.g),
'にゃんにゃん':pic(`<path d="M22 50L20 16l22 14zM78 50l2-34-22 14z" ${O(...C.W)}/><path d="M25 38l-1-14 10 7zM75 38l1-14-10 7z" fill="#f9c6cf"/><ellipse cx="50" cy="56" rx="31" ry="28" ${O(...C.W)}/><path d="M23 46c2-14 14-22 28-20l-6 16c-8-2-16 0-22 4z" fill="#f4b46a"/><path d="M68 30c8 4 12 10 13 18-6-2-12-2-17-1z" fill="#9c8c86"/>
 <path d="M46 61h8l-4 4z" ${O('#f7a1ad','#d97d8b',1.2)}/><path d="M50 65q-5 6-9 1M50 65q5 6 9 1" ${LN('#8a6a5a',1.8)}/><path d="M16 58l14 3M16 68l14-3M84 58l-14 3M84 68l-14-3" ${LN('#b8a99a',1.6)}/>${dots(39,61,52,2.6)}${blush(31,69,62,5)}`,BG.b),
'ぶーぶー':pic(`<ellipse cx="50" cy="84" rx="40" ry="5" fill="#d9b45a" opacity=".45"/><path d="M28 48l8-18h26l14 18z" ${O('#d6eefa','#e0808c',3.4)}/><path d="M49 30v18" ${LN('#e0808c',3.4)}/><rect x="10" y="46" width="80" height="26" rx="10" ${O('#f2878f','#d0686f')}/><path d="M62 47h26q2 0 2 6v9q0 10-10 10H60c8-6 6-18 2-25z" fill="#e8737d" opacity=".7"/>
 <circle cx="30" cy="74" r="11" ${O('#6b6470','#4e4852')}/><circle cx="70" cy="74" r="11" ${O('#6b6470','#4e4852')}/><circle cx="30" cy="74" r="4" fill="#e6e2ea"/><circle cx="70" cy="74" r="4" fill="#e6e2ea"/><rect x="82" y="52" width="8" height="8" rx="3" ${O(...C.Y,1.4)}/><path d="M16 56h10" ${LN('#fff',3)}/>`),
'ぴよぴよ':pic(`<path d="M50 20q-2-8 4-10M50 20q3-7 9-6" ${LN('#e9bd45',2.4)}/><ellipse cx="50" cy="62" rx="29" ry="25" ${O('#ffe07a','#e9bd45')}/><circle cx="50" cy="40" r="20" ${O('#ffe07a','#e9bd45')}/><path d="M60 24c10 6 12 20 4 28 14 4 16 26 4 32-6 3-12 4-18 3 20-10 20-30 4-36 10-8 12-20 6-27z" fill="#f9d25e" opacity=".7"/>
 <path d="M25 58q3 14 14 12" ${LN('#e9bd45',3)}/><path d="M44 44h12l-6 8z" ${O('#ffad5a','#e88a3a',1.6)}/><path d="M40 86v7M60 86v7M37 93h6M57 93h6" ${LN('#ffad5a',3)}/>${dots(42,58,38,2.4)}${blush(36,64,46,4)}`,BG.b),
'もーもー':pic(`<path d="M28 24q-8-2-8-12 14 2 16 12zM72 24q8-2 8-12-14 2-16 12z" ${O('#f6ead0','#d9c39a',1.6)}/><path d="M26 34q-18-4-18 8 10 8 20 2zM74 34q18-4 18 8-10 8-20 2z" ${O('#fffaf4','#d9cbbd',1.6)}/>
 <rect x="26" y="20" width="48" height="60" rx="22" ${O(...C.W)}/><path d="M27 44c0-14 8-23 20-23 2 12-4 26-20 28zM66 26c6 4 8 10 8 18-6 0-10-6-8-18z" fill="#6e5e58"/><ellipse cx="50" cy="70" rx="24" ry="15" ${O('#ffc2c6','#e89aa0')}/><ellipse cx="42" cy="69" rx="3" ry="4" fill="#b5606a"/><ellipse cx="58" cy="69" rx="3" ry="4" fill="#b5606a"/>${dots(40,60,46,2.6)}${blush(32,68,56,4)}`,BG.g),
'ぽんぽん':pic(`<path d="M22 100V62c0-20 12-34 28-34s28 14 28 34v38z" fill="${C.K}"/><path d="M58 30c14 6 20 18 20 32v38H64V62c0-14-2-24-6-32z" fill="${C.KS}" opacity=".8"/><path d="M22 100V62c0-20 12-34 28-34s28 14 28 34v38z" ${LN(C.KL)}/>
 <path d="M14 6h72v26q-36 14-72 0z" ${O(...C.B)}/><path d="M14 26q36 14 72 0" ${LN('#86c2e4',3)}/><circle cx="50" cy="70" r="3" fill="${C.KL}"/><path d="M48 68q2-2 4 0" ${LN('#c98d6a',1.4)}/>
 ${palm(26,66,-1)}${palm(74,66,1)}<path d="M8 56q-4 8 0 16M92 56q4 8 0 16M4 50q-6 14 0 28M96 50q6 14 0 28" ${LN('#ffa24a',2.4)}/>`),
'て':pic(hand,BG.o),
'め':pic(`<path d="M8 52q42-44 84 0-42 38-84 0z" ${O('#fffdf8','#6b5a50',3)}/><circle cx="50" cy="50" r="17" ${O('#a8744c','#7d5434',2)}/><circle cx="50" cy="50" r="8" fill="#3b2a22"/><circle cx="56" cy="44" r="4" fill="#fff"/><circle cx="44" cy="56" r="2" fill="#fff" opacity=".7"/><path d="M20 28l5 8M40 18l2 9M61 18l-2 9M80 28l-5 8" ${LN('#6b5a50',3)}/>`,BG.o),
'くつ':pic(`<ellipse cx="50" cy="88" rx="40" ry="4" fill="#8fb8cf" opacity=".4"/><path d="M12 42c10 6 20 6 26-6l22 20c8 7 28 4 28 20v4H12z" ${O(...C.R)}/><path d="M58 52c10 8 30 6 30 24v4H66c2-12-2-22-8-28z" fill="#ec8f9c" opacity=".8"/><path d="M12 76h76v8a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" ${O(...C.W)}/>
 <path d="M70 66c8 0 16 4 18 10H66z" ${O(...C.W,1.6)}/><path d="M42 44l-7 8M50 51l-7 8M58 57l-6 7" ${LN('#fffaf4',3.4)}/>`,BG.b),
'りんご':pic(`<path d="M50 34c-18-14-38 0-34 24 3 20 20 36 34 28 14 8 31-8 34-28 4-24-16-38-34-24z" fill="#f2878f"/><path d="M66 30c16 2 22 16 18 30-3 18-18 32-30 28 20-12 24-40 12-58z" fill="#e2727c" opacity=".8"/><path d="M50 34c-18-14-38 0-34 24 3 20 20 36 34 28 14 8 31-8 34-28 4-24-16-38-34-24z" ${LN('#d0686f')}/>
 <path d="M50 36q-2-12 5-22" ${LN('#9a6b45',4)}/><path d="M56 24q10-14 24-8-6 14-24 8z" ${O(...C.G)}/><path d="M58 23q10-4 18-6" ${LN('#7fb365',1.4)}/><ellipse cx="31" cy="48" rx="5" ry="8" fill="#fff" opacity=".55" transform="rotate(30 31 48)"/>`),
'みず':pic(`<path d="M29 40q10-7 21 0t21 0l-5 44H34z" fill="#8fd0ef"/><path d="M26 16h48l-7 72H33z" fill="#fff" opacity=".35"/><path d="M26 16h48l-7 72H33z" ${LN('#8cbfd8',2.4)}/><path d="M29 40q10-7 21 0t21 0" ${LN('#6fb0d6',1.8)}/>
 <path d="M38 50l3 26" ${LN('#fff',4)}/><g ${O('#e8f6fd','#9fd2ee',1.2)}><circle cx="56" cy="60" r="2.6"/><circle cx="50" cy="72" r="2"/><circle cx="60" cy="74" r="1.6"/></g>`,BG.b),
'ボール':pic(`<ellipse cx="50" cy="89" rx="26" ry="5" fill="#d9b45a" opacity=".45"/><circle cx="50" cy="50" r="35" ${O(...C.W)}/><path d="M50 15a35 35 0 0 1 33 24L50 50zM83 62a35 35 0 0 1-33 23V50zM17 62a35 35 0 0 1 0-24l33 12z" ${O('#f2878f','#d0686f',1.6)}/><circle cx="50" cy="50" r="6" ${O(...C.B,1.6)}/><path d="M28 26q8-8 18-10" ${LN('#fff',3.4)}/>`)
};
function kid(st){ // 0 아기 1 유치원생 2 초등학생. 바닥 중앙이 (0,0)
 if(!st){ // 아기: 방석 위에 앉아 두 팔을 들고 웃는 모습. 테두리는 같은 색 계열, 오른쪽에 옅은 그림자
  const o=(f,l,w=2.2)=>`fill="${f}" stroke="${l}" stroke-width="${w}" stroke-linejoin="round"`,ln=(l,w=2.2)=>`fill="none" stroke="${l}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const R='#f8bccb',RS='#efa5b8',RL='#dc8ea2',K='#ffdec6',KS='#f8cbad',KL='#e5ad89';
  const body='M-40-4C-50-46-30-80 0-80S50-46 40-4Q0 6-40-4z',head='M0-156c26 0 43 17 43 40s-17 39-43 39-43-16-43-39 17-40 43-40z';
  const arm=s=>`<path d="M${s*24}-70q${s*22}-4 ${s*32}-28" stroke="${RL}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M${s*24}-70q${s*22}-4 ${s*32}-28" stroke="${s>0?RS:R}" stroke-width="15.6" fill="none" stroke-linecap="round"/>
   <circle cx="${s*58}" cy="-100" r="10.5" ${o(K,KL)}/><circle cx="${s*49}" cy="-96" r="4.2" ${o(K,KL,1.8)}/><path d="M${s*53}-106q${s*5}-2 ${s*9} 1" ${ln(KL,1.5)}/>`;
  const leg=s=>`<ellipse cx="${s*24}" cy="-10" rx="21" ry="13" ${o(s>0?RS:R,RL)}/><ellipse cx="${s*38}" cy="-10" rx="9" ry="11.5" ${o(K,KL)}/><path d="M${s*35}-17q${s*3}-2 ${s*6} 0" ${ln(KL,1.4)}/>`;
  return `<g filter="url(#rough)"><ellipse cy="2" rx="62" ry="8" fill="#6b4632" opacity=".13"/>
  <path d="${body}" fill="${R}"/><path d="M12-79c26 6 38 36 28 75q-10 4-20 4 14-40-8-79z" fill="${RS}"/><path d="${body}" ${ln(RL)}/>
  <path d="M-15-78q15 14 30 0" fill="#fff" stroke="${RL}" stroke-width="2"/>
  <path d="M0-36c-9-6-11-12-7-15 3-2 5-1 7 2 2-3 4-4 7-2 4 3 2 9-7 15z" fill="#fff5f7" stroke="${RL}" stroke-width="1.8" stroke-linejoin="round"/>
  ${leg(-1)}${leg(1)}${arm(-1)}${arm(1)}
  <circle cx="-42" cy="-112" r="8.5" ${o(K,KL)}/><circle cx="42" cy="-112" r="8.5" ${o(KS,KL)}/>
  <path d="${head}" fill="${K}"/><path d="M14-153c24 8 34 30 26 52-6 16-20 24-36 24 26-14 34-50 10-76z" fill="${KS}" opacity=".8"/><path d="${head}" ${ln(KL)}/>
  <ellipse cx="-18" cy="-142" rx="9" ry="4.5" fill="#fff" opacity=".55" transform="rotate(-20 -18 -142)"/>
  <path d="M-4-155q-4-13 8-14 10 1 5 10-4 4-8 1" ${ln('#5a3a2c',3.4)}/><path d="M-16-152q3-6 8-4M13-153q5-3 9 2" ${ln('#5a3a2c',2.4)}/>
  <path d="M-23-129q6-3 11 0M12-129q6-3 11 0" ${ln('#d9a982',2)}/>
  <path d="M-24-115q7-9 14 0M10-115q7-9 14 0" ${ln('#3b2a22',3.6)}/>
  <ellipse cx="-28" cy="-102" rx="10" ry="6" fill="#f7928f" opacity=".5"/><ellipse cx="28" cy="-102" rx="10" ry="6" fill="#f7928f" opacity=".5"/>
  <circle cy="-106" r="1.9" fill="#e58b80"/>
  <path d="M-11-99q11 17 22 0z" fill="#c74b5a" stroke="#a83a48" stroke-width="1.6" stroke-linejoin="round"/><path d="M-5-92q5-4 10 0q-5 4-10 0z" fill="#f28c98"/>
  <path d="M42-150l6-9M54-142l9-6M60-128l10-2" ${ln('#ffa24a',3.6)}/><path d="M-42-150l-6-9M-54-142l-9-6M-60-128l-10-2" ${ln('#ffa24a',3.6)}/></g>`;
 }
 // 유치원생(1)과 초등학생(2): 서서 오른손을 흔드는 모습. 키 약 156
 const {K,KS,KL}=C,o=O,ln=LN,one=st==1;
 const top=one?['#9fd2ee','#86c2e4','#6fb0d6']:['#fffaf4','#efe6dc','#d6c8ba']; // 상의 [색, 그림자, 테두리]
 const shoe=one?C.P:['#8fa3c9','#6f84ad'];
 const head='M0-142c22 0 36 14 36 34s-14 34-36 34-36-14-36-34 14-34 36-34z';
 const leg=x=>`<path d="M${x}-36v28" ${ln(KL,13)}/><path d="M${x}-36v28" ${ln(K,9.4)}/><rect x="${x-6}" y="-18" width="12" height="11" rx="3" ${o(...C.W,1.6)}/>`;
 const torso=one?`<path d="M-22-78h44l10 46q-32 6-64 0z" fill="${top[0]}"/><path d="M10-78h12l10 46q-8 2-16 2 4-24-6-48z" fill="${top[1]}"/><path d="M-22-78h44l10 46q-32 6-64 0z" ${ln(top[2])}/>
   <path d="M-14-78q14 13 28 0z" ${o(...C.W,1.6)}/><path d="M-20-52h14v10q-7 4-14 0z" ${o('#fffaf4','#c9dbe6',1.4)}/><path d="M10-64l-3-5 3 2 3-2-3 5z" ${o('#f5a3ae','#d87f8c',1.2)}/>
   <path d="M-20-76L22-44" ${ln(C.Y[1],5.4)}/><path d="M-20-76L22-44" ${ln(C.Y[0],3.2)}/><path d="M12-48h24v16q-12 6-24 0z" ${o(...C.Y)}/><path d="M12-42h24" ${ln(C.Y[1],1.6)}/>`
  :`<path d="M-22-78h44l4 42h-52z" fill="${top[0]}"/><path d="M8-78h14l4 42H14c4-14 2-30-6-42z" fill="${top[1]}"/><path d="M-22-78h44l4 42h-52z" ${ln(top[2])}/>
   <path d="M-10-78l10 9 10-9" ${ln(top[2],1.8)}/><path d="M-16-78v40M16-78v40" ${ln('#c95c68',8.6)}/><path d="M-16-78v40M16-78v40" ${ln('#ef8a8f',5.8)}/><rect x="-6" y="-64" width="11" height="7" rx="1.5" ${o('#fffaf4','#d9cbbd',1.2)}/><path d="M-4-61h7" ${ln('#e3b443',1.4)}/>`;
 const hat=one?`<path d="M-30-122c0-32 60-32 60 0z" fill="${C.Y[0]}"/><path d="M6-145c14 4 24 12 24 23H18c0-10-4-18-12-23z" fill="#f5c94f"/><path d="M-30-122c0-32 60-32 60 0z" ${ln(C.Y[1])}/><path d="M-43-118q43-15 86 0q-43 9-86 0z" ${o(...C.Y)}/><path d="M-30-124h60" ${ln('#f2bf3f',3)}/>`
  :`<ellipse cy="-120" rx="46" ry="8" ${o(...C.Y)}/><path d="M-31-121c0-36 62-36 62 0z" fill="${C.Y[0]}"/><path d="M8-148c14 4 23 14 23 27H18c0-12-4-21-10-27z" fill="#f5c94f"/><path d="M-31-121c0-36 62-36 62 0z" ${ln(C.Y[1])}/><circle cy="-150" r="3" ${o(...C.Y,1.4)}/><path d="M-34-116q-6 18 14 26" ${ln(C.Y[1],1.4)}/>`;
 return `<g filter="url(#rough)"><ellipse cy="2" rx="46" ry="7" fill="#6b4632" opacity=".13"/>
 ${one?'':`<rect x="-36" y="-84" width="72" height="58" rx="12" ${o('#ef8a8f','#c95c68')}/><path d="M18-84h6q12 0 12 12v34q0 12-12 12h-6z" fill="#e2737f"/>`}
 ${leg(-11)}${leg(11)}<path d="M-25-1q0-10 13-10h7v11z" ${o(...shoe)}/><path d="M25-1q0-10-13-10h-7v11z" ${o(...shoe)}/>
 <path d="M-21-42h42l2 14h-20l-1-5-1 5h-20z" ${o(...C.N)}/>
 ${torso}
 <path d="M-20-72q-8 12-11 28" ${ln(top[2],13.5)}/><path d="M-20-72q-8 12-11 28" ${ln(top[0],9.8)}/><circle cx="-31" cy="-40" r="6.5" ${o(K,KL)}/>
 <path d="M20-72q22-4 30-34" ${ln(top[2],13.5)}/><path d="M20-72q22-4 30-34" ${ln(top[1],9.8)}/><circle cx="51" cy="-111" r="7.4" ${o(K,KL)}/><path d="M45-114q-3-5 1-8" ${ln(KL,1.4)}/>
 <path d="M63-118q6 6 0 14M69-126q9 11 0 24" ${ln("#f9b45a",2.8)}/>
 <circle cx="-36" cy="-104" r="7" ${o(K,KL)}/><circle cx="36" cy="-104" r="7" ${o(KS,KL)}/>
 <path d="${head}" fill="${K}"/><path d="M12-139c22 8 30 30 22 48-6 12-18 18-30 17 22-14 26-46 8-65z" fill="${KS}" opacity=".8"/><path d="${head}" ${ln(KL)}/>
 <path d="M-37-100c-3-28 10-44 37-44s40 16 37 44c-3-8-6-14-10-17-8 6-20 5-27-1-8 6-20 7-27 1-4 3-7 9-10 17z" ${o(C.H,C.HL)}/><path d="M-22-130l-2 9M0-134v9M22-130l2 9" ${ln(C.HH,2.4)}/>
 <path d="M-20-112q5-3 10 0M10-112q5-3 10 0" ${ln(C.H,2)}/>${dots(-13,13,-103,3.2)}${blush(-23,23,-92,6)}${nose(0,-97)}${openMouth(0,-92,7)}
 ${hat}<path d="M-44-138l-6-8M-52-126l-9-4M-54-112l-10-1" ${ln('#ffa24a',3)}/></g>`;
}
function scene(st){
 const wrap=(b,k)=>`<svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${['집 다다미방의 아기','유치원 마당의 아이','벚꽃 핀 학교 앞의 초등학생'][st]}"><defs><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .3 0 0 0 0 .18 0 0 0 -1.1 .62"/></filter><pattern id="tw" width="9" height="6" patternUnits="userSpaceOnUse"><path d="M0 5h9" stroke="#d3d892" stroke-width="1.2"/></pattern></defs>${b}<g transform="translate(400 392) scale(${k})">${kid(st)}</g><rect width="800" height="420" filter="url(#grain)" opacity=".5" pointer-events="none"/></svg>`;
 if(st==0){ // 다다미방: 부드러운 파스텔, 같은 색 계열의 테두리
  const L=(x1,y1,x2,y2,c,w)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const star=(x,y,r,f='#ffd45c',l='#f0b43c')=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0-10L2.9-3.1 10.5-3.1 4.4 1.6 6.7 9 0 4.6-6.7 9-4.4 1.6-10.5-3.1-2.9-3.1z" fill="${f}" stroke="${l}" stroke-width="1.2" stroke-linejoin="round"/>`;
  const sh=(x,y,rx)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx*.22}" fill="#7a6a2a" opacity=".13"/>`;
  // 천장에 매단 아기 모빌(살짝 흔들림)
  const mob=`<g class="mob" filter="url(#rough)">${L(262,20,262,92,'#c9a074',2)}<path d="M218 96q44-12 88 0" stroke="#c9a074" stroke-width="3" fill="none" stroke-linecap="round"/>
   ${L(222,95,222,116,'#c9a074',1.6)}${L(262,92,262,128,'#c9a074',1.6)}${L(302,95,302,112,'#c9a074',1.6)}${star(222,126,1.1)}
   <path d="M256 128a13 13 0 1 0 14 18 10 10 0 1 1-14-18z" fill="#bfe0f2" stroke="#86bddb" stroke-width="2" stroke-linejoin="round"/>
   <path d="M290 124q0-8 8-7 3-6 10-3 8-1 8 7 5 2 2 8h-26q-6-1-2-5z" fill="#fbd0da" stroke="#e3a0b2" stroke-width="2" stroke-linejoin="round"/></g>`;
  return wrap(`<defs><radialGradient id="vig" cx=".5" cy=".55" r=".75"><stop offset=".6" stop-color="#a0703c" stop-opacity="0"/><stop offset="1" stop-color="#a0703c" stop-opacity=".16"/></radialGradient>
  <linearGradient id="fs" x2="0" y2="1"><stop stop-color="#6d6a2a" stop-opacity=".16"/><stop offset="1" stop-color="#6d6a2a" stop-opacity="0"/></linearGradient></defs>
  <g filter="url(#rough)"><rect width="800" height="420" fill="#f9efdd"/>
  <rect y="-4" width="800" height="26" fill="#d8b48b" stroke="#bf956a" stroke-width="3"/><rect y="62" width="800" height="13" fill="#e2c29c" stroke="#c9a074" stroke-width="2.5"/>
  <rect x="140" y="24" width="196" height="36" fill="#ecd6b4" stroke="#c99d70" stroke-width="3"/><path d="M160 46q10-14 24-6 10-12 26-2 14-8 22 4M246 40q12-12 26-2 12-10 26 0 10-4 18 6" stroke="#fff6e6" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="140" y="88" width="196" height="214" fill="#fffaf1" stroke="#c99d70" stroke-width="7"/>
  <g>${[189,287].map(x=>L(x,90,x,300,'#e6caa3',3)).join('')}${[142,196,250].map(y=>L(142,y,334,y,'#e6caa3',3)).join('')}</g>
  ${L(238,88,238,302,'#c99d70',5)}<rect x="222" y="190" width="8" height="22" rx="3" fill="#e2c29c" stroke="#c99d70" stroke-width="1.5"/><rect x="246" y="190" width="8" height="22" rx="3" fill="#e2c29c" stroke="#c99d70" stroke-width="1.5"/>
  <rect x="470" y="88" width="190" height="214" fill="#f2e2c8" stroke="#c99d70" stroke-width="5"/>
  <rect x="534" y="104" width="62" height="134" fill="#fffdf6" stroke="#d9c3a3" stroke-width="2.5"/>${L(528,104,602,104,'#9a6b45',6)}${L(528,238,602,238,'#9a6b45',6)}${L(565,96,565,104,'#9a6b45',2)}
  <path d="M542 214q14-30 26-14 10-16 22 14z" fill="#b8dba0" stroke="#90bb78" stroke-width="2"/><circle cx="566" cy="150" r="13" fill="#f7a0a0" stroke="#e07c7c" stroke-width="2"/>
  <path d="M520 290q0-34 25-34t25 34z" fill="#a9d4ea" stroke="#7fb5d2" stroke-width="2.5"/><path d="M545 256q-4-26 8-38M545 256q10-22 26-26" stroke="#90bb78" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="553" cy="216" r="6" fill="#fbd0da" stroke="#e3a0b2" stroke-width="1.6"/><circle cx="572" cy="229" r="5" fill="#fbd0da" stroke="#e3a0b2" stroke-width="1.6"/>
  <rect x="466" y="286" width="198" height="14" fill="#d8b48b" stroke="#bf956a" stroke-width="2.5"/>
  <rect y="300" width="800" height="124" fill="#e3e6ab"/><rect y="306" width="800" height="118" fill="url(#tw)"/><path d="M146 307h184l-30 117H60z" fill="#fff" opacity=".3"/><rect y="306" width="800" height="22" fill="url(#fs)"/>
  <rect y="298" width="800" height="9" fill="#8faa6a" stroke="#76925a" stroke-width="2"/>
  <g>${L(250,307,120,424,'#c4cb86',5)}${L(550,307,680,424,'#c4cb86',5)}${L(0,360,800,360,'#c4cb86',5)}</g>
  <g>${[-1,1].map(s=>[1,2,3].map(i=>L(400+s*i*36,307,400+s*i*58,424,'#d5da98',2)).join('')).join('')}</g>
  ${sh(400,414,140)}<path d="M292 376q108-12 216 0 22 14 28 34-136 16-272 0 6-20 28-34z" fill="#ffe1a0" stroke="#e3b45c" stroke-width="3" stroke-linejoin="round"/><path d="M300 384q100-10 200 0 16 10 22 22-122 13-244 0 6-12 22-22z" fill="none" stroke="#f3c97a" stroke-width="2" stroke-dasharray="7 6"/>
  ${[[292,376],[508,376],[264,410],[536,410]].map(([x,y])=>`<path d="M${x} ${y}l${x<400?-7:7} -4" stroke="#e98a6a" stroke-width="4" stroke-linecap="round"/>`).join('')}
  ${sh(222,392,48)}<g transform="translate(212 372)"><rect x="-30" y="-30" width="40" height="40" rx="6" fill="#ffe486" stroke="#e4bf4f" stroke-width="2.5"/><rect x="6" y="-16" width="34" height="34" rx="6" fill="#a9d8f0" stroke="#78b6d8" stroke-width="2.5"/><text x="-10" y="-1" font-family="Klee One,serif" font-size="27" font-weight="600" fill="#c98f1f" text-anchor="middle">あ</text><text x="23" y="10" font-family="Klee One,serif" font-size="23" font-weight="600" fill="#4a8db5" text-anchor="middle">い</text></g>
  ${sh(616,370,28)}<g transform="translate(616 345) scale(.9)"><circle r="25" fill="#fff" stroke="#d9cbbd" stroke-width="2.5"/><path d="M-25 0a25 25 0 0 1 50 0z" fill="#f7b9c6" stroke="#de8fa1" stroke-width="2.5"/><path d="M-25 0h50" stroke="#d9cbbd" stroke-width="2.5"/><circle r="7" fill="#ffe486" stroke="#e4bf4f" stroke-width="2"/></g>
  ${sh(600,404,34)}<g transform="translate(584 398) rotate(-72)"><rect x="-4" y="-2" width="8" height="34" rx="4" fill="#bfe0f2" stroke="#86bddb" stroke-width="2"/><circle cy="-14" r="15" fill="#fff4c4" stroke="#e4bf4f" stroke-width="2.4"/><path d="M-15-14h30" stroke="#f7b9c6" stroke-width="5"/><circle cy="34" r="6" fill="#f7b9c6" stroke="#de8fa1" stroke-width="2"/></g>
  ${star(300,200,1.25)}${star(508,186,1)}${star(266,262,.7,'#fbd0da','#e3a0b2')}${star(536,252,.7,'#bfe0f2','#86bddb')}
  <rect width="800" height="420" fill="url(#vig)"/></g>${mob}`,1.2);
 }
 const star=(x,y,r,f='#ffd45c',l='#f0b43c')=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0-10L2.9-3.1 10.5-3.1 4.4 1.6 6.7 9 0 4.6-6.7 9-4.4 1.6-10.5-3.1-2.9-3.1z" fill="${f}" stroke="${l}" stroke-width="1.2" stroke-linejoin="round"/>`;
 const cloud=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-34 12q-14 0-12-12 2-10 14-8 4-16 22-13 12-12 28-2 16-2 16 13 12 2 8 14z" ${O('#fff','#cfe3ec',1.6)}/>`;
 const sh=(x,y,rx)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx*.2}" fill="#7a6a2a" opacity=".13"/>`;
 const sky=(id,a,b)=>`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="420" fill="url(#${id})"/>`;
 if(st==1){ // 유치원 마당
  const tulip=(x,y,c)=>`<path d="M${x} ${y}v18" ${LN('#7fb365',2.6)}/><path d="M${x} ${y+14}q-8-2-10-8 8 0 10 6" ${O(...C.G,1.4)}/><path d="M${x-7} ${y-10}l3 4 4-6 4 6 3-4v8q-7 7-14 0z" ${O(...c,1.6)}/>`;
  return wrap(`${sky('sk1','#bfe6f7','#f0faf9')}<g filter="url(#rough)"><circle cx="604" cy="64" r="52" fill="#fff6c8" opacity=".55"/><circle cx="604" cy="64" r="32" ${O('#ffe38a','#f2c75a',2.4)}/>
  ${cloud(200,70,1.3)}${cloud(470,46,1)}${cloud(720,110,1.1)}
  <path d="M0 250q120-50 250-20t280-10 270 20v80H0z" ${O('#d2ebb8','#b6d89a',2)}/>
  <path d="M150 160h210v150H150z" fill="#fff4d6"/><path d="M300 160h60v150h-60z" fill="#fbe8bf"/><path d="M150 160h210v150H150z" ${LN('#e3c98f',2.4)}/>
  <path d="M132 166l42-46h164l42 46z" ${O('#f7a98b','#d98870',2.4)}/><path d="M300 120h38l42 46h-44z" fill="#ef9677"/><circle cx="256" cy="140" r="14" ${O('#fffaf4','#d9b48b',2)}/><path d="M256 140v-8M256 140h6" ${LN('#8a6a50',2)}/>
  ${[[170,190],[250,190]].map(([x,y])=>`<rect x="${x}" y="${y}" width="60" height="46" rx="4" ${O('#d3ecf8','#9fc9de',2.4)}/><path d="M${x+2} ${y+2}q12 22 2 42M${x+58} ${y+2}q-12 22-2 42" ${O('#fbd0da','#e3a0b2',1.6)}/>`).join('')}
  <path d="M322 250h30v60h-30z" ${O('#a9d4ea','#7fb5d2',2)}/>
  <rect y="298" width="800" height="18" fill="#bfe09f"/><rect y="312" width="800" height="110" fill="#f6e1b6"/><path d="M0 312q200 10 400 0t400 2" ${LN('#a9d68c',4)}/>
  <g fill="#ecd29e">${[[60,350],[190,400],[330,340],[470,410],[560,346],[720,380],[260,372],[640,404]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g>
  ${tulip(168,286,C.R)}${tulip(196,290,C.Y)}${tulip(224,286,C.P)}${tulip(252,290,C.R)}${tulip(280,286,C.Y)}
  <g transform="translate(470 150)"><path d="M0 0v166M46 0v166" ${LN('#6fb0d6',8)}/><path d="M0 34h46M0 74h46M0 114h46" ${LN('#8fc3e3',6)}/><path d="M42-2c60 10 64 120 150 158v16C92 156 86 58 42 36z" ${O(...C.Y,2.4)}/><path d="M44 8c50 12 58 112 140 150" ${LN('#fff0b0',3)}/></g>
  ${sh(600,398,82)}<ellipse cx="600" cy="390" rx="78" ry="20" ${O('#f2d29a','#d9b276',2.4)}/><path d="M560 386l18-26 18 26z" ${O('#f9e3b8','#e2c48e',1.6)}/><g transform="translate(626 380)"><path d="M-10-14h20l-3 16h-14z" ${O(...C.R,1.6)}/><path d="M-8-14q8-12 16 0" ${LN(C.R[1],1.6)}/></g>
  ${star(322,206,1.1)}</g>`,1.12);
 }
 const tree=(x,s)=>{ // 벚나무: 크기와 색이 다른 꽃송이를 겹친다
  const big=[[-62,150,40],[-20,120,46],[30,96,44],[72,132,38],[-48,92,36],[8,62,40],[56,74,32],[-80,196,30],[90,178,30],[-30,180,38],[30,170,40]];
  const lite=[[-66,138,20],[-24,104,24],[26,80,22],[4,48,20],[70,118,18],[-50,80,16]];
  return `<g transform="translate(${x} 0)"><path d="M-12 420q8-140-6-240h22q-6 110 14 240z" ${O('#c49a7c','#9c7458',2.4)}/><path d="M0 220q-30-30-56-36M2 196q28-28 52-30M-2 250q-24-10-40-8" ${LN('#9c7458',7)}/>
   ${big.map(([dx,y,r])=>`<circle cx="${dx*s}" cy="${y}" r="${r}" ${O('#f9c2d2','#eaa0b8',2.2)}/>`).join('')}
   ${big.map(([dx,y,r])=>`<circle cx="${dx*s}" cy="${y}" r="${r-3}" fill="#f9c2d2"/>`).join('')}
   ${lite.map(([dx,y,r])=>`<circle cx="${dx*s}" cy="${y}" r="${r}" fill="#fde2ea"/>`).join('')}
   ${[[-40,140],[10,110],[50,150],[-10,190],[-70,170],[40,60]].map(([dx,y])=>`<circle cx="${dx*s}" cy="${y}" r="4" fill="#f290ad"/>`).join('')}</g>`;
 };
 return wrap(`${sky('sk2','#c4e7f8','#f3fbfb')}<g filter="url(#rough)">${cloud(540,52,1)}${cloud(250,40,.8)}
  <path d="M0 260q200-40 400-20t400 0v100H0z" ${O('#d2ebb8','#b6d89a',2)}/>
  <path d="M206 140h388v170H206z" fill="#fffaf4"/><path d="M490 140h104v170H490z" fill="#f2e9e0"/><path d="M206 140h388v170H206z" ${LN('#d9cbbd',2.4)}/><path d="M196 128h408v14H196z" ${O('#d8ccc0','#bfb0a2',2)}/>
  <path d="M366 82h68v58h-68z" ${O('#fff6e4','#d9c3a3',2.4)}/><path d="M358 72h84v14h-84z" ${O('#f2878f','#d0686f',2)}/><circle cx="400" cy="112" r="17" ${O('#fffaf4','#d9b48b',2.4)}/><path d="M400 112v-10M400 112h8" ${LN('#8a6a50',2.2)}/>
  <g>${[224,272,320,446,494,542].map(x=>[160,208,256].map(y=>`<rect x="${x}" y="${y}" width="34" height="30" rx="3" ${O('#cfe9f7','#9fc9de',2)}/><path d="M${x+4} ${y+6}l8-4" ${LN('#fff',2)}/>`).join('')).join('')}</g>
  <path d="M374 236h52v74h-52z" ${O('#9cc3e0','#6f9fc4',2.4)}/><path d="M400 236v74" ${LN('#6f9fc4',2)}/>
  <rect y="306" width="800" height="116" fill="#c6e4a6"/><path d="M330 310h140l90 112H240z" ${O('#f1e3c6','#dcc79e',2)}/>
  ${tree(150,1)}${tree(650,-1)}
  <g fill="#fbc9d6">${[[300,60],[330,190],[560,110],[600,230],[260,330],[540,350],[480,60],[290,392],[620,392],[700,300],[110,320]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="4.4" transform="rotate(${x%60} ${x} ${y})"/>`).join('')}</g></g>`,1.12);
}
function wxPic(i){ // 0 맑음 1 흐림 2 비 3 눈
 const bg=['#bfe6f7','#dbe3e8','#b9c8d4','#e3edf4'][i],cl=(c,l)=>`<path d="M14 36q-9 0-8-8 1-7 9-6 2-11 14-9 8-8 18-1 11-1 11 9 8 1 5 15z" ${O(c,l,1.6)}/>`;
 const b=i==0?`<circle cx="36" cy="30" r="17" fill="#fff6c8" opacity=".6"/><circle cx="36" cy="30" r="11" ${O('#ffe38a','#f2c75a',1.8)}/><path d="M36 10v-4M36 50v4M16 30h-4M56 30h4M22 16l-3-3M50 16l3-3M22 44l-3 3M50 44l3 3" ${LN('#f2c75a',2)}/>`
  :i==1?cl('#fff','#c3ccd2')+`<g transform="translate(18 10) scale(.6)">${cl('#f4f6f8','#c3ccd2')}</g>`
  :i==2?cl('#eef1f4','#aab6c0')+`<path d="M22 44q-2 4 0 6 2-2 0-6zM36 46q-2 4 0 6 2-2 0-6zM50 44q-2 4 0 6 2-2 0-6z" ${O('#8fd0ef','#6fb0d6',1.2)}/>`
  :cl('#fff','#c3ccd2')+`<g ${O('#fff','#b9cbd8',1)}><circle cx="20" cy="46" r="2.6"/><circle cx="34" cy="50" r="2.6"/><circle cx="50" cy="45" r="2.6"/><circle cx="28" cy="40" r="2"/></g>`;
 return `<svg viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" fill="${bg}"/><g filter="url(#rough-s)">${b}<path d="M0 60q36-8 72 0v12H0z" ${O(i==3?'#fff':C.G[0],i==3?'#c9d8e2':C.G[1],1.4)}/></g></svg>`;
}
