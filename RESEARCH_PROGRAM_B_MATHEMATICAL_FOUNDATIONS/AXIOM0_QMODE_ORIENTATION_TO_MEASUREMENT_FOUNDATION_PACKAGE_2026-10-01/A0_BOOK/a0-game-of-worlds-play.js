(function(){
  'use strict';
  const $=id=>document.getElementById(id),frames={life:$('lifeFrame'),domains:$('domainFrame'),numbers:$('numberFrame'),cube:$('cubeFrame')},ready={life:false,domains:false,numbers:false,cube:false},states={},views={life:'rooms',domains:'domains',numbers:'cathedral',cube:'instrument'},orbits={life:false,domains:false,numbers:false,cube:false};
  const names={life:'LIFE',domains:'THREE DOMAINS',numbers:'NUMBER LENS',cube:'IOI WORLD CUBE'},groups={life:'lifeLenses',domains:'domainLenses',numbers:'numberLenses',cube:'cubeLenses'},picks={life:'pickLife',domains:'pickDomains',numbers:'pickNumbers',cube:'pickCube'},urls={domains:'assets/game-of-worlds-play/three-domain-transition-test/index.html',numbers:'assets/game-of-worlds-play/numbers/index.html',cube:'assets/game-of-worlds-play/ioi-world-cube/index.html?embed=a0'},marquees={life:{kicker:'01 · SOURCE GAME',name:'LIFE',tagline:'A living field.',lead:'Eine Regel setzt das Feld in Bewegung. Deine Ansicht darf wechseln; die Generation bleibt dieselbe.',note:'Wähle eine Ansicht; PLAY bewegt die Welt, nicht den Blick.'},domains:{kicker:'02 · CARRIER GAME',name:'THREE DOMAINS',tagline:'One address. Three operators.',lead:'Chemistry, LIFE und Physics bewegen sich getrennt auf demselben Generationstakt; der Joint liest ihre Beziehung.',note:'Atlas oder Detail wählen; PLAY bewegt alle drei Operatoren und den abgeleiteten Joint.'},numbers:{kicker:'03 · READOUT GAME',name:'NUMBER LENS',tagline:'Nine ways to read.',lead:'Ein 3×3-Feld öffnet neun Lesarten. Die gewählte Linse fokussiert — sie schreibt nicht in die Quelle zurück.',note:'Regel und Linse wählen; PLAY bewegt nur den ausgewählten Zahlenlauf.'},cube:{kicker:'04 · INSPECT / RETURN',name:'IOI WORLD CUBE',tagline:'One carrier. Controlled readings.',lead:'Der source-bound GLB bündelt Blue Body, Adressschicht, Seitenregister, Red-Balloon-Linse und White Return als getrennte Ansichten desselben Trägers.',note:'Die Tour führt durch den Würfel. TESSAREC³ ordnet die Operatoren; sie erzeugt keine neue Forschungsidentität.'},pulse:{kicker:'00 · THE 3+1 GAME',name:'ONE PULSE',tagline:'One clock. Many worlds.',lead:'Verbinde LIFE, Three Domains und Number Lens. Ein bestätigter Puls wird Quelle, Träger, Fokus und Return.',note:'CONNECT THE WORLDS bestätigt die gemeinsame Adresse; danach werden PLAY und die beiden weiteren Ansichten frei.'}};let active='life',hood=false,compactAtlas=true,pendingNumberRule='',pendingNumberView='',pendingNumberMeter='';
  const guides={life:{title:'Eine Form lebt. Du steuerst Zeit und Blick getrennt.',human:'Eine Startform verändert sich Schritt für Schritt.',action:'PLAY lässt sie laufen; +1 zeigt genau den nächsten Schritt. Die Ansichten zeigen dieselbe Generation anders.',boundary:'Orbit und Ansichtswechsel bewegen den Blick, nicht die Regel. Beobachtung ist noch keine Erklärung.'},domains:{title:'Drei Welten zuerst. Der +1-Joint macht ihre Beziehung lesbar.',human:'Chemistry, LIFE und Physics erscheinen als drei große, eigenständige Felder. Der vierte Punkt ist ihr abgeleiteter Joint.',action:'Beginne mit 3+1. Öffne danach Channels für die Übersetzung und den Atlas für alle neun Ansichten.',boundary:'Der Joint ist kein vierter Operator und schreibt nicht zurück. Pink bezeichnet einen Kanal, nicht die ganze Maschine.'},numbers:{title:'Eine Adresse, mehrere Lesarten. Fokus ist nicht Ursache.',human:'Neun Ansichten beleuchten denselben Zahlenlauf aus verschiedenen Richtungen.',action:'Wähle eine Regel und danach eine Linse. Flip verändert die Seite; TOUCH prüft die Kodierung am X.',boundary:'Eine gleiche Ziffer oder Kontur belegt noch keine Identität, Kopplung oder physikalische Bedeutung.'},cube:{title:'Ein Träger, viele Lesarten. Der Cube ist Inspektion und Return.',human:'Du siehst den IOI-GLB mit Blue Body, Kanten, Adressschicht, Beobachterrollen und offenen Shadow-Linsen.',action:'Starte die beschriftete Tour im Cube oder wähle Camera, Maps, Sheets, Paths und Inspect direkt.',boundary:'Der Cube ist kein vierter Pulse-Operator. View-Presets, Zahlenadressen und sichtbare Nähe sind keine neue mathematische Relation.'},pulse:{title:'Ein Takt verbindet die Räume, ohne sie gleichzusetzen.',human:'Du siehst Quelle, Träger und Lesefeld als einen geführten Weg.',action:'Verbinde die Welten und folge dem Puls von LIFE über 3+1 zur Number Lens.',boundary:'Gemeinsame Adresse bedeutet synchrones Lesen — nicht eine gemeinsame Substanz oder Rückwirkung.'}};
  function installCorridorEntry(){const select=$('numberRule');if(typeof select?.querySelector!=='function'||typeof document.createElement!=='function')return;const sequenceGroup=select.querySelector('optgroup')||select;for(const [value,label]of [['corridor','69 → C100 · Transition Corridor'],['returnbridge','W7 / W8 · Return Bridge']])if(!select.querySelector('option[value="'+value+'"]')){const option=document.createElement('option');option.value=value;option.textContent=label;sequenceGroup.appendChild(option)}const workshop=document.querySelectorAll('#numberLenses details.lens-menu')[1]?.querySelector?.('div');for(const [value,label]of [['ftr231','231 FTR · Retained Relation'],['qrt20','QRT20 Stillpoint Bridge · r18'],['shadowclock','Modular Shadow Clock · πₘ'],['synoptic','Game of Worlds 2.0 · Sixfold'],['returnbridge','W7 / W8 · Return Bridge'],['corridor','69 → C100 · Register']])if(workshop&&!workshop.querySelector('[data-view="'+value+'"]')){const button=document.createElement('button');button.dataset.view=value;button.textContent=label;workshop.prepend(button)}}
  installCorridorEntry();
  urls.numbers+='?v=xix-clock-invariants';
  function setGuide(kind){const guide=guides[kind];if(!guide||!$('playGuide'))return;$('playGuide').dataset.world=kind;$('playGuideTitle').textContent=guide.title;$('playGuideHuman').textContent=guide.human;$('playGuideAction').textContent=guide.action;$('playGuideBoundary').textContent=guide.boundary;}
  function setMarquee(kind){const card=marquees[kind];if(!card)return;$('gameMarquee').dataset.world=kind;$('gameMarqueeKicker').textContent=card.kicker;$('gameMarqueeName').textContent=card.name;$('gameMarqueeTagline').textContent=card.tagline;$('gameMarqueeLead').textContent=card.lead;$('playLensNote').textContent=card.note;setGuide(kind);for(const item of document.querySelectorAll('.play-sequence [data-route]'))item.classList.toggle('is-current',item.dataset.route===kind);}
  window.A0GameMarquee=Object.freeze({set:setMarquee});
  function send(kind,action,value){if(ready[kind])frames[kind].contentWindow.postMessage({type:'worlds-play-command',action,value},'*')}
  function controls(){
    const fibonacciReturn=$('fibonacciCubeReturn');
    if(fibonacciReturn)fibonacciReturn.hidden=active!=='numbers'||$('numberRule').value!=='fibonacci'||views.numbers!=='spiral';
    const s=states[active],wheels=active==='numbers'&&views.numbers==='wheels',beatSync=wheels&&s?.beatSync,audioProbe=wheels&&s?.audioProbe;for(const id of ['play','step','reset'])$(id).disabled=!ready[active]||Boolean(beatSync||(audioProbe&&id!=='play'));$('numberFlip').disabled=$('numberTouch').disabled=!ready.numbers||views.numbers==='parallel';$('numberRule').disabled=!ready.numbers;$('seed').disabled=!ready.life;$('play').textContent=wheels?(beatSync?'Zahlenlauf am Beat':audioProbe?(s.running?'Klickprobe pausieren':'Klickprobe neu starten'):s?.running?'Zahlenlauf pausieren':'Zahlenlauf ▶'):(s?.running?'PAUSE Ⅱ':'PLAY ▶');$('reset').textContent=wheels?'Zahlenlauf zurücksetzen':'↺ Start';$('play').setAttribute('aria-pressed',String(Boolean(s?.running)));$('position').textContent=beatSync?s.status.replace(/^Paused/,'Beat-Sync'):s?s.status:'Welt lädt …';$('loop').checked=s?s.loop:true;$('orbit').disabled=!ready[active]||active==='domains'||active==='numbers'&&['rails','qrt20','ftr231','corridor','returnbridge','synoptic','elevator','joint','shadowclock','mixer','rgb','trinity','pq','groups','wheels','cathedral','parallel'].includes(views.numbers)||active==='life'&&!['rooms','boundary'].includes(views.life);$('orbit').setAttribute('aria-pressed',String(orbits[active]));}
  function density(){const visible=active==='domains'&&views.domains==='atlas'&&!hood;$('viewSize').hidden=!visible;$('viewSize').setAttribute('aria-pressed',String(compactAtlas));$('viewSize').textContent=compactAtlas?'Atlas · kompakt':'Atlas · groß';$('playWindow').dataset.density=visible&&compactAtlas?'compact':'fit';if(active==='domains')send('domains','density',compactAtlas?'compact':'fit');}
  function choose(kind){if(!Object.hasOwn(frames,kind))return;if(kind!==active){send(active,'pause');orbits[active]=false;active=kind;}setMarquee(kind);
    try{window.localStorage?.setItem('nexah.arkade.lastWorld',kind)}catch{}
    for(const k of Object.keys(frames)){frames[k].hidden=k!==kind;$(groups[k]).hidden=k!==kind;$(picks[k]).setAttribute('aria-pressed',String(k===kind));}
    for(const button of document.querySelectorAll('#'+groups[kind]+' [data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===views[kind]));
    $('playDock').hidden=kind==='cube';$('hood').hidden=kind==='cube';$('numberFlip').hidden=kind!=='numbers';$('numberTouch').hidden=kind!=='numbers';$('seedLabel').hidden=kind!=='life';$('numberRuleLabel').hidden=kind!=='numbers';
    if(urls[kind]&&!frames[kind].getAttribute('src'))frames[kind].src=urls[kind];
    send(kind,'view',views[kind]);send(kind,'hood',hood);send(kind,'speed',$('speed').value);density();title();controls();
  }
  function title(){if($('gameMarquee')?.dataset.world==='pulse')return;if(active==='numbers')$('playLensNote').textContent=views.numbers==='wheels'?'Für den Groove im Doppelrad auf „Beat starten“ klicken.':marquees.numbers.note;$('viewNote').textContent=active==='cube'?'A0 INSPECT · Tour, Karte und GLB bleiben source-bound · Matrix und Cube sind zwei Register derselben Rückbindung.':active==='numbers'?'PLAY verändert den Zahlenzustand · Flip wechselt nur die Ansichtsseite · TOUCH prüft die Kodierung am X.':active==='domains'?'PLAY bewegt alle drei Welten und den +1-Punkt · die gewählte Linse bleibt stehen.':'Ziehen zum Erkunden · PLAY bewegt die Welt · Orbit bewegt nur den Blick.';$('sceneName').textContent=names[active]+' · '+(active==='cube'?'A0 INSPECT':hood?'Motorhaube':document.querySelector('#'+groups[active]+' [data-view="'+views[active]+'"]')?.textContent||views[active]);$('hood').setAttribute('aria-pressed',String(hood));}
  window.addEventListener('message',event=>{const kind=Object.keys(frames).find(k=>frames[k].contentWindow===event.source);if(!kind||event.data?.type!=='worlds-play-state')return;ready[kind]=true;states[kind]=event.data;if(typeof event.data.orbit==='boolean')orbits[kind]=event.data.orbit;if(kind==='numbers'&&event.data.navigationView){if(pendingNumberView&&event.data.navigationView!==pendingNumberView){}else{views.numbers=event.data.navigationView;if(event.data.navigationView===pendingNumberView)pendingNumberView='';for(const b of document.querySelectorAll('#numberLenses [data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===views.numbers));title();}}if(kind==='numbers'&&event.data.side)$('numberFlip').setAttribute('aria-pressed',String(event.data.side==='back'));
    if(event.data.ready){if(kind==='numbers')sendNumberRule();send(kind,'view',kind==='numbers'&&pendingNumberView?pendingNumberView:views[kind]);if(kind==='numbers')sendNumberMeter();send(kind,'hood',hood);send(kind,'speed',$('speed').value);if(kind==='domains')send(kind,'density',compactAtlas?'compact':'fit');if(kind!==active)send(kind,'pause');}
    if(kind==='numbers'&&['euler','fibonacci','zero','repunit','dyadic','sevenword','corridor','returnbridge','carrier','elevator','sumlift','mixer','pq','groups','wheels'].includes(event.data.rule))$('numberRule').value=event.data.rule;controls();
  });
  for(const k of Object.keys(picks))$(picks[k]).onclick=()=>choose(k);
  $('play').onclick=()=>send(active,'play');$('step').onclick=()=>send(active,'step');$('reset').onclick=()=>send(active,'reset');$('loop').onchange=()=>send(active,'loop',$('loop').checked);$('speed').onchange=()=>send(active,'speed',$('speed').value);$('seed').onchange=()=>send('life','seed',$('seed').value);
  $('numberFlip').onclick=()=>send('numbers','flip');$('numberTouch').onclick=()=>send('numbers','touch');
  $('numberRule').onchange=()=>{orbits.numbers=false;send('numbers','rule',$('numberRule').value);const v={sevenword:'rails',corridor:'corridor',returnbridge:'returnbridge',elevator:'elevator',sumlift:'joint',mixer:'mixer',pq:'pq',groups:'groups',wheels:'wheels'}[$('numberRule').value];if(v){views.numbers=v;for(const b of document.querySelectorAll('#numberLenses [data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===v));send('numbers','view',v)}title();controls()};
  $('hood').onclick=()=>{hood=!hood;send(active,'hood',hood);density();title();};$('orbit').onclick=()=>{orbits[active]=!orbits[active];send(active,'orbit',orbits[active]);controls();};
  $('viewSize').onclick=()=>{compactAtlas=!compactAtlas;density();};
  for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>{if(!button.closest('#'+groups[active]))return;views[active]=button.dataset.view;if(active==='numbers'){const shortcutRule={rails:'dyadic',qrt20:'sevenword',ftr231:'sevenword',corridor:'corridor',returnbridge:'returnbridge',synoptic:'returnbridge',elevator:'elevator',joint:'sumlift',shadowclock:'sumlift',wheels:'wheels'}[views.numbers];if(shortcutRule){orbits.numbers=false;$('numberRule').value=shortcutRule;send('numbers','rule',shortcutRule)}}hood=false;for(const b of document.querySelectorAll('#'+groups[active]+' [data-view]'))b.setAttribute('aria-pressed',String(b===button));send(active,'view',views[active]);send(active,'hood',false);density();const menu=button.closest('details');if(menu&&typeof menu==='object'){menu.open=false;menu.querySelector('summary')?.focus();}title();controls();};
  const piBreathOpen = $('numberPiBreathOpen');
  if (piBreathOpen) piBreathOpen.onclick = () => {
    if (!ready.numbers || active !== 'numbers') return;
    piBreathOpen.closest('details').open = false;
    send('numbers', 'pi-breath');
  };
  const lensMenus=document.querySelectorAll('details.lens-menu');for(const menu of lensMenus)menu.addEventListener('toggle',()=>{if(menu.open)for(const other of lensMenus)if(other!==menu)other.open=false;});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')for(const menu of lensMenus)if(menu.open){menu.open=false;menu.querySelector('summary')?.focus();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const kind of Object.keys(frames)){send(kind,'pause');orbits[kind]=false;}});
  for(const kind of Object.keys(frames))frames[kind].addEventListener('load',()=>frames[kind].contentWindow.postMessage({type:'worlds-play-command',action:'hello'},'*'));
  frames.life.contentWindow.postMessage({type:'worlds-play-command',action:'hello'},'*');setMarquee(active);density();controls();
  function sendNumberRule(){
    if(!pendingNumberRule)return;
    send('numbers','rule',pendingNumberRule);
    pendingNumberRule='';
  }
  function sendNumberMeter(){
    if(!pendingNumberMeter)return;
    send('numbers','wheel-meter',pendingNumberMeter);
    pendingNumberMeter='';
  }
  function route(){
    const query=new URLSearchParams(window.location.search);
    const backloop=['backloop-field','qrt20-timbre'].includes(query.get('rev'));
    let requested=query.get('world')||(backloop?'numbers':'');
    const requestedView=query.get('view')||(backloop?'wheels':'');
    const requestedRule=query.get('rule')||(backloop?'wheels':'');
    const requestedMeter=query.get('meter')||(backloop?'7/8':'');
    const hash=window.location.hash.slice(1);
    if(Object.hasOwn(frames,hash))requested=hash;
    if(!requested)try{requested=window.localStorage?.getItem('nexah.arkade.lastWorld')||''}catch{}
    if(!Object.hasOwn(frames,requested))return;
    const viewButtons=document.querySelectorAll('#'+groups[requested]+' [data-view]');
    if(Array.from(viewButtons).some(button=>button.dataset.view===requestedView)){
      views[requested]=requestedView;
      if(requested==='numbers')pendingNumberView=requestedView;
    }
    if(requested==='numbers'){
      const numberRule=$('numberRule');
      if(Array.from(numberRule.options).some(option=>option.value===requestedRule)){
        pendingNumberRule=requestedRule;
        numberRule.value=requestedRule;
      }
      if(requestedRule==='wheels'&&requestedMeter==='7/8')pendingNumberMeter=requestedMeter;
    }
    if(requested==='numbers'&&ready.numbers)sendNumberRule();
    choose(requested);
    if(requested==='numbers'&&ready.numbers)sendNumberMeter();
  }
  window.addEventListener('hashchange',route);route();
})();
