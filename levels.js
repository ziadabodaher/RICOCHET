/* RICOCHET V13 – reproducible authored motifs + progression rules. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RicoLevels=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const THEMES=[
 {name:'Crystal Ocean',bg:['#24466c','#080e24'],colors:[['#e1ffff','#17d7ef','#0876a8'],['#dbe6ff','#4882f8','#293393'],['#f1ddff','#b172f9','#6330a3'],['#ffd9f2','#ef54ad','#9b195c'],['#fff6bb','#fccc48','#b4791d'],['#d0ffe0','#42dca3','#137c67']]},
 {name:'Golden Desert',bg:['#624125','#140f20'],colors:[['#fff3c5','#f3b948','#ad6a19'],['#ffe0b6','#ef803d','#a43d22'],['#fff9e0','#f3d8a2','#8c6746'],['#ffdbdb','#f35d6b','#ad264d'],['#d5ffff','#48c7c5','#137b8e'],['#ffdcfb','#c283e6','#7c468f']]},
 {name:'Emerald Forest',bg:['#255548','#06191d'],colors:[['#deffda','#8be548','#287a35'],['#bffff1','#36dbb3','#087c73'],['#faffb5','#d4db3a','#7b9c19'],['#c4f4ff','#44b6ed','#176c9e'],['#ffe9ab','#f5be52','#a16d20'],['#ffd6e8','#e66aa3','#963766']]},
 {name:'Purple Galaxy',bg:['#56346f','#100d25'],colors:[['#f6d9ff','#ba75f5','#6a2ab8'],['#ffcfeb','#ed50a2','#8c2567'],['#dcdaff','#8e81f8','#4144a1'],['#bcfaff','#53d3ea','#217d9c'],['#fff2c4','#eeb95b','#976221'],['#d6ffde','#5adb8b','#2a9257']]},
 {name:'Ruby Night',bg:['#652940','#190b1c'],colors:[['#ffe0e8','#f25177','#a51245'],['#ffdfb9','#ff8f40','#b14d1d'],['#ffd9f4','#ec6eb9','#98316e'],['#fff5ba','#f5cb4b','#b07b16'],['#c9dfff','#6a93f0','#36489c'],['#d6f8fb','#50c6d5','#157b8d']]},
 {name:'Glacier',bg:['#42637f','#081622'],colors:[['#ecffff','#a3dbe8','#448eaa'],['#e3f1ff','#73b3ff','#365794'],['#e1e5ff','#a9a0fc','#6559ad'],['#f1f9ff','#cad5ec','#718eb2'],['#fff4ce','#f4c76a','#b1873e'],['#ffe0fc','#d18be1','#9447a8']]}
];
const MOTIFS=[
 ['Twin Gates','1110111','1101011','1110111'],
 ['Crown','1010101','0111110','0011100'],
 ['Diamond','0001000','0011100','0110110','0011100','0001000'],
 ['Islands','1100011','1100011','0000000','0110110'],
 ['Pyramid','0001000','0011100','0111110','1110111'],
 ['Staircase','1100000','0110000','0011000','0001100','0000110'],
 ['Cross','0011100','0010100','1110111','0010100','0011100'],
 ['Arch','0111110','1100011','1000001','1001001'],
 ['Butterfly','1100011','0110110','0011100','0110110','1100011'],
 ['Hourglass','1110111','0111110','0010100','0111110','1110111'],
 ['Twin Towers','1100011','1100011','1100011','0100010'],
 ['Wave','1100110','0110011','0011001','1001100'],
 ['Spiral','1111110','1000010','1011010','1010010','1011100'],
 ['Constellation','1001001','0100010','0010100','0100010','1001001'],
 ['Broken Ring','0111110','1100011','1000001','1100011','0110110'],
 ['Arrowhead','0001000','0011100','0110110','1100011'],
 ['Zigzag','1110000','0011100','0000111','0011100'],
 ['Vault','1110111','1000001','1011101','1001001','1100011'],
 ['Crescent','0011110','0110000','1100000','0110000','0011110'],
 ['Chess Garden','1010101','0101010','1010101','0101010'],
 ['Twin Diamonds','0100010','1110111','0100010','0011100'],
 ['Three Corridors','1101011','1101011','1101011','1001001'],
 ['Mosaic','1110011','1001010','0110110','1100011'],
 ['Wings','1100011','1110111','0110110','0010100'],
 ['Labyrinth','1110111','1000101','1011101','1010001','1011101'],
 ['Crystal Crown','1010101','1110111','0111110','0011100','0001000']
];
function random(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function buildLevel(n){if(!Number.isInteger(n)||n<1||n>1000)throw RangeError('level');const r=random(n*7919+41279),tier=Math.floor((n-1)/100),chapter=Math.floor((n-1)/10),theme=THEMES[Math.floor((n-1)/8+Math.floor((n-1)/50))%THEMES.length];let motif=MOTIFS[(n-1+Math.floor((n-1)/26)*7)%MOTIFS.length],rows=motif.slice(1);
 if(n>10){if(r()<.5)rows=rows.map(s=>[...s].reverse().join(''));if(r()<.35)rows=[...rows].reverse();if(n>=40&&r()<.4){let k=Math.floor(r()*7);rows=rows.map((s,i)=>i===1?s.slice(0,k)+'0'+s.slice(k+1):s)}}
 if(n<=3)rows=rows.slice(0,3);
 const boss=n===2||n>=12&&(n%11===4||n%100===0||n>=350&&n%17===3);
 const siege=n>=25&&(n%13===0||n%25===0||n>=200&&n%17===9)&&(!boss||n>=800);
 const rain=n===3||n>=7&&(n%9===7||n%13===4);
 const portal=n>=11&&(n%5===1||n>=100&&n%7===2);
 const bomb=n>=8&&(n%5===3||n>=100&&n%11===0);
 const storm=n>=18&&(n%12===6||n>=200&&n%23===2)&&!siege&&!boss;
 const armor=n>=16&&(n%4===0||n>=120&&n%5===2);
 const mirror=n>=30&&(n%8===6||n>=150&&n%13===3)&&!siege;
 const moving=n>=9&&(n%6===3||n>=100&&n%9===8);
 const mystery=n>=10&&(n%6===4||n>=200&&n%7===5);
 const modes=['none','alternate','broken','cluster','none','wave','alternate','wave','broken','none'];
 const mode=n<=3?'none':modes[(n-1+Math.floor(n/70))%10];
 const encounter=!boss&&!siege&&!storm&&n>=4?({4:'crusher',7:'vortex',10:'invader',13:'thief'}[n]||({4:'crusher',7:'vortex',10:'invader',13:'thief'}[(n-1)%16+1])):null;
 const dense=n>=12&&n%5===2;
 if(dense){rows=rows.map((s,i)=>i%2===0?s.replace(/0/g,(_,j)=>((j+n+i)%3===0?'1':'0')):s);if(rows.length<6)rows.push(n%2?'1011101':'1101011')}
 // Preserve at least one open cell inside the formation for the numbered bomb.
 if(bomb&&rows.every(s=>!s.includes('0')))rows[rows.length-1]=rows[rows.length-1].slice(0,3)+'0'+rows[rows.length-1].slice(4);
 const stock=3+Math.min(17,Math.floor((n-1)/12)+Math.floor(tier/2)),hpBase=n<=3?1:Math.min(30,2+Math.floor(n/33)+Math.floor(tier/2));
 return {number:n,name:motif[0],theme,rows,mode,waves:mode==='none'?0:Math.min(4,1+Math.floor(n/75)),stock,hpBase,boss,bossKind:(n+Math.floor(n/11))%6,siege,rain,portal,bomb,storm,armor,mirror,moving,mystery,encounter,dense,secret:n>=6,tier,chapter,final:n%100===0};
}
const LEVELS=Array.from({length:1000},(_,i)=>buildLevel(i+1));
return {LEVELS,THEMES,MOTIFS,buildLevel,random};
});
