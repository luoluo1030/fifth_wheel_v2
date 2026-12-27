function tripMark(i){
 const paper='#fff1ce', gold='#e0a144';
 const ink=['#215f59','#583f70','#275981','#9a4325','#913446','#79432a'][i]||'#79432a';
 const disc=(x,y,r,c=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/>`;
 const sparkle=(x,y,s,c=ink)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8Z" stroke="none" fill="${c}"/>`;
 const opposite=shape=>shape+'<g transform="translate(120 0) scale(-1 1)">'+shape+'</g>';
 const wreath=Array.from({length:4},(_,j)=>`<g transform="rotate(${90*j} 60 60)">
 <path d="M23 30Q27 25 31 22M89 22Q93 25 97 30" stroke-width="2.6"/>
 ${disc(35,19.6,1.7)}${disc(85,19.6,1.7)}
 <path d="M47 14.1Q60 10.4 73 14.1" stroke-width="1.4" stroke="${gold}"/></g>`).join('');
 let icon;
 switch(i){
 case 0:
  icon=`<path d="M34 32H81L90 41V84H30V36Z" fill="${gold}" stroke-width="3.6"/>
  <path d="M34 29H80L88 37V80H30V33Z" fill="${paper}" stroke-width="3.6"/>
  <path d="M39 30V39H76V30" fill="${ink}"/>
  <path d="M45 34H70" stroke="${paper}" stroke-width="2" stroke-dasharray="2 4"/>
  <rect x="36" y="45" width="46" height="28" rx="3" fill="${ink}"/>
  <path d="M40 79V90H78V79Z" fill="${ink}"/>
  <path d="M44 83V87M50 83V87M56 83V87M62 83V87M68 83V87M74 83V87" stroke="${gold}" stroke-width="3.1"/>
  ${[49,69].map((x,j)=>`<g transform="translate(${x} 48)" stroke="none" fill="${j?gold:paper}">
   <path d="M-4 0H4V2H6V9H4V12H-4V10H-6V2H-4ZM-4 14H4V16H8V22H-8V16H-4Z"/>
   <path d="M-4 4H-2V8H-4ZM2 4H4V8H2Z" fill="${ink}"/></g>`).join('')}
  ${sparkle(20,55,.87)}${sparkle(99,56,.92)}${sparkle(59,98,.68)}${disc(59,21,3,gold)}`;
  break;
 case 1:
  icon=`<circle cx="58" cy="60" r="35" fill="${ink}" stroke-width="2.5"/>
  <g stroke="${paper}" stroke-width="1.7"><path d="M28 59A30 30 0 0 1 55 30M33 57A25 25 0 0 1 53 35M38 56A20 20 0 0 1 54 40M60 90A30 30 0 0 0 88 62M62 85A25 25 0 0 0 83 64M62 80A20 20 0 0 0 78 64"/>
  <path d="M33 70L45 65M37 76L46 69M82 47L72 53" opacity=".5"/></g>
  ${disc(58,60,16.5,paper)}
  <path d="M59 47A13 13 0 1 0 71 65A13 13 0 0 1 59 47Z" fill="${gold}" stroke-width="2.2"/>
  ${sparkle(65,55,.78)}${disc(58,60,1.9)}
  <path d="M92 37V65L81 77" stroke="${paper}" stroke-width="7"/>
  <path d="M92 37V65L81 77" stroke-width="3.7"/>
  <path d="M84 68L89 73L80 83L74 77Z" fill="${gold}" stroke-width="2.5"/>
  ${disc(92,37,7)}${disc(92,37,3.3,gold)}${sparkle(78,24,.82)}${sparkle(31,90,.8)}${disc(24,82,2,gold)}`;
  break;
 case 2:
  icon=`<path d="M28 64Q44 60 60 71Q76 60 92 64V87Q73 83 60 92Q47 83 28 87Z" fill="${gold}" stroke-width="3.4"/>
  ${opposite(`<path d="M60 69Q49 61 33 60V81Q49 81 60 88Z" fill="${paper}" stroke-width="3.1"/>
    <path d="M39 68L53 72M39 74L50 77" stroke-width="2.1"/>`)}
  <path d="M66 68L76 65V95L71 90L66 96Z" fill="${gold}" stroke-width="2.7"/>
  <path d="M29 41L86 26L69 60L55 53L45 58L44 49Z" fill="${paper}" stroke-width="3.4"/>
  <path d="M45 58L44 49L84 27L52 51Z" fill="${gold}" stroke-width="2.4"/>
  <path d="M52 51L55 53M23 57L34 51M35 57L38 55" stroke-width="2.5"/>
  ${sparkle(49,24,.96)}${sparkle(90,48,1)}${disc(59,25,1.9,gold)}`;
  break;
 case 3:
  icon=`<path d="M40 61Q31 55 34 43L34 25L49 34Q60 30 71 34L86 25V43Q89 55 80 61Q60 72 40 61Z" fill="#f3b44d" stroke-width="3.7"/>
  ${opposite(`<path d="M38 31L45 36L38 40Z" fill="${ink}" stroke="none"/>
   <path d="M47 46V50M40 51L28 49M40 55L29 58" stroke-width="3.1"/>`)}
  <path d="M53 34L54 39M60 33V40M67 34L66 39" stroke-width="3.4"/>
  <ellipse cx="60" cy="56" rx="13" ry="8" stroke="none" fill="${paper}"/>
  <path d="M57 51H63L60 54ZM60 54Q58 60 53 56M60 54Q62 60 67 56" stroke-width="2.6"/>
  <path d="M40 63H80Q89 63 92 80C95 94 84 95 76 82H44C36 95 25 94 28 80Q31 63 40 63Z" fill="${ink}" stroke-width="3.4"/>
  <path d="M36 74H48M42 68V80" stroke="${paper}" stroke-width="4"/>
  ${disc(77,76,3.5,paper)}${disc(84,70,3.5,gold)}
  <path d="M55 77H58M62 77H65" stroke="${paper}" stroke-width="2.3"/>
  ${opposite(`<rect x="47" y="59" width="10" height="9" rx="4.5" fill="${paper}" stroke-width="2.5"/>`)}
  ${sparkle(60,23,.9)}${sparkle(60,93,1.05)}${sparkle(21,63,.6)}${sparkle(99,63,.6)}`;
  break;
 case 4:
  icon=`${[-72,-36,0,36,72].map(a=>`<g transform="rotate(${a} 60 62)">
   ${disc(60,24,5.25)}<path d="M51 37Q52 31 60 31Q68 31 69 37Z" fill="${ink}" stroke="none"/></g>`).join('')}
  <rect x="46" y="41" width="28" height="36" rx="13" fill="${gold}" stroke-width="3.7"/>
  ${opposite('<path d="M47 52H54M47 59H54M47 66H54" stroke-width="3.6"/>')}
  <path d="M60 47V70" stroke="${paper}" stroke-width="3"/>
  <path d="M40 60V64A20 20 0 0 0 80 64V60M60 84V95M49 96H71" stroke-width="4.6"/>
  ${sparkle(29,74,1)}${sparkle(91,74,1)}${sparkle(39,86,.54)}${sparkle(81,86,.54)}`;
  break;
 default:
  icon=`<g transform="rotate(42 60 60)">
   <path d="M55 56H65V78H76V85H69V90H76V97H55Z" fill="${gold}" stroke-width="3.6"/>
   <path d="M60 65V91" stroke="${paper}" stroke-width="2.1"/>
   ${Array.from({length:8},(_,a)=>`<path transform="rotate(${a*45} 60 42)" d="M55 28L56 19H64L65 28Z" fill="${ink}" stroke-width="1.8"/>`).join('')}
   <circle cx="60" cy="42" r="17" fill="${gold}" stroke-width="4.6"/>
   <circle cx="60" cy="42" r="11.8" fill="${paper}" stroke-width="2.4"/>
   ${sparkle(60,42,1.07)}
   <path d="M52 65H68M52 70H68" stroke-width="3.2"/>
  </g>
  ${sparkle(35,38,1.35)}${sparkle(84,83,1.11)}${sparkle(24,55,.66)}${disc(46,27,2.2,gold)}${disc(70,93,2.1)}`;
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
 <circle cx="60" cy="60" r="58" stroke="${paper}" fill="${paper}" stroke-width="2"/>
 <circle cx="60" cy="60" r="55.6" stroke-width="4"/>
 <circle cx="60" cy="60" r="50.6" stroke-width="1.6"/>
 ${wreath}${icon}</svg>`
}
