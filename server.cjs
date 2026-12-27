// Локальная витрина Wex. Сервер не подключается к интернету и не пересылает клиентские данные.
const http=require('node:http'), fs=require('node:fs'),path=require('node:path')
const base=path.resolve(__dirname,'app/demo'), read=x=>fs.readFileSync(x,'utf8')
const order=JSON.parse(read(path.join(base,'order.json')))
const port=Number(process.env.WEX_DEMO_PORT||4194)
const origin='http://127.0.0.1:'+port
const parts=ext=>['base','hero','feed','cabinet','layout','demo'].map(n=>path.resolve(__dirname,'src',n+'.'+ext)).filter(f=>fs.existsSync(f)).map(f=>read(f).replace(/^\uFEFF/,'')).join(ext==='js'?'\n;\n':'\n')
const mime={'.js':'application/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.svg':'image/svg+xml','.wav':'audio/wav','.mp3':'audio/mpeg','.json':'application/json'}
const library=path.resolve(__dirname,'../WexPixel/wex-dizain/pesni')
const track=slug=>[path.resolve(__dirname,'audio',slug+'.mp3'),path.join(library,slug+'.mp3'),path.resolve(__dirname,'../WexRedesign/public/media',slug+'-track.mp3')].find(p=>fs.existsSync(p))
const localTracks=order.filter(slug=>!!track(slug))
const server=http.createServer((req,res)=>{
 const send=(status,type,body='')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});res.end(body)}
 try{
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return send(403,'text/plain')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  let u=new URL(req.url,origin), key=decodeURIComponent(u.pathname)
  if(req.method==='POST'&&key.startsWith('/g/')&&order.includes(key.slice(3)))return require('./app/quote.cjs').action(req,key.slice(3),send)
  if(req.method==='POST'&&key==='/lenta'&&fs.existsSync(path.resolve(__dirname,'app/more.json'))){
   const more=JSON.parse(read(path.resolve(__dirname,'app/more.json')))
   return send(200,'text/x-component','0:{"a":"$@1","f":"","b":"demo"}\n1:'+JSON.stringify({ok:true,data:more})+'\n')
  }
  if(key==='/catalog'){res.writeHead(302,{Location:'/lenta'+u.search});return res.end()}
  if(!u.searchParams.has('_rsc')&&/^\/(favorites|orders|chats|mod|me|help|contacts|how|safety|rules|become|login|notifications|legal)(\/[a-z0-9_-]+)?\/?$/.test(key)){
   const style=u.searchParams.get('style')
   const q=new URLSearchParams()
   if(['poly','ascii'].includes(style))q.set('style',style)
   if(key!=='/how')q.set('panel',key)
   res.writeHead(302,{Location:'/'+(q.size?'?'+q:'')+(key==='/how'?'#how':'')});return res.end()
  }
  if(!['HEAD','GET'].includes(req.method))return send(405,'application/json','{}')
  if(key==='/wex.css')return send(200,'text/css',parts('css'))
  if(key==='/wex.js')return send(200,'text/javascript','window.wexLocalTracks='+JSON.stringify(localTracks)+';\n'+parts('js'))
  if(key==='/ready')return send(200,'text/plain','WEX-STUDIO')
  if(key==='/manifest.webmanifest')return send(200,'application/manifest+json',JSON.stringify({name:'Wex',start_url:'/',display:'standalone'}))
  if(/^\/(apple-icon\.png|favicon\.ico|icon\.svg)$/.test(key))return send(200,'image/svg+xml','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect fill="#100e20" width="48" height="48" rx="8"/><path d="M3 10h9l6 16 6-16 6 16 6-16h9L30 40l-6-14-6 14z" fill="#73ffbf"/></svg>')
  if(key==='/_next/image')key=u.searchParams.get('url')||''
  if(u.searchParams.has('_rsc')&&req.method==='GET')return send(200,'text/html','<!DOCTYPE html><title>Wex</title>')
  const g=/^\/g\/([a-z0-9-]+)$/.exec(key)
  if(key==='/'||key==='/lenta'||g&&order.includes(g[1])){
   if(req.headers.rsc==='1'&&!req.headers['next-action'])return send(200,'text/html','<!DOCTYPE html><title>Wex</title>')
   const page=read(base+(key==='/'?'/index':key)+'.html')
   const start=`<script>document.documentElement.dataset.wexDemo="";(function(){var x=new URLSearchParams(location.search).get("style");try{x=x||sessionStorage.getItem("wx-theme")||localStorage.getItem("wx-theme")}catch{}document.documentElement.dataset.wex=x==="poly"?"poly":"ascii"})()</script><link rel="stylesheet" href="/wex.css"><script src="/wex.js" defer></script>`
   res.setHeader('Content-Security-Policy',"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; img-src 'self' blob: data:; form-action 'none'; frame-ancestors 'none'")
   return send(200,'text/html',page.replace('<head>','<head>'+start))
  }
  if(!/^\/(_next\/static\/|storage\/v1\/object\/public\/media-public\/anketa\/)[A-Za-z0-9_~./-]+$/.test(key)||key.includes('..'))return send(404,'text/plain','Wex')
  const song=key.match(/\/anketa\/([a-z0-9-]+)\/track\.mp3$/)
  const file=song?track(song[1]):path.join(base,key)
  if(!file||!fs.existsSync(file)||!fs.statSync(file).isFile())return send(404,'text/plain')
  const size=fs.statSync(file).size,range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  const start=range?+range[1]:0,end=Math.min(size-1,range&&range[2]?+range[2]:size-1)
  if(start>end)return send(416,'text/plain')
  if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
  res.writeHead(range?206:200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'private,max-age=600','accept-ranges':'bytes','content-length':end-start+1})
  if(req.method==='HEAD')return res.end()
  fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
 }catch(err){console.warn(err.message);if(!res.headersSent)send(400,'text/plain');else res.end()}
})
server.listen(port,'127.0.0.1',()=>console.log('Wex · '+origin))
