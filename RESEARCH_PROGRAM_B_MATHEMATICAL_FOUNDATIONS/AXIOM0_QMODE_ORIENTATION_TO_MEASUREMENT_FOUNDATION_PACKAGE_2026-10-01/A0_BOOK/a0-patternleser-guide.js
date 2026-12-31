;(()=>{
 if(!document.body.classList.contains('patternleser-focus-view'))return
 const by=id=>document.getElementById(id)
 const intro=by('patternleser-einstieg'),lab=by('patternleser-oct'),gallery=by('pr-gallery')
 const guide=by('pr-guide')
 const tour=[
  ['form','oct','Welche Form passt?','Sechs Punkte, zwei mögliche Körper. Vergleiche ihre Umrisse und das gemeinsame Spektrum.'],
  ['trace','trace','Was kam zuerst?','Drei Bilder haben ihre Zeitstempel verloren. Blende die Spur des vorigen Bildes ein.'],
  ['axis','axis','Was hat sich bewegt?','Die blaue Marke wandert. Drehe zur Gegenprobe alles andere in die Gegenrichtung.']]
 const plates=Array.from(gallery.querySelectorAll('.pr-grid article'))
 const mode=lab.querySelector('[data-oct=mode]')
 const number=key=>String([...mode.options].findIndex(x=>x.value===key)+1).padStart(2,'0')
 guide.innerHTML='<small>RUNDGANG　 /　 DREI VERSUCHE</small><h2>Was fehlt auf diesem Bild?</h2><p>Beginne mit der Form. Gib dem Bild dann ein Gedächtnis. Prüfe zuletzt, ob du der Markierung vertrauen kannst, an der du die Bewegung abliest.</p><div>'+tour.map(([id,img,title,copy],i)=>'<a href="#probe-'+id+'"><img src="assets/a0-pascal-'+img+'.svg" alt=""><span><small>0'+(i+1)+'　 /　 VERSUCH '+number(id)+'</small><b>'+title+'</b>'+copy+'<strong>Ausprobieren →</strong></span></a>').join('')+'</div><nav><a href="#patternleser-zeugenprobe">Zwei Wege selbst vergleichen ↓</a><a href="#patternleser-gallery">'+plates.length+' Tafeln</a><a href="#patternleser-facts">Alle '+mode.options.length+' Versuche im Überblick</a></nav>'
 intro.prepend(guide)
 const atlasKeys='mag form phase blind pair gold time three asym mat trace sparse angular drift band reference common external axis tmref frame return change precision'.split(' ')
 const atlasLink=key=>{
  const i=atlasKeys.indexOf(['rule','prev','key'].includes(key)?'form':key)
  if(i<0)return ''
  const num=String(i+1).padStart(2,'0')
  const first=i<22?'<a href="A0_PATTERNLESER_ATLAS.html#tafel-'+num+'">Atlas I · Tafel '+num+'</a>':''
  const second='<a href="A0_PATTERNLESER_ATLAS_II.html#tafel-'+num+'">Atlas II · Tafel '+num+'</a>'
  return new URLSearchParams(location.search).get('atlas')==='2'?second+first:first+second
 }
 const bar=document.createElement('nav')
 bar.id='pr-reading'
 bar.setAttribute('aria-label','Rundgang und Rückweg')
 lab.prepend(bar)
 const nextView='<a class="pr-advance" href="NEXT_OBSERVATION/sco.html#messung">Welche Beobachtung lohnt sich als Nächstes? →</a>'
 lab.querySelector('[data-oct=precisionhelp]')?.insertAdjacentHTML('beforeend','<p>Am Ring hast du geprüft, ob die Genauigkeit reicht. Bei zwei Sternen entscheidest du selbst, welche Messung genauer werden soll.</p>'+nextView)
 plates.forEach((card,i)=>{card.id='pr-plate-'+(i+1);card.tabIndex=-1;card.querySelector('div').insertAdjacentHTML('beforeend',atlasLink(card.querySelector('a').hash.slice(7)))})
 function render(){
  const key=mode.value,n=tour.findIndex(t=>t[0]===key),card=plates.find(c=>c.querySelector('a').hash==='#probe-'+key)
  bar.innerHTML=atlasLink(key)+(key==='precision'?nextView:'')+'<a href="#pr-guide">← Einstieg</a>'+(card?'<a href="#'+card.id+'">Galerie · '+card.id.split('-').pop()+'</a>':'')+'<a href="#patternleser-facts">Factsheet</a>'+(n<0?'':'<a class="pr-advance" href="'+(n===2?'#patternleser-facts':'#probe-'+tour[n+1][0])+'">'+(n===2?'Rundgang abschließen':(n+1)+' / 3 · Weiter zu „'+tour[n+1][2]+'“')+' →</a>')
 }
 // Make direct links reproduce the selected trial even after using the local arrows.
 const sync=()=>{if(!lab.closest('[hidden]')&&by('patternleser-pascal')?.hidden===false){
  const hash='#probe-'+mode.value
  if(location.hash!==hash)history.replaceState(null,'',hash)
  render()
 }}
 lab.addEventListener('click',e=>{if(e.target.closest('[data-oct=steps] button,[data-oct=back],[data-oct=next]'))sync()})
 mode.addEventListener('change',sync)
 function update(){
  render()
  const target=by(location.hash.slice(1))
  if(target&&(target===guide||plates.includes(target)))requestAnimationFrame(()=>{
    if(plates.includes(target))target.focus({preventScroll:true})
    target.scrollIntoView({block:target===guide?'start':'center'})
  })
 }
 window.addEventListener('hashchange',update)
 if(location.hash==='#pr-guide'||location.hash.startsWith('#pr-plate-'))window.dispatchEvent(new Event('hashchange'))
 update()
})()
