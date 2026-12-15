// Hero artwork: bottles and ingredients drawn in code (no image files).
/* ---------- artwork (drawn in code, no image files) ---------- */
function svg(w,h,body,defs){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+(defs?'<defs>'+defs+'</defs>':'')+body+'</svg>';}
function uri(s){return 'url("data:image/svg+xml;utf8,'+encodeURIComponent(s)+'")';}
function lg(id,a,b,x2,y2){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(x2||0)+'" y2="'+(y2===undefined?1:y2)+'"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';}
function rg(id,a,b){return '<radialGradient id="'+id+'" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient>';}
var ART={
 wood:function(){return svg(200,200,
  '<path d="M26 118 L52 58 L118 30 L174 66 L182 120 L142 164 L70 172 Z" fill="url(#w)"/>'+
  '<path d="M52 58 L118 30 L130 80 L60 96 Z" fill="#8a6040" opacity=".55"/>'+
  '<path d="M60 96 L130 80 L182 120 L142 164 L96 128 Z" fill="#2a170d" opacity=".35"/>'+
  '<g fill="none" stroke="#a17850" stroke-width="2" opacity=".55" stroke-linecap="round"><path d="M42 118 C80 104 120 112 170 100"/><path d="M50 136 C90 126 130 134 160 128"/><path d="M62 98 C90 90 120 94 150 84"/></g>'+
  '<path d="M70 172 L142 164 L182 120" fill="none" stroke="#1d0f08" stroke-width="3" opacity=".5"/>',
  lg('w','#6b4630','#2a170d',1,1));},
 resin:function(){return svg(200,200,
  '<path d="M40 110 C34 66 78 36 120 44 C168 52 176 100 158 138 C140 176 80 176 52 148 C44 140 41 126 40 110Z" fill="url(#r)"/>'+
  '<ellipse cx="92" cy="74" rx="26" ry="14" fill="#fff" opacity=".45" transform="rotate(-30 92 74)"/>'+
  '<ellipse cx="138" cy="132" rx="14" ry="8" fill="#fff" opacity=".18" transform="rotate(-30 138 132)"/>'+
  '<path d="M52 148 C80 172 140 176 158 138" fill="none" stroke="#5a2406" stroke-width="3" opacity=".35"/>',
  rg('r','#f6b552','#8a3f0e'));},
 cardamom:function(){return svg(200,200,
  '<g transform="rotate(-28 100 100)"><ellipse cx="100" cy="100" rx="40" ry="78" fill="url(#c)"/>'+
  '<g stroke="#43602a" stroke-width="2" fill="none" opacity=".6"><path d="M100 24 V176"/><path d="M80 34 C70 80 70 120 80 166"/><path d="M120 34 C130 80 130 120 120 166"/><path d="M64 50 C56 90 58 120 66 150"/><path d="M136 50 C144 90 142 120 134 150"/></g>'+
  '<ellipse cx="86" cy="62" rx="9" ry="22" fill="#fff" opacity=".25"/></g>',
  lg('c','#b4c77c','#4f6a2f',1,0));},
 citrus:function(){var seg='';for(var i=0;i<9;i++){seg+='<path d="M100 100 L100 36 A64 64 0 0 1 '+(100+64*Math.sin(Math.PI*2/9))+' '+(100-64*Math.cos(Math.PI*2/9))+' Z" transform="rotate('+(i*40+2)+' 100 100)" fill="url(#cs)" stroke="#fff5d6" stroke-width="2.4" stroke-linejoin="round"/>';}
  return svg(200,200,'<circle cx="100" cy="100" r="88" fill="#e98d17"/><circle cx="100" cy="100" r="80" fill="#fde8b0"/>'+seg+'<circle cx="100" cy="100" r="7" fill="#fff5d6"/>',rg('cs','#ffc658','#e8890f'));},
 stone:function(){return svg(200,200,
  '<path d="M100 22 L168 62 L176 120 L132 176 L62 170 L24 112 L44 52 Z" fill="url(#s)"/>'+
  '<path d="M100 22 L168 62 L100 96 Z" fill="#ffd27a" opacity=".75"/>'+
  '<path d="M44 52 L100 22 L100 96 Z" fill="#f0a23a" opacity=".6"/>'+
  '<path d="M100 96 L176 120 L132 176 Z" fill="#9a4a0c" opacity=".55"/>'+
  '<path d="M100 96 L24 112 L62 170 Z" fill="#c8741c" opacity=".55"/>'+
  '<path d="M100 96 L168 62 L176 120 Z" fill="#e48b24" opacity=".6"/>'+
  '<path d="M64 60 L92 44" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>',
  lg('s','#f6b04a','#8a3f0c',1,1));},
 lavender:function(){var b='<path d="M100 188 C102 140 98 90 104 28" fill="none" stroke="#6f8450" stroke-width="5" stroke-linecap="round"/>';
  for(var i=0;i<9;i++){var y=40+i*14;b+='<ellipse cx="'+(88+(i%2)*0)+'" cy="'+y+'" rx="11" ry="7" fill="'+(i%2?'#8a62c4':'#7a52b6')+'" transform="rotate(-28 88 '+y+')"/><ellipse cx="'+(118)+'" cy="'+(y+6)+'" rx="11" ry="7" fill="'+(i%2?'#7a52b6':'#9a74d2')+'" transform="rotate(28 118 '+(y+6)+')"/>';}
  b+='<ellipse cx="103" cy="26" rx="6" ry="10" fill="#8a62c4"/><path d="M100 150 C70 140 56 124 50 100" fill="none" stroke="#6f8450" stroke-width="4" stroke-linecap="round"/>';
  return svg(200,200,b);},
 crocus:function(){var p='';for(var i=0;i<6;i++){p+='<ellipse cx="100" cy="58" rx="24" ry="52" fill="url(#cp)" transform="rotate('+(i*60)+' 100 100)" opacity="'+(i%2?.92:1)+'"/>';}
  p+='<g stroke="#e0481c" stroke-width="5" stroke-linecap="round" fill="none"><path d="M100 100 C92 80 84 70 78 62"/><path d="M100 100 C100 78 102 64 104 52"/><path d="M100 100 C110 82 118 72 126 66"/></g><circle cx="78" cy="62" r="5" fill="#f4a02a"/><circle cx="104" cy="52" r="5" fill="#f4a02a"/><circle cx="126" cy="66" r="5" fill="#f4a02a"/><circle cx="100" cy="100" r="9" fill="#f6c43a"/>';
  return svg(200,200,p,lg('cp','#a98ad6','#5a3a96'));},
 threads:function(){var t='',ang=[-24,-14,-5,4,13,22,31];
  for(var i=0;i<7;i++){var a=ang[i]*Math.PI/180,x2=100+Math.sin(a)*120+ (i%2?6:-4),y2=170-Math.cos(a)*140;t+='<path d="M'+(92+i*2.6)+' 188 Q'+(100+Math.sin(a)*60)+' '+(110-i*2)+' '+x2+' '+y2+'" fill="none" stroke="#b3261e" stroke-width="5" stroke-linecap="round"/><path d="M'+(100+Math.sin(a)*92)+' '+(150-Math.cos(a)*90)+' L'+x2+' '+y2+'" stroke="#f08a24" stroke-width="7" stroke-linecap="round" fill="none"/>';}
  return svg(200,200,t);},
 pepper:function(){var c=[[70,80,26],[116,64,24],[100,116,27],[150,104,23],[62,134,22],[132,150,24],[96,168,19]],b='';
  c.forEach(function(q){b+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+q[2]+'" fill="url(#pp)"/><ellipse cx="'+(q[0]-q[2]*.3)+'" cy="'+(q[1]-q[2]*.35)+'" rx="'+(q[2]*.3)+'" ry="'+(q[2]*.18)+'" fill="#fff" opacity=".55"/><path d="M'+(q[0]-q[2]*.5)+' '+(q[1]+q[2]*.3)+' Q'+q[0]+' '+(q[1]+q[2]*.7)+' '+(q[0]+q[2]*.5)+' '+(q[1]+q[2]*.3)+'" fill="none" stroke="#7a1a2a" stroke-width="2" opacity=".4"/>';});
  return svg(200,200,b,rg('pp','#f08ca0','#a82a44'));},
 rose:function(){var o='';
  for(var i=0;i<8;i++)o+='<ellipse cx="100" cy="46" rx="34" ry="42" fill="url(#ro)" transform="rotate('+(i*45)+' 100 100)" stroke="#c87284" stroke-width="1.5"/>';
  for(var j=0;j<6;j++)o+='<ellipse cx="100" cy="66" rx="26" ry="32" fill="url(#ri)" transform="rotate('+(j*60+20)+' 100 100)" stroke="#b25a70" stroke-width="1.5"/>';
  for(var k=0;k<4;k++)o+='<ellipse cx="100" cy="82" rx="18" ry="20" fill="#cf6f8a" transform="rotate('+(k*90+10)+' 100 100)" stroke="#a94d66" stroke-width="1.5"/>';
  o+='<circle cx="100" cy="100" r="13" fill="#a94d66"/><path d="M100 100 m-8 0 a8 8 0 1 1 8 8 a4 4 0 1 1 -3 -6" fill="none" stroke="#7e2d46" stroke-width="2.4" stroke-linecap="round"/>';
  return svg(200,200,o,rg('ro','#f6c5cf','#e393a6')+rg('ri','#eea3b6','#c8607c'));},
 petal:function(){return svg(200,200,
  '<path d="M100 22 C158 40 176 110 128 176 C108 190 78 188 62 172 C30 130 44 56 100 22Z" fill="url(#pt)"/>'+
  '<path d="M100 40 C104 90 100 130 98 172" stroke="#c8607c" stroke-width="2" fill="none" opacity=".5"/><path d="M98 100 C74 90 62 80 58 66 M100 120 C124 108 136 96 142 82" stroke="#c8607c" stroke-width="1.6" fill="none" opacity=".4"/>'+
  '<ellipse cx="78" cy="64" rx="14" ry="28" fill="#fff" opacity=".28" transform="rotate(20 78 64)"/>',
  lg('pt','#f7cfd8','#d8708a',1,1));},
 jasmine:function(){var p='';for(var i=0;i<5;i++)p+='<ellipse cx="100" cy="52" rx="24" ry="46" fill="url(#jp)" stroke="#e6e0d6" stroke-width="1.5" transform="rotate('+(i*72)+' 100 100)"/>';
  p+='<circle cx="100" cy="100" r="11" fill="#f2c24a"/><circle cx="100" cy="100" r="5" fill="#d99a1f"/>';
  return svg(200,200,p,lg('jp','#ffffff','#efe6d8'));}
};
/* bottle: tight viewBox, glass with liquid, gold collar, label */
function bottleSVG(f){
 var P=[{bw:300,bh:300,r:20,cap:0},{bw:270,bh:340,r:16,cap:1},{bw:310,bh:290,r:84,cap:2},{bw:290,bh:320,r:34,cap:3}][f.v];
 var bw=P.bw,bh=P.bh,W=bw+16,cx=W/2,capH=118,by=capH+16,H=by+bh+8,x0=8,capW=P.cap===1?84:100,c1=f.liq[0],c2=f.liq[1];
 var cap='';
 if(P.cap===0)cap='<rect x="'+(cx-capW/2)+'" y="0" width="'+capW+'" height="'+capH+'" rx="8" fill="url(#g)"/>';
 if(P.cap===1)cap='<rect x="'+(cx-capW/2)+'" y="0" width="'+capW+'" height="'+capH+'" rx="10" fill="#1b1412"/><rect x="'+(cx-capW/2)+'" y="'+(capH-26)+'" width="'+capW+'" height="26" fill="url(#g)"/>';
 if(P.cap===2)cap='<rect x="'+(cx-14)+'" y="64" width="28" height="'+(capH-64)+'" fill="url(#g)"/><circle cx="'+cx+'" cy="44" r="44" fill="url(#gr)"/>';
 if(P.cap===3)cap='<polygon points="'+(cx-capW/2)+','+capH+' '+(cx-capW/2+12)+',8 '+(cx+capW/2-12)+',8 '+(cx+capW/2)+','+capH+'" fill="url(#g)"/><polygon points="'+(cx-capW/2+12)+',8 '+cx+',2 '+(cx+capW/2-12)+',8 '+cx+',30" fill="#f6e2a6" opacity=".7"/>';
 var ridges='';if(P.cap===0||P.cap===3)for(var i=0;i<5;i++)ridges+='<rect x="'+(cx-capW/2+8)+'" y="'+(26+i*17)+'" width="'+(capW-16)+'" height="1.6" fill="#6b5320" opacity=".35"/>';
 var ly=by+bh*.16,lh=bh*.6;
 var defs=lg('g','#8f7230','#7a5f26',1,0).replace('<stop offset="0" stop-color="#8f7230"/><stop offset="1" stop-color="#7a5f26"/>','<stop offset="0" stop-color="#8f7230"/><stop offset=".35" stop-color="#f3dfa0"/><stop offset=".65" stop-color="#c8a24a"/><stop offset="1" stop-color="#7a5f26"/>')+
  rg('gr','#f6e2a6','#8f7230')+lg('gl','#ffffff','#ffffff',1,1).replace('<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff"/>','<stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="'+c2+'" stop-opacity=".3"/>')+lg('lq',c1,c2);
 var b=cap+ridges+
  '<rect x="'+(cx-38)+'" y="'+(capH-6)+'" width="76" height="'+(by-capH+12)+'" fill="url(#g)"/>'+
  '<rect x="'+(cx-48)+'" y="'+(capH-8)+'" width="96" height="12" rx="3" fill="#8f7230"/>'+
  '<rect x="'+x0+'" y="'+by+'" width="'+bw+'" height="'+bh+'" rx="'+P.r+'" fill="url(#gl)" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/>'+
  '<rect x="'+(x0+14)+'" y="'+(by+bh*.14)+'" width="'+(bw-28)+'" height="'+(bh*.84-12)+'" rx="'+Math.max(P.r-8,6)+'" fill="url(#lq)"/>'+
  '<rect x="'+(x0+14)+'" y="'+(by+bh*.14)+'" width="'+(bw-28)+'" height="9" rx="4.5" fill="#fff" opacity=".22"/>'+
  '<rect x="'+(x0+26)+'" y="'+(by+18)+'" width="16" height="'+(bh-40)+'" rx="8" fill="#fff" opacity=".34"/>'+
  '<rect x="'+(x0+bw-38)+'" y="'+(by+34)+'" width="6" height="'+(bh-70)+'" rx="3" fill="#fff" opacity=".16"/>'+
  '<rect x="'+(cx-72)+'" y="'+ly+'" width="144" height="'+lh*.62+'" fill="#1b1412" fill-opacity=".82" stroke="url(#g)" stroke-width="1.8"/>'+
  '<text x="'+cx+'" y="'+(ly+36)+'" text-anchor="middle" font-family="Georgia,serif" font-size="22" letter-spacing="6" fill="#ecd48e">MUAVER</text>'+
  '<line x1="'+(cx-40)+'" x2="'+(cx+40)+'" y1="'+(ly+50)+'" y2="'+(ly+50)+'" stroke="#c8a24a"/>'+
  '<text x="'+cx+'" y="'+(ly+72)+'" text-anchor="middle" font-family="Georgia,serif" font-size="11" letter-spacing="3" fill="#ecd48e" opacity=".92">'+f.name.toUpperCase()+'</text>';
 return {s:svg(W,H,b,defs),ratio:H/W};
}


export { ART, bottleSVG, uri };
