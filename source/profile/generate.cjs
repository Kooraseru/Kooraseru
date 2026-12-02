// Render canvas-confetti trajectories into an SVG usable in GitHub Markdown.
// The vendor library is executed with a deterministic clock and recording canvas.
const fs = require('node:fs');
const generate = function(library,avatar){
 const width=800,height=240,ticks=150;let seed=4172;const math=Object.create(Math);math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const queue=[];const module={exports:{}};const win={};new Function("module","window","Math","setTimeout","clearTimeout","requestAnimationFrame","cancelAnimationFrame",library)(module,win,math,cb=>{queue.push(cb);return queue.length},()=>{},undefined,undefined);
 const colors=["#e6ae64","#ad94d5","#db858e","#a3b27d","#82aade"];const styles=[],shapes=[];
 for(let i=0;i<40;i++){const side=i%2;const color=colors[i%colors.length];let samples=[];const ctx={clearRect(){},beginPath(){},closePath(){},fill(){},ellipse(x,y,rx,ry,rotation){samples.push({x,y,rotation});}};const canvas={width,height,getContext:()=>ctx};const fire=module.exports.create(canvas,{resize:false,useWorker:false});fire({particleCount:1,angle:side?135:45,spread:45,startVelocity:19,decay:.945,gravity:.48,ticks,scalar:.7,shapes:["circle"],colors:[color],origin:{x:side?.955:.045,y:.9}});let n=0;while(queue.length&&n++<ticks+3)queue.shift()();if(samples.length!==ticks)throw Error(`Unexpected canvas-confetti sample count ${samples.length}`);const keys=samples.filter((_,j)=>j%10===0||j===samples.length-1).map(p=>{const j=samples.indexOf(p);return `${(100*j/(ticks-1)).toFixed(2)}%{transform:translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${(p.rotation*180/Math.PI).toFixed(1)}deg);opacity:${Math.min(1,(ticks-1-j)/25).toFixed(2)}}`}).join("");styles.push(`@keyframes p${i}{${keys}}`);const shape=i%3===0?`<circle r="2.5" fill="${color}"/>`:`<rect x="-2.3" y="-4" width="4.6" height="8" rx=".7" fill="${color}"/>`;shapes.push(`<g class="particle" style="animation:p${i} 2.5s linear ${(-((i*0.317)%2.5)).toFixed(3)}s infinite">${shape}</g>`);}
 const greetings=["welcome, my little superstars!","welcome back, my little hard-shelled hamburgers!","welcome back, my little ironclad waffle cones!","welcome back, my little meowing milkmaids!","welcome back, my candy hearts and paper flowers!","hello, my little rubber baby buggy bumpers!","congrats on finding my profile, my little cattywampus cucumbers!","hello, my little fortuitous fruitcakes!","welcome back, my skibidi sigmas!"];
 for(let i=greetings.length-1;i>0;i--){const j=Math.floor(math.random()*(i+1));[greetings[i],greetings[j]]=[greetings[j],greetings[i]];}
 const duration=greetings.length*5;
 const greetingMarkup=greetings.map((phrase,i)=>`<text class="greeting${i===0?' first':''}" style="animation-delay:${i*5-duration}s" x="400" y="143" font-size="${phrase.length>55?21:26}" font-weight="700" fill="#f4f4f5">${phrase}</text>`).join("\n ");
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="800" height="240" viewBox="0 0 800 240" role="img" aria-labelledby="title">
 <title id="title">kooraseru – rotating greetings and confetti</title>
 <!-- Particle trajectories sampled from canvas-confetti (https://github.com/catdad/canvas-confetti). -->
 <defs>
  <filter id="shadow" x="-10%" y="-25%" width="120%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#000000" flood-opacity=".42"/></filter>
  <clipPath id="card"><rect x="13" y="10" width="774" height="214" rx="18"/></clipPath>
  <clipPath id="avatar"><circle cx="400" cy="70" r="36"/></clipPath>
 </defs>
 <style>
  ${styles.join("\n  ")}
  .greeting{opacity:0;animation:greeting ${duration}s linear infinite}
  @keyframes greeting{0%{opacity:0}${(0.25/duration*100).toFixed(4)}%{opacity:1}${(4.75/duration*100).toFixed(4)}%{opacity:1}${(5/duration*100).toFixed(4)}%,100%{opacity:0}}
  @media (prefers-reduced-motion:reduce){.particle,.greeting{display:none}.greeting.first{display:block;animation:none;opacity:1}}
  text{font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;text-anchor:middle}
 </style>
 <rect x="13" y="10" width="774" height="214" rx="18" fill="#1d1d20" stroke="#2b2b30" filter="url(#shadow)"/>
 <g clip-path="url(#card)" aria-hidden="true">${shapes.join("\n")}</g>
 <circle cx="400" cy="70" r="36" fill="#5b4140"/>
 <image x="364" y="34" width="72" height="72" xlink:href="data:image/webp;base64,${avatar}" clip-path="url(#avatar)"/>
 ${greetingMarkup}
 <text x="400" y="174" font-size="15" font-weight="500" fill="#b9b9bf">I'm kooraseru · computer science &amp; computer engineering student</text>
 <text x="400" y="197" font-size="13" fill="#9999a1">I make software. sometimes it even works.</text>
</svg>\n`;
};
const library = fs.readFileSync('source/website/shared/js/confetti.js','utf8');
const avatar = fs.readFileSync('content/images/confetti/kooraseru.webp').toString('base64');
fs.writeFileSync('content/images/profile/welcome.svg', generate(library, avatar));
