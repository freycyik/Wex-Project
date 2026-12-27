(() => {
 let seed=47295
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const g=Array.from({length:10},(_,y)=>Array.from({length:15},(_,x)=>[Math.round((x-1+rand()*.8)*127),Math.round((y-1+rand()*.93)*118)]))
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none">'
 function draw(a,b,c){
  const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3
  const d=Math.hypot(x-700,y-390)
  const k=Math.min(1,d/750)
  const color=`hsl(${239+Math.floor(rand()*32)},${40+Math.round(rand()*24)}%,${Math.round(7+rand()*3+Math.pow(k,2)*(4+rand()*18))}%)`
  svg+=`<polygon points="${a} ${b} ${c}" fill="${color}" stroke="${color}" stroke-width="1"/>`
 }
 g.slice(1).forEach((r,i)=>r.slice(1).forEach((d,j)=>{
  let a=g[i][j],b=g[i][j+1],c=r[j]
  if(rand()>.5){draw(a,b,c);draw(b,c,d)}else{draw(a,b,d);draw(a,c,d)}
 }))
 document.documentElement.style.setProperty('--wx-mesh','url("data:image/svg+xml,'+encodeURIComponent(svg+'</svg>')+'")')
})()
