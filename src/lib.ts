// @ts-nocheck  (logic ported 1:1 from the working prototype; tighten types over time)
export const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[x,v]of Object.entries(a))x.startsWith("on")?e.addEventListener(x.slice(2),v):x==="class"?e.className=v:x==="style"?e.style.cssText=v:e[x]=v;e.append(...k.flat().filter(x=>x!=null&&x!==false));return e};
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const db=new Promise(r=>{try{const q=indexedDB.open("fizz",1);q.onupgradeneeded=()=>q.result.createObjectStore("k");q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
export const idb=(m,f)=>db.then(d=>d?new Promise(res=>{try{const t=d.transaction("k",m),q=f(t.objectStore("k"));t.oncomplete=()=>res(q.result);t.onerror=()=>res()}catch{res()}}):undefined);
