const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
try{
const base=pathToFileURL(__dirname+'/').href,url=base+'A0_SCIENCE.html?view=patternleser'
for(const second of [false,true]){
const count=second?24:22,file=second?"A0_PATTERNLESER_ATLAS_II.html":"A0_PATTERNLESER_ATLAS.html"
for (const width of [1280,390]){const p=await b.newPage({viewport:{width,height:844}});p.setDefaultTimeout(5000);const errors=[];p.on('pageerror',e=>errors.push(e.message));const path=base+file
await p.goto(path);await p.screenshot({path:'/tmp/prAtlas'+width+'.png'})
await p.click('.cover .turn');await p.locator('.leaf').waitFor();await p.click('.turn')
const links=[]
for(let n=1;n<=count;n++){
await p.locator('.line small').filter({hasText:'Tafel '+String(n).padStart(2,'0')+' / '+count}).waitFor();const a=p.locator('.art img');await a.waitFor();await a.evaluate(t=>t.decode());assert.equal(new URL(p.url()).hash,'#tafel-'+String(n).padStart(2,'0'));assert(await a.evaluate(t=>t.naturalWidth>0&&document.documentElement.scrollWidth<=innerWidth),'layout '+n)
links.push(...await p.locator('.probe a').evaluateAll(l=>l.map(a=>[a.href,location.hash])))
if(n===2){await p.screenshot({path:'/tmp/prPage'+width+'.png'});await p.click('.art');await p.click('#enlarge');await p.keyboard.press('Escape')}
await p.click('.turn')}
await p.locator('.leaf').waitFor();await p.click('.turn');await p.locator('.index').waitFor();assert.equal(await p.locator('.trial').count(),count+3);assert.equal(new Set(links.map(v=>v[0])).size,count+3);console.log(width,'book OK',errors)
await p.goto(links[0][0]);for(const [href,back] of links){
if(p.url()!==href)await p.goto(href)
const key=href.split('#probe-')[1]
await p.waitForFunction(k=>document.querySelector('[data-oct=mode]').value===k,key)
await p.locator('#pr-reading a[href$="'+file+back+'"]').waitFor();assert.equal(await p.locator('#pr-reading a').first().evaluate(t=>t.href),path+back)}
await p.click('#pr-reading a');await p.locator('.art').waitFor();assert.equal(p.url(),path+'#tafel-'+count);console.log(width,count+3,'trial returns',errors);assert.deepEqual(errors,[])
await p.goto(url+'#patternleser-gallery')
await p.locator('#pr-plate-1').waitFor()
assert.equal(await p.locator('.pr-grid a[href*="'+file+'"]').count(),count)
await p.click('#pr-plate-2 a[href*="'+file+'"]')
await p.waitForURL(path+'#tafel-02')
await p.locator('.art').waitFor()
await p.keyboard.press('ArrowLeft')
await p.waitForURL(path+'#tafel-01')
console.log(width,'gallery + keyboard OK')
await p.close()}}
}finally{await b.close()}
})()
