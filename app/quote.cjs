const fs=require('node:fs')
const path=require('node:path')
const catalogue=new Map()
function services(slug){
 if(!catalogue.has(slug)){
  const html=fs.readFileSync(path.resolve(__dirname,'demo/g/'+slug+'.html'),'utf8')
  const payload=[...html.matchAll(/self\.__next_f\.push\((\[1,".*?"\])\)<\/script>/gs)].map(m=>JSON.parse(m[1])[1]).join('')
  const data=JSON.parse(payload.match(/"services":(\[.*?\]),"covers"/s)[1])
  catalogue.set(slug,data)
 }
 return catalogue.get(slug)
}
// В карточках цена уже включает комиссию. Валюта и USDT показываются только на клиенте.
function quote(slug,input){
 const svc=services(slug).find(x=>x.id===input.serviceId)
 if(!svc||!Number.isInteger(input.minutes)||input.minutes<svc.minMinutes||input.minutes>svc.maxMinutes||input.minutes%30!==0)
  return {ok:false,error:'Выбери доступную длительность.'}
 const at=Date.parse(input.startsAt)
 if(!Number.isFinite(at))return {ok:false,error:'Выбери время начала.'}
 const minutes=input.minutes,totalCents=Math.round(svc.priceCentsPerHour*minutes/60)
 const serviceCents=Math.round(totalCents/1.10)
 const freeCancelBeforeMinutes=120
 return {ok:true,data:{minutes,serviceCents,feeCents:totalCents-serviceCents,vatRate:0,vatCents:0,totalCents,lateCancelCents:Math.round(totalCents*.25),freeCancelBeforeMinutes,freeCancelUntil:new Date(at-freeCancelBeforeMinutes*60000).toISOString()}}
}
function action(req,slug,send){
 let chars=''
 req.setEncoding('utf8')
 req.on('data',b=>{if(chars.length<16384)chars+=b})
 req.on('end',()=>{
  let data
  try{data=quote(slug,JSON.parse(chars)[0])}catch{data={ok:false,error:'Заказ доступен только в локальном демо.'}}
  send(200,'text/x-component','0:{"a":"$@1","f":"","b":"demo"}\n1:'+JSON.stringify(data)+'\n')
 })
}
module.exports={quote,services,action}

