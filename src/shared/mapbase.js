/* Bangalore drawn from real coordinates in a Google-Maps style (roads, lakes, parks, labels). */
export const MW=1000,MH=1335,LAT0=13.27,LAT1=12.84,LNG0=77.47,LNG1=77.80;
export const xy=(lat,lng)=>[(lng-LNG0)/(LNG1-LNG0)*MW,(LAT0-lat)/(LAT0-LAT1)*MH];
export function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pts=a=>a.map(([la,ln])=>xy(la,ln).map(v=>v.toFixed(1)).join(',')).join(' ');
let MAPBASE_CACHE=null;
export function mapBase(){
  if(MAPBASE_CACHE)return MAPBASE_CACHE;
  const R=rng(7);let s=`<rect class="gm-land" x="-400" y="-400" width="${MW+800}" height="${MH+800}"/>`;
  // neighbourhood street patches + building footprints
  let streets='',blds='';const C=95;
  for(let cx=0;cx<MW;cx+=C)for(let cy=0;cy<MH;cy+=C){
    const rot=(R()*40-20).toFixed(1),ox=cx+C/2,oy=cy+C/2,n=4+Math.floor(R()*3),sp=C/n;
    let g='';for(let i=0;i<=n;i++){const o=(i*sp+R()*6-3).toFixed(1);g+=`<line x1="${cx}" y1="${(cy+ +o).toFixed(1)}" x2="${cx+C}" y2="${(cy+ +o).toFixed(1)}"/><line x1="${(cx+ +o).toFixed(1)}" y1="${cy}" x2="${(cx+ +o).toFixed(1)}" y2="${cy+C}"/>`}
    streets+=`<g transform="rotate(${rot} ${ox} ${oy})">${g}</g>`;
    let b='';for(let i=0;i<14;i++){const bx=cx+R()*(C-8),by=cy+R()*(C-8),w=2+R()*6,h=2+R()*6;b+=`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx=".6"/>`}
    blds+=`<g transform="rotate(${rot} ${ox} ${oy})">${b}</g>`;
  }
  // parks
  const parks=[[12.9763,77.5929,26,20,'Cubbon Park'],[12.9507,77.5848,20,17,'Lalbagh'],[12.885,77.535,34,26,'Turahalli Forest'],[13.0130,77.5560,10,8,''],[12.9180,77.6270,9,7,''],[13.0700,77.6400,12,9,''],[12.9600,77.7050,8,7,''],[13.1570,77.6080,22,16,'GKVK Campus']];
  for(let i=0;i<22;i++)parks.push([LAT1+R()*(LAT0-LAT1),LNG0+R()*(LNG1-LNG0),4+R()*7,3+R()*6,'']);
  let pk='';parks.forEach(([la,ln,rx,ry])=>{const[x,y]=xy(la,ln);pk+=`<rect x="${(x-rx).toFixed(1)}" y="${(y-ry).toFixed(1)}" width="${rx*2}" height="${ry*2}" rx="${Math.min(rx,ry)*.6}"/>`});
  // lakes
  const lakes=[[12.9830,77.6200,9,6,-10,'Ulsoor Lake'],[12.9350,77.6680,42,13,-18,'Bellandur Lake'],[12.9440,77.7430,22,9,-25,'Varthur Lake'],[13.0450,77.5940,15,9,10,'Hebbal Lake'],[13.0090,77.5730,6,4,0,''],[12.9090,77.6130,13,8,20,'Madiwala Lake'],[12.9230,77.6400,8,5,0,''],[13.1000,77.5900,12,8,-15,'Puttenahalli Lake'],[13.0800,77.7000,10,6,30,''],[12.8800,77.6700,9,6,0,''],[13.1950,77.6300,16,10,0,''],[12.9690,77.7690,7,5,0,'']];
  let lk='';lakes.forEach(([la,ln,rx,ry,r])=>{const[x,y]=xy(la,ln);lk+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x.toFixed(1)} ${y.toFixed(1)})"/>`});
  // arterial roads + highways
  const arts=[
    [[12.9750,77.6050],[12.9720,77.6400],[12.9660,77.6650],[12.9560,77.7000],[12.9530,77.7250],[12.9600,77.7480]], // Old Airport Rd → Marathahalli → Varthur
    [[12.9950,77.6960],[12.9850,77.7200],[12.9700,77.7500],[12.9550,77.7650]], // Whitefield Main Rd
    [[12.9350,77.6250],[12.9250,77.6500],[12.9150,77.6750],[12.9000,77.7050],[12.8850,77.7380],[12.8650,77.7800]], // Sarjapur Rd
    [[12.9350,77.7100],[12.9200,77.7150],[12.9000,77.7200]], // Panathur–Balagere
    [[13.0000,77.5700],[12.9900,77.5500],[12.9850,77.5200],[12.9800,77.4900]],
    [[12.9300,77.5800],[12.9200,77.6000],[12.9150,77.6300]],
    [[13.0500,77.6200],[13.0600,77.6600],[13.0450,77.7100],[13.0200,77.7300]],
    [[13.0100,77.6400],[13.0300,77.6700],[13.0700,77.6900]],
    [[12.9900,77.5950],[12.9950,77.6300],[13.0050,77.6600]],
    [[12.8600,77.5600],[12.8700,77.6000],[12.8800,77.6400]],
  ];
  const hwys=[
    [[12.9900,77.5900],[13.0350,77.5950],[13.0900,77.5980],[13.1350,77.6250],[13.1800,77.6700],[13.2000,77.7000],[13.2600,77.7150]], // NH44 airport
    [[12.9900,77.6200],[12.9950,77.6600],[12.9980,77.7000],[13.0050,77.7500],[13.0100,77.8000]], // Old Madras Rd
    [[12.9500,77.6100],[12.9200,77.6200],[12.8900,77.6400],[12.8450,77.6700],[12.8300,77.7000]], // Hosur Rd
    [[12.9400,77.5800],[12.9000,77.5700],[12.8650,77.5550],[12.8300,77.5450]], // Kanakapura Rd
    [[13.0000,77.5700],[13.0300,77.5300],[13.0600,77.5000],[13.0900,77.4600]], // Tumkur Rd
    [[12.9600,77.5700],[12.9400,77.5300],[12.9200,77.4900],[12.9000,77.4500]], // Mysore Rd
    [[13.0400,77.6200],[13.1000,77.6500],[13.1400,77.6650],[13.2000,77.6750]], // Bagalur Rd
  ];
  const orr=[];for(let a=0;a<=360;a+=6){const t=a*Math.PI/180;orr.push([12.975+0.098*Math.sin(t),77.625+0.118*Math.cos(t)])}
  let road='';arts.forEach(a=>road+=`<polyline points="${pts(a)}"/>`);
  let hw='';hwys.forEach(a=>hw+=`<polyline points="${pts(a)}"/>`);hw+=`<polyline points="${pts(orr)}"/>`;
  s+=`<g class="gm-park">${pk}</g><g class="gm-water">${lk}</g><g class="gm-bldg">${blds}</g><g class="gm-road-min">${streets}</g>`;
  s+=`<g class="gm-road-case">${road}</g><g class="gm-road-maj">${road}</g><g class="gm-hwy-case">${hw}</g><g class="gm-hwy">${hw}</g>`;
  // airport
  const[ax,ay]=xy(13.199,77.706);s+=`<g class="gm-airport"><rect x="${ax-28}" y="${ay-14}" width="56" height="28" rx="6"/><line x1="${ax-24}" y1="${ay-6}" x2="${ax+24}" y2="${ay-6}"/><line x1="${ax-24}" y1="${ay+6}" x2="${ax+24}" y2="${ay+6}"/></g>`;
  // labels (kept the same screen size at every zoom)
  const L=[];const lab=(la,ln,t,c,min=0)=>{const[x,y]=xy(la,ln);L.push(`<text class="gm-lbl ${c}" data-fixed data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" data-min="${min}">${t}</text>`)};
  [['Whitefield',12.9800,77.7550],['Indiranagar',12.9719,77.6412],['Koramangala',12.9352,77.6245],['Hebbal',13.0300,77.5800],['Yelahanka',13.1005,77.5963],['Devanahalli',13.2470,77.7130],['Electronic City',12.8452,77.6602],['Jayanagar',12.9250,77.5838],['Marathahalli',12.9569,77.7011],['MG Road',12.9756,77.6066],['Bagalur',13.1360,77.6680],['Rajajinagar',12.9915,77.5554],['Peenya',13.0285,77.5197],['JP Nagar',12.9063,77.5857],['HSR Layout',12.9116,77.6474],['Sarjapur',12.8600,77.7860],['Varthur',12.9380,77.7600],['Hennur',13.0390,77.6400],['Malleshwaram',13.0035,77.5700],['Banashankari',12.9255,77.5468],['KR Puram',13.0070,77.6960],['Bellandur',12.9260,77.6760],['Kengeri',12.9100,77.4850]].forEach(([t,la,ln])=>lab(la,ln,t,'area'));
  lakes.forEach(([la,ln,,,,t])=>t&&lab(la,ln,t,'water',2.2));
  parks.forEach(([la,ln,,,t])=>t&&lab(la,ln,t,'park',1.8));
  [[13.0700,77.5960,'NH 44'],[12.9020,77.6290,'Hosur Rd'],[12.9930,77.7280,'Old Madras Rd'],[12.9070,77.6890,'Sarjapur Rd'],[12.8900,77.5640,'Kanakapura Rd'],[13.0400,77.5250,'Tumkur Rd'],[12.9420,77.5300,'Mysore Rd'],[13.0720,77.6250,'Outer Ring Rd'],[12.9640,77.6680,'Old Airport Rd'],[13.1000,77.6500,'Bagalur Rd']].forEach(([la,ln,t])=>lab(la,ln,t,'road',1.6));
  lab(13.1990,77.7060+0.0,'Kempegowda Intl Airport','poi');
  MAPBASE_CACHE={base:s,labels:L.join('')};return MAPBASE_CACHE;
}

