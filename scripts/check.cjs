// Проверка содержимого архива и расчётов. Сетевые подключения не требуются.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const {services,quote}=require('../app/quote.cjs'),order=require('../app/demo/order.json'),more=require('../app/more.json')
const dir=path.join(__dirname,'..','app','demo')
const read=f=>fs.readFileSync(path.join(dir,f),'utf8')
const flight=html=>[...html.matchAll(/self\.__next_f\.push\((\[1,".*?"\])\)<\/script>/gs)].map(m=>JSON.parse(m[1])[1]).join('')
const first=JSON.parse(flight(read('lenta.html')).match(/"girls":(\[.*?\]),"order":/s)[1])
const all=[...first,...more]
assert.deepEqual(all.map(x=>x.slug),order)
let count=0,offers=0,pics=0,voices=0
for(const p of all){
 const {slug}=p
 assert(read('g/'+slug+'.html').includes(p.name))
 if(p.voiceUrl){
  assert(fs.existsSync(path.join(dir,p.voiceUrl)),p.voiceUrl)
  voices++
 }
 for(const f of p.photos){assert(fs.existsSync(path.join(dir,f)),f);pics++}
 for(const svc of services(slug)){
  offers++
  for(let minutes=svc.minMinutes;minutes<=svc.maxMinutes;minutes+=30){
   const input={serviceId:svc.id,minutes,startsAt:'2026-12-28T15:00:00.000Z'}
   const response=quote(slug,input)
   assert(response.ok)
   assert.equal(response.data.totalCents,Math.round(minutes/60*svc.priceCentsPerHour))
   assert.equal(response.data.totalCents,response.data.serviceCents+response.data.feeCents)
   assert.equal(response.data.freeCancelUntil,'2026-12-28T13:00:00.000Z')
   count++
  }
 }
}
console.log({profiles:order.length,photos:pics,voiceSamples:voices,services:offers,priceChecks:count})

