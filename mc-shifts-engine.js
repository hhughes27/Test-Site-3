/* Original Modern Climate shifts. animation engine; extracted from user-supplied One-Way HTML. */
(() => {
  'use strict';
  const W=1600,H=435, BASE_PX=238;
  const CHARACTERS=['s','h','i','f','t','s'];
  // The catalogue identities and CSS family mappings below come from a newly published Adobe Fonts kit.
  // The actual CSS font-family is resolved from document.fonts in the browser;
  // never treat a catalog name or an expected slug as proof of a loaded font.
  const REQUESTED_STYLES=[
    {key:'pf',label:'PF Pixelscript Regular',postscript:'PFPixelscript-Regular',aliases:['pf-pixelscript','pf pixelscript','pfpixelscript'],weight:400,style:'normal'},
    {key:'redaction',label:'Redaction 50 Italic',postscript:'Redaction50-Italic',aliases:['redaction-50','redaction 50','redaction50'],weight:400,style:'italic'},
    {key:'sloop',label:'Sloop ScriptBoldOne',postscript:'Sloop-ScriptBoldOne',aliases:['sloop-script-one','sloop-script','sloop script','sloop'],weight:700,style:'normal'},
    {key:'fabiola',label:'Fabiola Script',postscript:'Fabiola-Script',aliases:['fabiola','fabiola-script'],weight:400,style:'normal'},
    {key:'casserole',label:'Casserole Script',postscript:'Casserole-Script',aliases:['casserole','casserole-script'],weight:400,style:'normal'},
    {key:'darka',label:'Darka Regular',postscript:'Darka-Regular',aliases:['darka'],weight:400,style:'normal'},
    {key:'louvette',label:'LouvettePixel Light',postscript:'LouvettePixel-Light',aliases:['louvette-pixel','louvettepixel','louvette pixel'],weight:300,style:'normal'},
    {key:'fayte',label:'Fayte Regular',postscript:'Fayte-Regular',aliases:['fayte'],weight:400,style:'normal'}
  ];
  // Each preset retains recognizable Helvetica anchors. "UPPER" applies
  // the uppercase Adobe glyph but measures/scales it to the corresponding
  // lowercase reference letter's actual ink height.
  const COMPOSITIONS={
    balanced:[
      {key:'darka',case:'upper',size:120,kern:-2},
      {key:'helvetica',case:'lower',size:100,kern:-1},
      {key:'pf',case:'lower',size:100,kern:-3},
      {key:'helvetica',case:'lower',size:100,kern:-2},
      {key:'helvetica',case:'lower',size:100,kern:-3},
      {key:'helvetica',case:'lower',size:100,kern:0}
    ],
    expressive:[
      {key:'fabiola',case:'upper',size:95,kern:-8},
      {key:'helvetica',case:'lower',size:100,kern:0},
      {key:'pf',case:'upper',size:97,kern:-3},
      {key:'helvetica',case:'lower',size:100,kern:-4},
      {key:'darka',case:'upper',size:95,kern:0},
      {key:'helvetica',case:'lower',size:100,kern:0}
    ],
    graphic:[
      {key:'helvetica',case:'lower',size:100,kern:0},
      {key:'darka',case:'upper',size:100,kern:-5},
      {key:'helvetica',case:'lower',size:100,kern:0},
      {key:'casserole',case:'upper',size:94,kern:-6},
      {key:'helvetica',case:'lower',size:100,kern:0},
      {key:'sloop',case:'upper',size:92,kern:0}
    ]
  };
  const PRESETS={balanced:[],expressive:[],graphic:[]};
  const DEFAULTS=['adobe-pending','helvetica','adobe-pending','helvetica','helvetica','helvetica'];
  const NORMAL={family:'Helvetica,"Helvetica Neue",Arial,sans-serif',weight:700,style:'normal',ink:0,name:'Helvetica Bold'};
  const OPTIONS=[
    {id:'helvetica',name:'KEEP · Helvetica Bold',family:NORMAL.family,style:'normal',weight:700,ink:0,anchor:true},
    {id:'adobe-pending',name:'Waiting for Adobe kit…',family:NORMAL.family,style:'normal',weight:700,ink:0,pending:true},
    {id:'local',name:'Installed / local font…',family:'Arial,sans-serif',style:'normal',weight:700,ink:0}
  ];
  const config=DEFAULTS.slice();
  const glyphCases=['upper','lower','lower','lower','lower','lower'];
  const opticalSizes=[120,100,100,100,100,100];
  const letterKerns=[-2,-1,-3,-2,-3,0];
  // Additional *optical* vertical adjustment in unscaled design pixels.
  // Positive moves the selected glyph UP. Zero means automatic ink-center alignment.
  const letterRises=[0,0,0,0,0,0];
  let currentPreset='balanced';
  const localFamily=Array(6).fill('');
  const uploadedFonts=[];
  const adobeOptions=[];
  const KNOWN_GOOGLE=new Set();
  let autoApplied=false,adobeLoading=false,manualOverride=false,verifiedAdobe=[];
  let adobeRetryScheduled=false;
  const el=id=>document.getElementById(id);
  const controls=el('letterControls'), stage=el('morph'), baseCompare=el('baseCompare'),wildCompare=el('wildCompare');
  const normalLive=el('normalLive'),wildLive=el('wildLive');
  const slotGrid=el('slotGrid');
  const svgNS='http://www.w3.org/2000/svg';
  const inkAmount=()=>Number(el('ink').value);
  const roundAmount=()=>Number(el('roundness').value)/100;
  const growthAmount=()=>Number(el('growth').value)/100;
  let glyphCenters=[.20,.32,.44,.57,.69,.81];
  const ctxMeasure=document.createElement('canvas').getContext('2d');
  const canvases={normal:document.createElement('canvas'),wild:document.createElement('canvas')};
  const canvCtx={};
  for(const key of Object.keys(canvases)){canvases[key].width=W;canvases[key].height=H;canvCtx[key]=canvases[key].getContext('2d',{willReadFrequently:true});}
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const fontString=(f,px)=>`${f.style} ${f.weight} ${px}px ${f.family}`;
  const metric=(str,f,px)=>{ctxMeasure.font=fontString(f,px);return ctxMeasure.measureText(str)};
  let hasGL=false,gl,program,textures=[],positionBuffer,locations;
  let fbctx=null, fbCanvas=null, fbctxSmall=null, fbFrames=[], fbVersion=0, fbReady=false, fbImage=null;
  let elapsed=0,lastTime=0,playing=false,dirty=true,ready=false;
  let inViewport=false,rafActive=false,rafId=0,hasStarted=false;
  const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
  let benchmarkAt=0,frameCount=0,performanceFPS=0;

  function fillControls(){
    controls.innerHTML='';
    CHARACTERS.forEach((c,i)=>{
      const box=document.createElement('div');box.className='slot';
      box.innerHTML=`<div class="slot-top"><span>0${i+1} / ${c}</span><span class="glyph">${c}</span></div>
        <select class="font-select" aria-label="Choose font for ${c} position ${i+1}"></select>
        <select class="case-select" aria-label="Glyph case for ${c} position ${i+1}"><option value="upper">UPPERCASE glyph ↓</option><option value="lower">lowercase glyph</option></select>
        <input class="local-input" id="local-${i}" aria-label="Installed font family for ${c} position ${i+1}" placeholder="Exact installed font name">
        <div class="pair-row"><label for="size-${i}">SIZE %</label><input id="size-${i}" class="size-field" type="number" min="75" max="120" step="1" value="100" aria-label="Optical size percent for ${c} letter ${i+1}"></div>
        <div class="pair-row"><label for="kern-${i}">KERN ↔</label><input id="kern-${i}" class="kern-field" type="number" min="-35" max="35" step="1" value="0" ${i===5?'disabled title="Final letter"':''} aria-label="Extra kerning after ${c} letter ${i+1}"></div>
        <div class="pair-row rise-row"><label for="rise-${i}">RISE ↑</label><input id="rise-${i}" class="rise-field" type="number" min="-160" max="160" step="5" value="0" aria-label="Vertical nudge for ${c} letter ${i+1}; positive moves it up"><button type="button" class="reset-rise" title="Restore automatic vertical alignment for this letter">RESET</button></div>
        <div class="fit" id="fit-${i}">Measuring...</div>`;
      const select=box.querySelector('.font-select');
      for(const font of OPTIONS){const opt=document.createElement('option');opt.value=font.id;opt.textContent=font.name;select.appendChild(opt)}
      const local=box.querySelector('.local-input');
      local.value=localFamily[i];
      local.addEventListener('input',()=>{localFamily[i]=local.value;currentPreset='custom';manualOverride=true;updatePresets();clearTimeout(local._fitTimer);local._fitTimer=setTimeout(()=>{renderSources();elapsed=0},250)});
      const updateLocal=()=>local.classList.toggle('shown',select.value==='local');
      select.value=config[i];updateLocal();
      select.addEventListener('change',()=>{config[i]=select.value;letterRises[i]=0;box.querySelector('.rise-field').value='0';updateLocal();currentPreset='custom';manualOverride=true;updatePresets();renderSources();describeAdobeUsed();elapsed=0});
      const caseSelect=box.querySelector('.case-select');caseSelect.value=glyphCases[i];
      caseSelect.addEventListener('change',()=>{glyphCases[i]=caseSelect.value;letterRises[i]=0;box.querySelector('.rise-field').value='0';currentPreset='custom';manualOverride=true;updatePresets();renderSources();elapsed=0});
      const size=box.querySelector('.size-field'),kern=box.querySelector('.kern-field');
      size.value=opticalSizes[i];kern.value=letterKerns[i];
      size.addEventListener('change',()=>{opticalSizes[i]=clamp(Number(size.value)||100,75,120);size.value=opticalSizes[i];currentPreset='custom';manualOverride=true;updatePresets();renderSources();elapsed=0});
      kern.addEventListener('change',()=>{letterKerns[i]=clamp(Number(kern.value)||0,-35,35);kern.value=letterKerns[i];currentPreset='custom';manualOverride=true;updatePresets();renderSources();elapsed=0});
      const rise=box.querySelector('.rise-field');rise.value=letterRises[i];
      const updateRise=()=>{letterRises[i]=clamp(Number(rise.value)||0,-160,160);rise.value=letterRises[i];currentPreset='custom';manualOverride=true;updatePresets();renderSources();elapsed=0};
      rise.addEventListener('change',updateRise);
      box.querySelector('.reset-rise').addEventListener('click',()=>{rise.value=0;updateRise()});
      controls.appendChild(box);
    });
  }
  // FontFaceSet exposes @font-face entries from Adobe's linked CSS without
  // copying or inspecting the cross-origin stylesheet. Verification below
  // deliberately checks that Adobe font data actually loaded; merely naming
  // a family in CSS is not sufficient.
  const cleanName=s=>String(s||'').trim().replace(/^['"]|['"]$/g,'');
  const safeWeight=w=>{
    const v=String(w||'400').toLowerCase();
    if(v==='normal')return 400;if(v==='bold')return 700;
    const numbers=v.match(/[0-9]+/g);if(numbers&&numbers.length>1){const a=Number(numbers[0]),b=Number(numbers[1]);return clamp(Math.round(((a+b)/2)/100)*100,100,900)}
    const n=parseInt(v,10);return Number.isFinite(n)?clamp(n,100,1000):400;
  };
  function addAdobeOption(family,weight=400,style='normal',source='detected'){
    const actual=cleanName(family);if(!actual)return null;
    const ital=String(style).toLowerCase().includes('italic')?'italic':'normal';
    const wt=safeWeight(weight),id='adobe-'+actual.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+wt+'-'+ital;
    const exists=OPTIONS.find(o=>o.id===id);if(exists){if(source==='detected')exists.source='detected';return exists;}
    const f={id,name:'ADOBE · '+actual+' · '+wt+(ital==='italic'?' italic':''),family:JSON.stringify(actual),rawFamily:actual,style:ital,weight:wt,ink:0,source,verified:false};
    OPTIONS.push(f);adobeOptions.push(f);
    for(const select of controls.querySelectorAll('.font-select')){
      const opt=document.createElement('option');opt.value=f.id;opt.textContent=f.name+' (loading)';opt.disabled=true;select.appendChild(opt);
    }
    return f;
  }
  let adobeLastCount=0;
  const tryLoad=async (f)=>{
    // FontFaceSet.load() returns [] for an unregistered family; check() alone
    // can return true when no real font matches, so it is never enough.
    const matches=[...document.fonts].filter(ff=>cleanName(ff.family).toLowerCase()===f.rawFamily.toLowerCase());
    if(!matches.length)return false;
    try{
      const loaded=await Promise.race([
        document.fonts.load(`${f.style} ${f.weight} 82px ${JSON.stringify(f.rawFamily)}`,'shifts.'),
        new Promise((_,reject)=>setTimeout(()=>reject(Error('Timed out')),6500))
      ]);
      return loaded.some(ff=>cleanName(ff.family).toLowerCase()===f.rawFamily.toLowerCase() && ff.status==='loaded');
    }catch(e){return false}
  };
  const allAvailable=()=>adobeOptions.filter(f=>f.verified);
  function setAdobeSelectStates(){
    for(const select of controls.querySelectorAll('.font-select')){
      for(const opt of select.options){
        const f=adobeOptions.find(o=>o.id===opt.value);
        if(!f)continue;
        opt.disabled=!f.verified;
        opt.textContent=f.name+(f.verified?' ✓':' · NOT LOADED');
      }
    }
  }
  function describeAdobeUsed(){
    const ids=config.map(id=>OPTIONS.find(f=>f.id===id));
    const good=ids.filter(f=>f?.verified).length;
    el('adobeAudit').innerHTML='WILD letters currently using verified Adobe fonts: <strong>'+good+' / 6</strong>. '+
      (good===6 ? 'All six letters are Adobe. For stronger readability, try keeping some Helvetica.' :
      'Helvetica anchors are intentional; only selected Adobe styles count toward the total.');
  }
  const normalizedName=(x)=>cleanName(x).toLowerCase().replace(/[^a-z0-9]/g,'');
  function matchedAdobeFace(request){
    const aliases=request.aliases.map(normalizedName);
    const matches=allAvailable().filter(face=>aliases.includes(normalizedName(face.rawFamily)));
    if(!matches.length)return null;
    // The italic bit is important for Redaction 50; never choose upright instead.
    const correctStyle=matches.filter(face=>face.style===request.style);
    if(!correctStyle.length)return null;
    correctStyle.sort((a,b)=>Math.abs(a.weight-request.weight)-Math.abs(b.weight-request.weight));
    // Some Adobe families publish nonstandard numeric weight values (e.g. 430).
    // Accept only the expected nearby style so we don't claim a wrong variant.
    if(Math.abs(correctStyle[0].weight-request.weight)>160)return null;
    return correctStyle[0];
  }
  function requestedStatus(){
    return REQUESTED_STYLES.map(style=>({...style,face:matchedAdobeFace(style)}));
  }
  function displayRequestedStyles(){
    const list=el('requestedFontList');list.replaceChildren();
    for(const x of requestedStatus()){
      const row=document.createElement('div');row.className='requested-face'+(x.face?' ok':'');
      const block=document.createElement('div'),nm=document.createElement('strong'),dt=document.createElement('small'),badge=document.createElement('em');
      nm.textContent=x.label;
      dt.textContent=x.face?('CSS: '+x.face.rawFamily+' · '+x.face.weight+' '+x.face.style):('NOT LOADED · expected '+x.style+' '+x.weight);
      badge.textContent=x.face?'LOADED':'MISSING';
      block.append(nm,dt);row.append(block,badge);list.appendChild(row);
    }
  }
  function adobeArrangement(kind='balanced'){
    const layout=COMPOSITIONS[kind]||COMPOSITIONS.balanced;
    return layout.map(item=>{
      if(item.key==='helvetica')return 'helvetica';
      const entry=REQUESTED_STYLES.find(s=>s.key===item.key);
      const face=entry?matchedAdobeFace(entry):null;
      return face?face.id:'adobe-pending';
    });
  }
  function applyAdobePreset(name='balanced',fromAuto=false){
    const layout=COMPOSITIONS[name]||COMPOSITIONS.balanced;
    const ids=adobeArrangement(name);
    config.splice(0,config.length,...ids);
    layout.forEach((item,i)=>{glyphCases[i]=item.case;opticalSizes[i]=item.size;letterKerns[i]=item.kern;letterRises[i]=0});
    currentPreset=name;updatePresets();
    [...controls.querySelectorAll('.font-select')].forEach((select,i)=>{
      select.value=config[i];el('local-'+i).classList.remove('shown');
      const card=select.closest('.slot');card.querySelector('.case-select').value=glyphCases[i];
      card.querySelector('.size-field').value=opticalSizes[i];card.querySelector('.kern-field').value=letterKerns[i];card.querySelector('.rise-field').value=letterRises[i];
    });
    autoApplied=true;
    if(!fromAuto)manualOverride=true;
    describeAdobeUsed();
    if(ready){renderSources();elapsed=0}
    return true;
  }
  const formatKitReport=()=>{
    const faces=[...document.fonts].filter(face=>!KNOWN_GOOGLE.has(cleanName(face.family))&&!cleanName(face.family).startsWith('userfont'));
    const link=el('adobeKitCSS');
    const status=faces.length?'Adobe font declarations present':'No Adobe font declarations found (not proof of a working connection)';
    const types=[...new Set(faces.map(face=>cleanName(face.family)))];
    const lines=[
      'ADOBE WEB PROJECT: uts1rvt',
      'STYLESHEET: https://use.typekit.net/uts1rvt.css',
      'ADOBE FONTS IN BROWSER: '+status,
      'DECLARED WEB FAMILIES: '+types.length,
      'LOADED ADOBE FACES: '+allAvailable().length,
      'CONFIRMED EIGHT STYLES: '+requestedStatus().filter(x=>x.face).length+'/8',
      ...requestedStatus().map(x=>'  '+x.label+' => '+(x.face?`${x.face.rawFamily} ${x.face.weight} ${x.face.style}`:'NOT LOADED')),
      'ADOBE LETTERS IN shifts.: '+config.filter(id=>OPTIONS.find(f=>f.id===id)?.verified).length+'/6',
      'DECLARED FACES:',
      ...faces.map(f=>`  ${cleanName(f.family)} | weight ${f.weight} | style ${f.style} | status ${f.status}`),
      'WILD SELECTIONS:',
      ...config.map((id,i)=>`  ${i+1}. ${CHARACTERS[i]} → ${OPTIONS.find(x=>x.id===id)?.name||id}`)
    ];
    return lines.join('\n');
  };
  const syncKitReport=()=>{const p=el('kitDiagnostic');if(p)p.textContent=formatKitReport()};
  function readProjectCssNames(css){
    // Read only CSS descriptors. The actual font files ALWAYS come from Adobe's embed.
    // Supports full kit CSS and copied Adobe Web Project CSS declaration snippets.
    const blocks=[...css.matchAll(/@font-face\s*\{([^}]*)\}/gi)].map(m=>m[1]);
    const all=blocks.length?blocks:[...css.matchAll(/font-family\s*:\s*(?:['"][^'"]+['"]|[^;\n]+)\s*;/gi)].map((m,i,a)=>css.slice(m.index,(a[i+1]?.index)||css.length));
    let count=0;
    for(const block of all){
      const fam=/font-family\s*:\s*(['"])(.*?)\1\s*(?:;|$)/i.exec(block)||/font-family\s*:\s*([^;,}\n]+)/i.exec(block);
      if(!fam)continue;
      let family=fam[2]||fam[1];if(!family)continue;
      family=family.trim().replace(/^['"]|['"]$/g,'');
      if(!family||/^(serif|sans-serif|monospace|inherit|system-ui)$/i.test(family))continue;
      const weight=/font-weight\s*:\s*([^;}\n]+)/i.exec(block)?.[1]?.trim()||'400';
      const style=/font-style\s*:\s*([^;}\n]+)/i.exec(block)?.[1]?.trim()||'normal';
      if(addAdobeOption(family,weight,style,'css-declaration'))count++;
    }
    return count;
  }
  let scanning=null;
  async function scanAdobeFonts(){
    if(scanning)return scanning;
    scanning=(async()=>{
      adobeLoading=true;
      const kitLink=el('adobeKitCSS');
      const hasCSS=!!kitLink.sheet;
      const faces=[...document.fonts].filter(ff=>{
        const family=cleanName(ff.family);
        return family && !KNOWN_GOOGLE.has(family) && !family.startsWith('userfont');
      });
      for(const face of faces)addAdobeOption(face.family,face.weight,face.style,'detected');
      await Promise.all(adobeOptions.map(async f=>{f.verified=await tryLoad(f)}));
      verifiedAdobe=allAvailable();setAdobeSelectStates();displayRequestedStyles();
      const box=el('adobeFaces');box.replaceChildren();
      for(const f of verifiedAdobe){
        const chip=document.createElement('span');chip.className='face';
        const label=document.createElement('small');label.textContent=f.rawFamily+' · '+f.weight+(f.style==='italic'?' italic':'');
        const sample=document.createElement('b');sample.textContent='shifts.';
        sample.style.fontFamily=JSON.stringify(f.rawFamily);sample.style.fontWeight=f.weight;sample.style.fontStyle=f.style;
        chip.append(sample,label);box.appendChild(chip);
      }
      const status=el('adobeStatus');status.classList.remove('good','bad');
      const tag=el('adobeTag');
      const families=new Set(verifiedAdobe.map(f=>f.rawFamily));
      const targetLoaded=requestedStatus().filter(f=>f.face).length;
      if(targetLoaded){
        status.classList.add('good');
        const missing=requestedStatus().filter(x=>!x.face).map(x=>x.label);
        status.textContent=targetLoaded+'/8 OF YOUR REQUESTED STYLES VERIFIED FROM ADOBE.'+(missing.length?' Missing: '+missing.join(', ')+'.':' All selected styles are available.');
        tag.textContent='KIT uts1rvt · '+targetLoaded+'/8 LOADED';
        el('adobeMix').disabled=false;
        if(!manualOverride)applyAdobePreset(currentPreset==='custom'?'balanced':currentPreset,true);
        if(ready)renderSources();
      }else{
        status.classList.add('bad');
        status.textContent='NONE OF YOUR EIGHT FONTS LOADED: Adobe kit uts1rvt did not load in this browser. Check network access and whether remote stylesheets are blocked. Check the requested style list below, then VIEW KIT STYLESHEET.';
        tag.textContent='KIT uts1rvt · NOT LOADED';
        el('adobeMix').disabled=true;
        box.textContent='No matching verified Adobe faces; generic fonts are not being presented as Adobe.';
      }
      describeAdobeUsed();adobeLoading=false;syncKitReport();
      return verifiedAdobe.length;
    })();
    try{return await scanning}finally{scanning=null}
  }
  function liveGlyph(parent,char,f,px,x,y,transform){
    const t=document.createElementNS(svgNS,'text');
    t.textContent=char;
    t.setAttribute('x',x);t.setAttribute('y',y);
    t.style.fontFamily=f.family;t.style.fontSize=px+'px';t.style.fontWeight=f.weight;t.style.fontStyle=f.style;
    t.setAttribute('text-anchor','start');t.setAttribute('dominant-baseline','alphabetic');
    if(transform)t.setAttribute('transform',transform);
    if(f.ink){t.setAttribute('stroke','#f7f3ea');t.setAttribute('stroke-width',f.ink*px/140);t.setAttribute('stroke-linejoin','round')}
    parent.appendChild(t);
  }
  function updatePresets(){
    for(const button of el('presetBar').querySelectorAll('button[data-preset]'))button.classList.toggle('active',button.dataset.preset===currentPreset);
  }
  function createSources(){
    const main=CHARACTERS.map((c,i)=>({char:c,i}));main.push({char:'.',i:5,dot:true});
    const nr=canvCtx.normal,wr=canvCtx.wild;
    nr.clearRect(0,0,W,H);wr.clearRect(0,0,W,H);
    normalLive.replaceChildren();wildLive.replaceChildren();slotGrid.replaceChildren();
    nr.fillStyle=wr.fillStyle='#f7f3ea';nr.textAlign=wr.textAlign='left';
    const baseTracking=-5.0, text=main.map(o=>o.char).join('');
    const rawWidth=metric(text,NORMAL,BASE_PX).width+baseTracking*(main.length-1);
    const refFit=clamp(1200/Math.max(1,rawWidth),.78,1.30);
    const refSize=BASE_PX*refFit, tracking=baseTracking*refFit;
    const baseWidth=metric(text,NORMAL,refSize).width+tracking*(main.length-1);
    const x0=(W-baseWidth)/2, baseline=H*.72;
    const base=[];let prefix='';
    for(let j=0;j<main.length;j++){
      const obj=main[j], m=metric(obj.char,NORMAL,refSize);
      prefix+=obj.char;
      const start=x0+metric(prefix,NORMAL,refSize).width-m.width+j*tracking;
      base.push({...obj,m,drawX:start,inkLeft:start-m.actualBoundingBoxLeft,inkRight:start+m.actualBoundingBoxRight,inkW:m.actualBoundingBoxLeft+m.actualBoundingBoxRight});
      nr.save();nr.font=fontString(NORMAL,refSize);nr.textBaseline='alphabetic';nr.fillText(obj.char,start,baseline);nr.restore();
      liveGlyph(normalLive,obj.char,NORMAL,refSize,start,baseline);
    }
    glyphCenters=base.filter(g=>!g.dot).map(g=>clamp((g.inkLeft+g.inkRight)/2/W,.03,.97));
    for(const b of base.filter(g=>!g.dot)){
      const guide=document.createElement('div');guide.className='slot-guide';guide.style.left=(b.inkLeft/W*100)+'%';slotGrid.appendChild(guide);
    }
    // Wild letterforms can use capital GLYPHS but are fitted to the visible
    // ink height of their reference lowercase character. No independent X/Y
    // scaling is allowed. Helvetica anchors remain exactly the normal glyph.
    const alternate=[];
    for(const slot of base){
      const id=config[slot.i];
      const alt=slot.dot||id==='helvetica'?NORMAL:id==='local'?{
        name:localFamily[slot.i]||'Installed font',
        family:localFamily[slot.i]?JSON.stringify(localFamily[slot.i])+',Arial,sans-serif':'Arial,sans-serif',
        style:'normal',weight:700,ink:0
      }:(OPTIONS.find(f=>f.id===id)||OPTIONS[0]);
      const char=slot.dot||id==='helvetica'?slot.char:(glyphCases[slot.i]==='upper'?slot.char.toUpperCase():slot.char);
      const desired=slot.m;
      const targetH=Math.max(3,desired.actualBoundingBoxAscent+desired.actualBoundingBoxDescent);
      const startM=metric(char,alt,BASE_PX);
      const originH=Math.max(3,startM.actualBoundingBoxAscent+startM.actualBoundingBoxDescent);
      const zoom=slot.dot||id==='helvetica'?1:(opticalSizes[slot.i]||100)/100 * (slot.i===0 && id!=='adobe-pending' ? 1.18 : 1);
      const fontPx=slot.dot||id==='helvetica'?refSize:clamp(BASE_PX*targetH/originH*zoom,35,440);
      const m=metric(char,alt,fontPx);
      const width=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
      // Align ACTUAL visible ink centers. Previously the descender-based
      // correction moved ornate capital glyphs *downward*, especially S,
      // even when the glyph already had an oversized lower swash.
      // Match the alternate glyph's ink-box center to the reference
      // lowercase glyph's ink-box center, then apply a user rise nudge.
      const referenceCenter=(desired.actualBoundingBoxDescent-desired.actualBoundingBoxAscent)/2;
      const wildCenter=(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2;
      const autoBaselineShift=referenceCenter-wildCenter;
      const rise=slot.dot?0:letterRises[slot.i];
      alternate.push({...slot,char,alt,fontPx,altM:m,inkW:width,altBaseline:baseline+autoBaselineShift-rise,autoBaselineShift,rise,isAnchor:id==='helvetica'});
    }
    // Natural ink widths + tight optical gaps. Because letters have distinct
    // outlines, their *ink* may overlap by a small amount without distorting
    // any actual glyph. Every join can be fine tuned independently.
    const tighten=Number(el('spacing')?.value||18);
    // Read real ink contours row-by-row. This is true shape-aware kerning,
    // unlike bounding-box-only spacing: one flourish can tuck into empty
    // space beside another letter without its visible strokes colliding.
    const contourCanvas=document.createElement('canvas');
    const contourCtx=contourCanvas.getContext('2d',{willReadFrequently:true});
    function sampleInkRows(g){
      const pad=16, width=Math.ceil(g.inkW)+pad*2;
      contourCanvas.width=width;contourCanvas.height=H;
      contourCtx.clearRect(0,0,width,H);
      contourCtx.font=fontString(g.alt,g.fontPx);
      contourCtx.textBaseline='alphabetic';contourCtx.fillStyle='#fff';
      contourCtx.fillText(g.char,pad+g.altM.actualBoundingBoxLeft,g.altBaseline);
      const image=contourCtx.getImageData(0,0,width,H).data;
      const left=new Float32Array(H),right=new Float32Array(H);
      left.fill(Infinity);right.fill(-Infinity);
      for(let y=0;y<H;y++){
        for(let x=0;x<width;x++){
          const a=image[(y*width+x)*4+3];
          if(a>110){const value=x-pad;
            if(value<left[y])left[y]=value;
            if(value>right[y])right[y]=value;}
        }
      }
      return {left,right};
    }
    const contours=alternate.map(sampleInkRows);
    function collisionMinGap(prevIndex,idx,clearance=2){
      let required=-Infinity;
      const prev=contours[prevIndex],next=contours[idx];
      for(let y=0;y<H;y++){
        if(!Number.isFinite(prev.right[y])||!Number.isFinite(next.left[y]))continue;
        required=Math.max(required,prev.right[y]-alternate[prevIndex].inkW-next.left[y]+clearance);
      }
      return Number.isFinite(required)?required:-999;
    }
    const advances=[];const gaps=[];let nextX=0;
    for(let j=0;j<alternate.length;j++){
      const obj=alternate[j];
      if(j){
        const prev=alternate[j-1];
        const refGap=base[j].inkLeft-base[j-1].inkRight;
        const userKern=letterKerns[j-1]||0;
        let targetGap=refGap - tighten + userKern;
        const maxOverlap=Math.min(prev.inkW,obj.inkW)*(obj.dot?.30:.22);
        const gap=Math.max(clamp(targetGap,-maxOverlap,obj.dot?20:24),collisionMinGap(j-1,j));
        gaps.push(gap);
        nextX+=gap;
      }
      advances.push(nextX);nextX+=obj.inkW;
    }
    const naturalW=nextX;
    const refInkW=base.at(-1).inkRight-base[0].inkLeft;
    // Fit the entire expressive word *uniformly*. Never stretch individual
    // letterforms horizontally; reject overly broad letters if they cannot
    // live comfortably in the reference footprint.
    const desiredScale=refInkW/Math.max(1,naturalW);
    const wordScale=Math.min((W-120)/Math.max(1,naturalW),clamp(desiredScale,.55,1.16));
    const originX=(W-naturalW*wordScale)/2;
    const top=Math.min(...alternate.map(g=>g.altBaseline-g.altM.actualBoundingBoxAscent));
    const bottom=Math.max(...alternate.map(g=>g.altBaseline+g.altM.actualBoundingBoxDescent));
    const baseTop=Math.min(...base.map(g=>baseline-g.m.actualBoundingBoxAscent));
    const baseBottom=Math.max(...base.map(g=>baseline+g.m.actualBoundingBoxDescent));
    const centerOffset=clamp((baseTop+baseBottom)/2-(baseline+(((top+bottom)/2)-baseline)*wordScale),-refSize*.09,refSize*.09);
    const fits=Array.from({length:6},()=>({horizontal:1,vertical:1,global:wordScale}));
    for(let j=0;j<alternate.length;j++){
      const g=alternate[j];
      const fSize=g.fontPx*wordScale;
      const left=originX+advances[j]*wordScale;
      const textX=left+g.altM.actualBoundingBoxLeft*wordScale;
      const textY=baseline+(g.altBaseline-baseline)*wordScale+centerOffset;
      wr.save();wr.font=fontString(g.alt,fSize);wr.textBaseline='alphabetic';wr.lineJoin='round';wr.miterLimit=1.4;
      if(g.alt.ink){wr.strokeStyle='#f7f3ea';wr.lineWidth=g.alt.ink*fSize/140;wr.strokeText(g.char,textX,textY)}
      wr.fillText(g.char,textX,textY);wr.restore();
      liveGlyph(wildLive,g.char,g.alt,fSize,textX,textY);
      if(!g.dot){
        const reference=Math.max(1,g.m.actualBoundingBoxLeft+g.m.actualBoundingBoxRight);
        fits[g.i]={horizontal:(g.inkW*wordScale)/reference,vertical:fSize/refSize,global:wordScale,font:g.alt.name||'Adobe',glyph:g.char,anchor:g.isAnchor};
      }
    }
    window.__MCLayoutDebug={naturalW,refInkW,wordScale,wordWidth:naturalW*wordScale,referenceWidth:refInkW,actualGlyphWidths:alternate.map(g=>g.inkW),gaps,letterCases:alternate.map(g=>g.char),autoBaselineShifts:alternate.map(g=>g.autoBaselineShift),rises:alternate.map(g=>g.rise),anchors:alternate.filter(g=>g.isAnchor).length,centerOffset};
    return fits;
  }

  // Two-pass Euclidean chamfer distance transform. Run only when the user
  // changes a font, never during the animation.
  function distance(mask,target){
    const v=new Float32Array(W*H),INF=3000;
    for(let i=0;i<v.length;i++)v[i]=mask[i]===target?0:INF;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=y*W+x;let d=v[i];
      if(x)d=Math.min(d,v[i-1]+1);
      if(y){d=Math.min(d,v[i-W]+1);if(x)d=Math.min(d,v[i-W-1]+1.41421);if(x<W-1)d=Math.min(d,v[i-W+1]+1.41421)}v[i]=d;
    }
    for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){
      const i=y*W+x;let d=v[i];
      if(x<W-1)d=Math.min(d,v[i+1]+1);
      if(y<H-1){d=Math.min(d,v[i+W]+1);if(x)d=Math.min(d,v[i+W-1]+1.41421);if(x<W-1)d=Math.min(d,v[i+W+1]+1.41421)}v[i]=d;
    }return v;
  }
  // Precompute both original and gently blurred signed-distance outlines.
  // Rounded outlines exist ONLY during the in-between ink phase; the actual
  // normal/wild glyphs never lose their native detail or sharpness.
  function signedTexture(canvas){
    const clean=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
    const blurCanvas=document.createElement('canvas');blurCanvas.width=W;blurCanvas.height=H;
    const bctx=blurCanvas.getContext('2d',{willReadFrequently:true});
    bctx.filter='blur(14px)';bctx.drawImage(canvas,0,0);bctx.filter='none';
    const softened=bctx.getImageData(0,0,W,H).data;
    function signed(pixels,cutoff){
      const mask=new Uint8Array(W*H);
      for(let i=0;i<mask.length;i++)mask[i]=pixels[4*i+3]>cutoff?1:0;
      const outside=distance(mask,1),inside=distance(mask,0);
      const sdf=new Uint8Array(mask.length);
      for(let i=0;i<mask.length;i++)sdf[i]=clamp(Math.round(128+(mask[i]?-inside[i]:outside[i])*1.9),1,254);
      return sdf;
    }
    const sharp=signed(clean,80),round=signed(softened,108);
    const rgba=new Uint8Array(W*H*4);
    for(let i=0,j=0;i<sharp.length;i++,j+=4){
      rgba[j]=sharp[i];rgba[j+1]=round[i];rgba[j+2]=128;rgba[j+3]=255;
    }
    return rgba;
  }
  const vshader=`attribute vec2 a;varying vec2 uv;void main(){uv=(a+1.)*.5;gl_Position=vec4(a,0.,1.);}`;
  // GPU: no per-frame SVG filter work. Both typefaces use the same final
  // ink silhouette; each letter's growth has its own timing and small local
  // contour movement. The shape is exactly continuous at both endpoints.
  const fshader=`precision highp float;
    varying vec2 uv;
    uniform sampler2D ntex,wtex;
    uniform float p,ink,growth,roundness;
    uniform vec3 centersA,centersB;
    float ease(float t){t=clamp(t,0.,1.);return t*t*(3.-2.*t);}
    float smin(float a,float b,float k){
      float h=clamp(.5+.5*(b-a)/k,0.,1.);
      return mix(b,a,h)-k*h*(1.-h);
    }
    float delayAt(vec2 pos,bool entering){
      float x=pos.x;
      float sum=.0001,weight=.0001;
      float a=exp(-pow((x-centersA.x)*14.,2.));sum+=a*(entering?.020:.205);weight+=a;
      a=exp(-pow((x-centersA.y)*14.,2.));sum+=a*(entering?.300:.065);weight+=a;
      a=exp(-pow((x-centersA.z)*14.,2.));sum+=a*(entering?.085:.285);weight+=a;
      a=exp(-pow((x-centersB.x)*14.,2.));sum+=a*(entering?.330:.025);weight+=a;
      a=exp(-pow((x-centersB.y)*14.,2.));sum+=a*(entering?.170:.260);weight+=a;
      a=exp(-pow((x-centersB.z)*14.,2.));sum+=a*(entering?.045:.120);weight+=a;
      float vertical=.078*sin(pos.y*15.+pos.x*17.)+.052*cos(pos.y*27.-pos.x*29.);
      return clamp(growth*(sum/weight+vertical),0.,.49);
    }
    void main(){
      vec2 pos=vec2(uv.x,1.-uv.y);
      vec4 ns=texture2D(ntex,pos),ws=texture2D(wtex,pos);
      // Morph ONLY: transition between the native distance field and its
      // Gaussian-rounded equivalent. This rounds corners without blurring type.
      float bloom=pow(max(0.,sin(3.14159265*p)),.58);
      float rounded=roundness*bloom;
      float n=(mix(ns.r,ns.g,rounded)*255.-128.)/1.9;
      float w=(mix(ws.r,ws.g,rounded)*255.-128.)/1.9;
      // Smooth union creates liquid joins where different glyphs approach.
      // It meets at one identical shape regardless of transition direction.
      float k=7.+34.*roundness;
      float terrain=2.0*sin(pos.x*27.+pos.y*11.+.5*sin(pos.y*15.))
                   +1.15*cos(pos.x*42.-pos.y*25.)
                   +.55*sin(pos.x*74.+pos.y*47.);
      float shared=smin(n,w,k)-ink*.88+terrain*growth*.35;
      bool entering=p<.5;
      float part=entering?p*2.:(p-.5)*2.;
      float delay=delayAt(pos,entering);
      float phase=ease((part-delay*.72)/(1.-delay*.72));
      // Soft-edged local swelling moves through different glyph regions,
      // instead of inflating every outline equally in a centered pulse.
      float swelling=(4.2*sin(pos.x*41.+pos.y*15.+3.4*part)
                     +2.4*cos(pos.x*61.-pos.y*21.-2.2*part)
                     +1.0*sin(pos.x*89.+pos.y*49.+1.6*part))
                      *growth*.62*sin(3.14159265*phase);
      float d=entering?mix(n,shared,phase):mix(shared,w,phase);
      d-=swelling;
      // Resolve the final ink into the *actual* Wild silhouette before the
      // sharp SVG takes over; no late appearance of thin Darka flourishes.
      float settle=ease((p-.72)/.28);
      d=mix(d,w,settle);
      float edge=1.05+.95*rounded;
      float opacity=1.-smoothstep(-edge,edge,d);
      gl_FragColor=vec4(.970,.957,.923,opacity);
    }`;
  function shader(kind,code){const sh=gl.createShader(kind);gl.shaderSource(sh,code);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
  function setupGL(){
    gl=stage.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true,depth:false,stencil:false});
    if(!gl){fbctx=stage.getContext('2d',{alpha:true});return false}
    try{
      program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vshader));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fshader));gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);positionBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
      const attr=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
      locations={p:gl.getUniformLocation(program,'p'),ink:gl.getUniformLocation(program,'ink'),growth:gl.getUniformLocation(program,'growth'),roundness:gl.getUniformLocation(program,'roundness'),centersA:gl.getUniformLocation(program,'centersA'),centersB:gl.getUniformLocation(program,'centersB'),resolution:gl.getUniformLocation(program,'resolution')};
      textures=[gl.createTexture(),gl.createTexture()];
      for(let i=0;i<2;i++){
        gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      }
      gl.uniform1i(gl.getUniformLocation(program,'ntex'),0);gl.uniform1i(gl.getUniformLocation(program,'wtex'),1);
      gl.uniform2f(locations.resolution,W,H);
      gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.disable(gl.BLEND);
      return true;
    }catch(err){console.warn('GPU effect unavailable; switching to precomputed 2D frames',err);fbctx=stage.getContext('2d',{alpha:true});return false}
  }
  function renderSources(){
    try{
      const fits=createSources();
      for(let i=0;i<6;i++){
        const txt=el(`fit-${i}`);const fx=fits[i];const sq=Math.round(fx.horizontal*100);
        const rise=letterRises[i];
        txt.textContent=`${fx.anchor?'Helvetica anchor':fx.glyph+' · auto aligned'} · ${rise>0?'↑'+rise:rise<0?'↓'+(-rise):'vertical 0'} · ${sq}% width`;
        txt.classList.toggle('warn',sq<70||sq>150);
      }
      baseCompare.getContext('2d').clearRect(0,0,W,H);baseCompare.getContext('2d').drawImage(canvases.normal,0,0);
      wildCompare.getContext('2d').clearRect(0,0,W,H);wildCompare.getContext('2d').drawImage(canvases.wild,0,0);
      if(hasGL){
        [canvases.normal,canvases.wild].forEach((src,i)=>{
          gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,signedTexture(src));
        });
        ready=true;renderFrame(0);
      } else {
        ready=true; prepareFallbackFrames();
      }
      el('fontStatus').textContent=requestedStatus().filter(x=>x.face).length
        ? requestedStatus().filter(x=>x.face).length+'/8 requested Adobe styles verified; missing faces are flagged. Selected glyphs stay live and fitted to the original word.'
        : 'YOUR ADOBE STYLES ARE NOT VERIFIED. The temporary base-text placeholders are NOT your requested fonts.';
    }catch(e){console.error(e);el('fontStatus').textContent='Font rendering error: '+e.message}
  }

  // Software fallback: precompute individually distinct ink frames once per
  // font change, then play them with requestAnimationFrame. This avoids the
  // expensive live SVG filter even if WebGL has been disabled in Chrome.
  function prepareFallbackFrames(){
    if(!fbctx)return;
    const job=++fbVersion;
    // Keep the previous playable frames visible while a new setting is cached.
    // The old implementation cleared the preview and showed the base font.
    const hadFrames=fbReady&&fbFrames.length>0;
    if(!hadFrames){fbReady=false;fbFrames=[];fbctx.clearRect(0,0,W,H);fbctx.drawImage(canvases.normal,0,0)}
    el('phase-label').textContent=hadFrames?'REFINING ROUNDED INK':'PREPARING ROUNDED INK';
    const rw=960,rh=261,num=130,N=rw*rh;
    fbCanvas=document.createElement('canvas');fbCanvas.width=rw;fbCanvas.height=rh;
    fbctxSmall=fbCanvas.getContext('2d',{willReadFrequently:true});
    fbImage=fbctxSmall.createImageData(rw,rh);
    function lowMask(source,softened=false){
      const temp=document.createElement('canvas');temp.width=rw;temp.height=rh;
      const tc=temp.getContext('2d',{willReadFrequently:true});
      if(softened)tc.filter='blur(6.6px)';
      tc.drawImage(source,0,0,rw,rh);tc.filter='none';
      const pixels=tc.getImageData(0,0,rw,rh).data;
      const m=new Uint8Array(N);
      for(let i=0;i<N;i++)m[i]=pixels[i*4+3]>(softened?108:80)?1:0;
      return m;
    }
    function dt(mask,value){
      const a=new Float32Array(N),INF=600;
      for(let i=0;i<N;i++)a[i]=mask[i]===value?0:INF;
      for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){
        const k=y*rw+x;let v=a[k];
        if(x)v=Math.min(v,a[k-1]+1);
        if(y){v=Math.min(v,a[k-rw]+1);if(x)v=Math.min(v,a[k-rw-1]+1.414);if(x<rw-1)v=Math.min(v,a[k-rw+1]+1.414)}a[k]=v;
      }
      for(let y=rh-1;y>=0;y--)for(let x=rw-1;x>=0;x--){
        const k=y*rw+x;let v=a[k];
        if(x<rw-1)v=Math.min(v,a[k+1]+1);
        if(y<rh-1){v=Math.min(v,a[k+rw]+1);if(x)v=Math.min(v,a[k+rw-1]+1.414);if(x<rw-1)v=Math.min(v,a[k+rw+1]+1.414)}a[k]=v;
      }return a;
    }
    function signed(src,softened=false){
      const m=lowMask(src,softened),outside=dt(m,1),inside=dt(m,0),d=new Float32Array(N);
      for(let i=0;i<N;i++)d[i]=m[i]?-inside[i]:outside[i];return d;
    }
    const n=signed(canvases.normal),w=signed(canvases.wild);
    const nr=signed(canvases.normal,true),wr=signed(canvases.wild,true);
    const shared=new Float32Array(N),leadIn=new Float32Array(N),leadOut=new Float32Array(N);
    const turbulenceA=new Float32Array(N),turbulenceB=new Float32Array(N);
    const g=growthAmount();
    const centers=glyphCenters;
    const enter=[.020,.300,.085,.330,.170,.045];
    const exit=[.205,.065,.285,.025,.260,.120];
    for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){
      const k=y*rw+x,xx=x/rw,yy=y/rh;
      const xxF=xx,yyF=yy;
      let weightedIn=0,weightedOut=0,total=.0001;
      for(let i=0;i<6;i++){
        const z=(xxF-centers[i])*14,wt=Math.exp(-z*z);
        total+=wt;weightedIn+=wt*enter[i];weightedOut+=wt*exit[i];
      }
      const v=.064*Math.sin(yyF*17+xxF*15.7)+.041*Math.cos(yyF*29-xxF*32);
      leadIn[k]=clamp(g*(weightedIn/total+v),0,.49);
      leadOut[k]=clamp(g*(weightedOut/total+v),0,.49);
      const terrain=3.1*Math.sin(xxF*27+yyF*11+.5*Math.sin(yyF*15))
                   +1.9*Math.cos(xxF*42-yyF*25)+1.1*Math.sin(xxF*74+yyF*47);
      // Keep the same shared rounded union in BOTH animation directions.
      const v1=nr[k],v2=wr[k],smoothK=(3+20*roundAmount())*.60;
      const h=clamp(.5+.5*(v2-v1)/smoothK,0,1);
      shared[k]=((v2*(1-h)+v1*h)-smoothK*h*(1-h))-inkAmount()*.60+terrain*.60*g;
      turbulenceA[k]=xxF*49+yyF*22;
      turbulenceB[k]=xxF*27-yyF*41;
    }
    let index=0;
    const newFrames=[];
    function nextChunk(){
      if(job!==fbVersion)return;
      const count=Math.min(num,index+8);
      for(;index<count;index++){
        const p=index/(num-1),isEntering=p<.5,part=isEntering?p*2:(p-.5)*2;
        const softness=.75+.38*Math.sin(Math.PI*p);
        const roundBlend=roundAmount()*Math.pow(Math.max(0,Math.sin(Math.PI*p)),.80);
        const rgba=new Uint8ClampedArray(N*4);
        for(let k=0,j=0;k<N;k++,j+=4){
          const delay=isEntering?leadIn[k]:leadOut[k];
          const phase=ease((part-delay)/(1-delay));
          const ripple=(3.8*Math.sin(turbulenceA[k]+2.5*part)
                       +2.5*Math.cos(turbulenceB[k]-1.8*part))
                       *g*Math.sin(Math.PI*phase);
          const nn=n[k]+(nr[k]-n[k])*roundBlend;
          const ww=w[k]+(wr[k]-w[k])*roundBlend;
          const d=(isEntering?nn+(shared[k]-nn)*phase:shared[k]+(ww-shared[k])*phase)-ripple;
          const v=clamp((d+softness)/(softness*2),0,1);
          const t=v*v*(3-2*v);
          rgba[j]=247;rgba[j+1]=244;rgba[j+2]=235;rgba[j+3]=Math.round(255*(1-t));
        }
        newFrames.push(rgba);
      }
      if(index<num){
        el('phase-label').textContent='BUILDING FRAME '+index+' / '+num;
        setTimeout(nextChunk,0);
      }else{
        fbFrames=newFrames;fbReady=true;
        el('phase-label').textContent=timeline(elapsed).label;
        if(!playing)renderFrame(timeline(elapsed).p);
      }
    }
    setTimeout(nextChunk,0);
  }
  const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};

  // One-way editorial reveal: Normal → Wild, then keep the live Wild text.
  const HOLD=.45,DURATION=2.25;
  const speed=()=>Number(el('rate').value);
  function timeline(seconds){
    const t=Math.max(0,seconds);
    if(t<HOLD)return {p:0,label:'NORMAL'};
    if(t<HOLD+DURATION)return {p:(t-HOLD)/DURATION,label:'SHIFTING → WILD'};
    return {p:1,label:'WILD · HELD',done:true};
  }
  function renderFrame(p){
    if(!ready)return;
    // Keep the fluid silhouette opaque while the clean vector gradually takes
    // over. Earlier versions faded BOTH layers midway and created a gray flash.
    const nOpacity=clamp((.045-p)/.045,0,1);
    const blend=clamp((p-.79)/.21,0,1);
    const wOpacity=blend*blend*(3-2*blend);
    normalLive.style.opacity=nOpacity;
    wildLive.style.opacity=wOpacity;
    // Let the identical final contours coexist before the final frame;
    // do not cut the ink early or reveal a transparent gray intermediate.
    stage.style.opacity=1-(blend*blend*(3-2*blend));
    // Source words remain real, selectable text; only in-between ink is rasterized.

    if(!hasGL){
      if(fbctx){
        fbctx.clearRect(0,0,W,H);
        if(fbReady && fbFrames.length){
          const idx=Math.max(0,Math.min(fbFrames.length-1,Math.round(clamp(p,0,1)*(fbFrames.length-1))));
          fbImage.data.set(fbFrames[idx]);fbctxSmall.putImageData(fbImage,0,0);
          fbctx.imageSmoothingEnabled=true;fbctx.drawImage(fbCanvas,0,0,W,H);
        }else fbctx.drawImage(canvases.normal,0,0,W,H);
      }
      return;
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);gl.uniform1f(locations.p,clamp(p,0,1));gl.uniform1f(locations.ink,inkAmount());gl.uniform1f(locations.growth,growthAmount());gl.uniform1f(locations.roundness,roundAmount());gl.uniform3f(locations.centersA,...glyphCenters.slice(0,3));gl.uniform3f(locations.centersB,...glyphCenters.slice(3,6));
    gl.drawArrays(gl.TRIANGLES,0,6);
  }
  function tick(now){
    if(!lastTime)lastTime=now;
    const dt=Math.min(.07,(now-lastTime)/1000);lastTime=now;
    if(playing){
      elapsed+=dt*speed();const time=timeline(elapsed);el('phase-label').textContent=time.label;renderFrame(time.p);
      if(time.done){playing=false;rafActive=false;el('pause').textContent='PLAY';}
    }
    if(!benchmarkAt)benchmarkAt=now;
    frameCount++;
    if(now-benchmarkAt>1200){performanceFPS=Math.round(frameCount*1000/(now-benchmarkAt));el('fps').textContent=(fbctx&&!fbReady?'preparing':performanceFPS+' fps');benchmarkAt=now;frameCount=0}
    if(rafActive)rafId=requestAnimationFrame(tick);else rafId=0;
  }
  function ensureRAF(){
    const shouldRun=inViewport&&!motionQuery.matches&&playing;
    rafActive=shouldRun;
    if(shouldRun&&!rafId){lastTime=0;rafId=requestAnimationFrame(tick)}
    if(!shouldRun&&rafId){cancelAnimationFrame(rafId);rafId=0;lastTime=0}
  }
  fillControls();updatePresets();hasGL=setupGL();
  el('rate').addEventListener('input',()=>{el('rateText').textContent=speed().toFixed(2)+'×'});
  el('spacing').addEventListener('input',()=>{el('spacingText').textContent=el('spacing').value+'px';renderSources();if(!playing)renderFrame(timeline(elapsed).p)});
  el('pause').addEventListener('click',()=>{playing=!playing;el('pause').textContent=playing?'PAUSE':'PLAY';if(!playing)renderFrame(timeline(elapsed).p);ensureRAF()});
  el('restart').addEventListener('click',()=>{elapsed=0;playing=true;hasStarted=true;el('pause').textContent='PAUSE';renderFrame(0);ensureRAF()});
  function freezeAt(t){playing=false;elapsed=t;el('pause').textContent='PLAY';renderFrame(timeline(elapsed).p);el('phase-label').textContent=timeline(elapsed).label;ensureRAF()}
  el('viewNormal').addEventListener('click',()=>freezeAt(.10));
  el('viewWild').addEventListener('click',()=>freezeAt(HOLD+DURATION+.12));
  el('guides').addEventListener('click',()=>{const on=slotGrid.classList.toggle('show');el('guides').setAttribute('aria-pressed',String(on))});
  el('ink').addEventListener('input',()=>{el('inkText').textContent=inkAmount();if(!hasGL)prepareFallbackFrames();if(!playing)renderFrame(timeline(elapsed).p)});
  el('roundness').addEventListener('input',()=>{el('roundText').textContent=Math.round(roundAmount()*100)+'%';if(hasGL&&!playing)renderFrame(timeline(elapsed).p)});
  el('roundness').addEventListener('change',()=>{if(!hasGL)prepareFallbackFrames()});
  el('growth').addEventListener('input',()=>{el('growthText').textContent=Math.round(growthAmount()*100)+'%';if(!hasGL)prepareFallbackFrames();if(!playing)renderFrame(timeline(elapsed).p)});
  el('adobeRescan').addEventListener('click',()=>scanAdobeFonts());
  el('readKitCSS').addEventListener('click',async()=>{
    const css=el('kitCSSPaste').value;
    if(!css.trim()){el('kitPasteResult').textContent='Paste the CSS details from Adobe Fonts first.';return}
    const entries=readProjectCssNames(css);
    await scanAdobeFonts();
    el('kitPasteResult').textContent=entries+' Adobe style declarations detected. '+allAvailable().length+' verified loaded Adobe faces. If none load, the issue is the kit stylesheet or font network—not a font-name mismatch.';
  });
  el('copyKitReport').addEventListener('click',async()=>{
    const report=formatKitReport();
    try{await navigator.clipboard.writeText(report);el('copyKitReport').textContent='REPORT COPIED'}
    catch(e){el('kitPasteSection').open=true;el('kitPasteResult').textContent='Clipboard permission denied. Open CONNECTION DETAILS below and select its report to copy.';el('copyKitReport').textContent='SEE REPORT BELOW';}
  });
  el('adobeMix').addEventListener('click',()=>applyAdobePreset('balanced'));
  el('adobeAdd').addEventListener('click',async()=>{
    const family=el('adobeFamily').value.trim();
    if(!family){el('adobeManualResult').textContent='Enter the exact CSS font-family from your Adobe Web Project.';return}
    const f=addAdobeOption(family,el('adobeWeight').value,el('adobeStyle').value,'manual');
    const exists=[...document.fonts].some(face=>cleanName(face.family).toLowerCase()===family.toLowerCase());
    if(!exists){
      el('adobeManualResult').textContent='NOT VERIFIED: '+family+' is not declared by any loaded @font-face. The published project may not have loaded or this name is different.';
      return;
    }
    await scanAdobeFonts();
    el('adobeManualResult').textContent=f?.verified
      ? 'VERIFIED: '+family+' loaded, now available for all six letters.'
      : 'NOT VERIFIED: '+family+' was declared but its font data could not be loaded. Nothing was substituted.';
  });
  el('importFonts').addEventListener('change',async(event)=>{
    const files=[...event.target.files];if(!files.length)return;
    el('importStatus').textContent='Importing '+files.length+' font file(s)…';
    const results=[];
    for(const file of files){
      try{
        const id='userfont'+(uploadedFonts.length+1);
        const name=file.name.replace(/\.(otf|ttf|woff2?)$/i,'');
        const url=URL.createObjectURL(file);
        const face=new FontFace(id,`url("${url}")`,{style:'normal',weight:'400'});
        await face.load();document.fonts.add(face);
        uploadedFonts.push({face,url,id,fileName:file.name});
        const opt={id,name:'MY FONT · '+name,family:'"'+id+'", sans-serif',style:'normal',weight:400,ink:0};
        OPTIONS.push(opt);
        for(const select of controls.querySelectorAll('.font-select')){
          const o=document.createElement('option');o.value=id;o.textContent=opt.name;select.appendChild(o)
        }
        results.push(name+' ✓');
      }catch(err){results.push(file.name+' — could not open: '+err.message)}
    }
    el('importStatus').textContent=results.join(' · ');
    renderSources();
    event.target.value='';
  });
  for(const button of el('presetBar').querySelectorAll('button[data-preset]')){
    button.addEventListener('click',()=>{
      const id=button.dataset.preset;
      if(!PRESETS.hasOwnProperty(id))return;
      if(!applyAdobePreset(id))el('adobeStatus').textContent='Adobe fonts are not loaded. WILD presets will become available once the kit is verified.';
    });
  }

  function portableState(){
    return {
      version:1,word:'shifts.',
      fonts:config.map((id,i)=>{const f=OPTIONS.find(x=>x.id===id);return {id,name:f?.name||id,family:f?.family||'',weight:f?.weight||400,style:f?.style||'normal',localFamily:localFamily[i]||''}}),
      cases:glyphCases.slice(),sizes:opticalSizes.slice(),kerns:letterKerns.slice(),rises:letterRises.slice(),
      effect:{speed:speed(),ink:inkAmount(),roundness:Math.round(roundAmount()*100),growth:Math.round(growthAmount()*100),spacing:Number(el('spacing').value)}
    };
  }
  function applyPortableState(saved){
    if(!saved||!Array.isArray(saved.fonts))return false;
    saved.fonts.slice(0,6).forEach((selection,i)=>{
      localFamily[i]=selection.localFamily||'';
      if(selection.id==='helvetica'||selection.id==='local')config[i]=selection.id;
      else{
        const match=OPTIONS.find(f=>f.family===selection.family&&Number(f.weight)===Number(selection.weight)&&f.style===selection.style);
        config[i]=match?.id||selection.id||'helvetica';
      }
    });
    if(saved.cases)glyphCases.splice(0,6,...saved.cases.slice(0,6));
    if(saved.sizes)opticalSizes.splice(0,6,...saved.sizes.slice(0,6));
    if(saved.kerns)letterKerns.splice(0,6,...saved.kerns.slice(0,6));
    if(saved.rises)letterRises.splice(0,6,...saved.rises.slice(0,6));
    const fx=saved.effect||{};
    if(fx.speed!=null)el('rate').value=fx.speed;
    if(fx.ink!=null)el('ink').value=fx.ink;
    if(fx.roundness!=null)el('roundness').value=fx.roundness;
    if(fx.growth!=null)el('growth').value=fx.growth;
    if(fx.spacing!=null)el('spacing').value=fx.spacing;
    el('rateText').textContent=speed().toFixed(2)+'×';el('inkText').textContent=inkAmount();el('roundText').textContent=Math.round(roundAmount()*100)+'%';el('growthText').textContent=Math.round(growthAmount()*100)+'%';el('spacingText').textContent=el('spacing').value+'px';
    currentPreset='custom';manualOverride=true;fillControls();updatePresets();return true;
  }
  el('copyConfig').addEventListener('click',async()=>{
    const text=JSON.stringify(portableState(),null,2);
    try{await navigator.clipboard.writeText(text);el('exportStatus').textContent='Configuration copied. Paste it into your message to Codex.'}
    catch(e){el('exportStatus').textContent='Clipboard was blocked. Use DOWNLOAD CONFIGURED HTML instead.'}
  });
  el('downloadConfigured').addEventListener('click',()=>{
    const state=portableState(),json=JSON.stringify(state).replace(/</g,'\\u003c');
    let html='<!doctype html>\n'+document.documentElement.outerHTML;
    const marker='<script>\n(() => {';
    html=html.replace(marker,'<script>window.__MC_SAVED_STATE__='+json+';<\/script>'+marker);
    const blob=new Blob([html],{type:'text/html'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='Modern-Climate-shifts-configured.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
    el('exportStatus').textContent='Configured HTML downloaded with the current word settings.';
  });

  // Support automated screenshots for quality assurance and manual frame inspection.
  window.MCTypeLab={scanAdobeFonts,adobeFonts:()=>adobeOptions.map(x=>({id:x.id,name:x.name,family:x.family,weight:x.weight,style:x.style})),renderAt:function(s){playing=false;elapsed=s;renderFrame(timeline(s).p);return timeline(s)},
    getState:()=>({fonts:config.slice(),cases:glyphCases.slice(),sizes:opticalSizes.slice(),kerns:letterKerns.slice(),rises:letterRises.slice(),ready,webgl:hasGL,framesReady:fbReady,frameCount:fbFrames.length,elapsed,fps:performanceFPS,preset:currentPreset,asymmetry:growthAmount(),roundness:roundAmount(),centers:glyphCenters.slice(),verifiedAdobe:allAvailable().length,adobeApplied:config.filter(id=>OPTIONS.find(f=>f.id===id)?.verified).length}),
    getSources:()=>({normal:canvases.normal.toDataURL('image/png'),wild:canvases.wild.toDataURL('image/png')}),
    setLetter:(i,opts)=>{if(i<0||i>5)return;const box=controls.children[i];if(opts.font){config[i]=opts.font;box.querySelector('.font-select').value=config[i]}if(opts.case){glyphCases[i]=opts.case;box.querySelector('.case-select').value=opts.case}if(opts.size){opticalSizes[i]=opts.size;box.querySelector('.size-field').value=opts.size}if(opts.kern!==undefined){letterKerns[i]=opts.kern;box.querySelector('.kern-field').value=opts.kern}if(opts.rise!==undefined){letterRises[i]=opts.rise;box.querySelector('.rise-field').value=opts.rise}manualOverride=true;currentPreset='custom';updatePresets();renderSources();describeAdobeUsed()},
    setPreset:(name)=>{el('presetBar').querySelector('[data-preset="'+name+'"]').click()},
    getRequestedFonts:()=>requestedStatus().map(x=>({label:x.label,key:x.key,loaded:!!x.face,cssFamily:x.face?.rawFamily,weight:x.face?.weight,style:x.face?.style})),
    getAdobeReport:()=>({kitCSS:!!el('adobeKitCSS').sheet,report:formatKitReport(),declared:[...document.fonts].map(f=>({family:f.family,weight:f.weight,style:f.style,status:f.status})),verified:allAvailable().map(f=>({family:f.rawFamily,weight:f.weight,style:f.style})),selected:config.slice()})};
  const run=async()=>{
    // Register load/error listeners BEFORE awaiting any font requests.
    const link=el('adobeKitCSS');
    link.addEventListener('load',()=>scanAdobeFonts());
    link.addEventListener('error',()=>{
      if(!allAvailable().length){
        el('adobeStatus').textContent='Adobe kit stylesheet failed to load; no Adobe fonts are being used.';
        el('adobeTag').textContent='KIT uts1rvt · LOAD FAILED';
      }
    });
    // Only request the NORMAL base; WILD uses nothing but verified Adobe faces.
    await Promise.race([document.fonts.load(fontString(NORMAL,80)).catch(()=>[]),new Promise(r=>setTimeout(r,3200))]);
    await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1200))]);
    await scanAdobeFonts();
    if(window.__MC_SAVED_STATE__)applyPortableState(window.__MC_SAVED_STATE__);
    renderSources();
    window.dispatchEvent(new CustomEvent('mc-shifts-engine-ready'));
    if(motionQuery.matches){elapsed=HOLD+DURATION;playing=false;renderFrame(1);el('phase-label').textContent='WILD · REDUCED MOTION';el('pause').textContent='PLAY'}
    if(document.fonts?.addEventListener){
      let timer;
      document.fonts.addEventListener('loadingdone',()=>{
        clearTimeout(timer);
        timer=setTimeout(()=>{if(!scanning)scanAdobeFonts()},450);
      });
    }
  };
  run();
})();
