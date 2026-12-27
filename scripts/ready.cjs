// Монтаж локальных элементов после первого клиентского рендера Wex.
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'../app/demo/_next/static/immutable/chunks')
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.js'))){
 const file=path.join(dir,f)
 const input=fs.readFileSync(file,'utf8')
 if(!input.includes('"TzCookie"')||input.includes('wex:hydrated'))continue
 const next=input.replace(/("TzCookie",0,function\(\{current:e\}\)\{.*?useEffect\)\(\(\)=>\{)[\s\S]*?(\},\[e,n\]\),null\}\])/,(_,a,b)=>a+'window.__wexReady=true;window.dispatchEvent(new Event("wex:hydrated"))'+b)
 if(next!==input){fs.writeFileSync(file,next);console.log('Local mounting hook',f)}
}

