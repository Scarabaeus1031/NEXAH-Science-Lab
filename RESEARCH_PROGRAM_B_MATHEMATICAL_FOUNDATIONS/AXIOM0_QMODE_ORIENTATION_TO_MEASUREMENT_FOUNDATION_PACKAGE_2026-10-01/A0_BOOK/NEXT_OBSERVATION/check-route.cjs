const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
try{
for(const width of [1280,390]){
 const p=await b.newPage({viewport:{width,height:900}});p.setDefaultTimeout(4000)
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 const atlas=pathToFileURL(__dirname+'/../A0_PATTERNLESER_ATLAS_II.html').href+'#tafel-24'
 await p.goto(atlas);await p.click('.probe a[href$="probe-precision"]')
 await p.click('#pr-reading a[href$="messung"]')
 await p.click('#b');console.log(width,await p.innerText('#result'))
 await p.selectOption('#goal',{index:1});await p.click('#a');console.log(await p.innerText('#result'))
 await p.click('#backlinks a[href="vier.html"]');await p.click('#guess button:nth-child(2)')
 for(const t of ['main','other']){
 await p.click('#'+t)
 for(let i=0;i<6;i++){await p.locator('#tabs button').nth(i).click();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
 }
 await p.click('header a[href$="messung"]');await p.click('#backlinks a[href$="precision"]');await p.click('#pr-reading a[href$="tafel-24"]');await p.waitForURL(atlas)
 assert.deepEqual(errs,[]);console.log('roundtrip ok');await p.close()
}
}finally{await b.close()}
})()
