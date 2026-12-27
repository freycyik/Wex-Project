// Восстанавливает следующую порцию карточек из сохранённых страниц анкет.
// Входные страницы остаются без изменений. Для сборки нужен только Node.js.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const app = path.join(__dirname, '..', 'app')
const read = p => fs.readFileSync(path.join(app, 'demo', p), 'utf8')
const order = JSON.parse(read('order.json'))
const decode = text => [...text.matchAll(/self\.__next_f\.push\((\[1,".*?"\])\)<\/script>/gs)]
  .map(m => JSON.parse(m[1])[1]).join('')
const first = decode(read('lenta.html'))
const cards = JSON.parse(first.match(/"girls":(\[.*?\]),"order":/s)[1])
assert.deepEqual(cards.map(g => g.slug), order.slice(0,cards.length))
const euro = cents => (cents / 100).toFixed(2).replace('.',',') + '\u00a0€'
function collect(slug){
  const src = decode(read('g/'+slug+'.html'))
  const pick = (rx, label) => {
    const m = src.match(rx)
    assert.ok(m,'Missing '+label+' for '+slug)
    return m[1]
  }
  const svc = JSON.parse(pick(/"services":(\[.*?\]),"covers"/s,'services'))
  const shots = JSON.parse(pick(/"shots":(\[.*?\]),"name"/s,'photos')).map(x => x.url)
  const info = JSON.parse(pick(/"ona":(\{"imya":.*?"ocenki":\{[^}]+\}\})/s,'rating'))
  const review = JSON.parse(pick(/"list":(\[\{"id":.*?\}?\]),"\w+":/s,'reviews'))
  const tagline = JSON.parse(pick(/"className":"\w+_tag","children":("(?:[^"\\]|\\.)*")/,'tagline'))
  const bio = JSON.parse(pick(/"aria-label":"О себе".*?\{"text":("(?:[^"\\]|\\.)*")/s,'biography'))
  const when = pick(/ui-st--(?:later|today).*?"children":"((?:Сегодня|Завтра) с \d\d?:\d\d)"/s,'availability')
  const sessions = +pick(/"children":(\d+)\}\],\["\$","small",null,\{"children":"сесси/,'sessions')
  const voice = src.match(/"src":"([^"]+\/voice\.wav)","sec":(\d+)/)
  const track = src.match(/"src":"([^"]+\/track\.mp3)","title":"([^"]+)"/)
  // Длительность дорожек Иры и Оли взята из метаданных локальных файлов проекта.
  const cover = (size,quality) => '/_next/image?url='+encodeURIComponent(shots[0])+'&w='+size+'&q='+quality
  const priceFromCents = Math.min(...svc.map(s=>s.priceCentsPerHour))
  const icon = s=>s.kind==='watch'?/аниме/i.test(s.title)?'anime':'film':s.kind==='talk'?'voice':s.game||'pad'
  const chips = []
  for(const s of svc){
    const label = s.gameTitle || (s.kind==='watch'?'Кино':'Общение')
    if (!chips.some(c=>c.label===label)) chips.push({icon:icon(s),label,sub:s.pro||null})
  }
  for (const url of shots) assert.ok(fs.existsSync(path.join(app,'demo',url)),url)
  return {
    slug, name:info.imya, verified:src.includes('Возраст проверен'), face:cover(256,75),photos:shots,
    online:false,busy:false,when,whenFull:when,priceFromCents,priceFrom:euro(priceFromCents),
    rating:info.rating?.toFixed(1).replace('.',',')||null,reviews:info.otzyvov,tagline,about:bio,
    chips,prices:svc.map(s=>({title:s.title,price:euro(s.priceCentsPerHour),icon:icon(s)})),sessions,
    respond:null,bg:cover(64,60),
    revs:review.slice(0,3).map(r=>({author:r.kto,when:[r.zanyatie,r.kogda].filter(Boolean).join(' · '),body:r.text,rating:r.ocenka})),
    voiceUrl:voice?.[1]||null,voiceSec:Number(voice?.[2]||0),
    track:track?{url:track[1],title:track[2],ms:({ira:44225,olya:40229})[slug]||0}:null,fav:false,week:null
  }
}
const next = order.slice(cards.length).map(collect)
fs.writeFileSync(path.join(app,'more.json'),JSON.stringify(next,null,2))
console.log(cards.length+' + '+next.length+' = '+order.length+' анкет')


