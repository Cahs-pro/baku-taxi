import{reply}from'./dialog.js';
export function createChat({ctx,say=()=>{},onClose}){
const box=document.createElement('div');box.id='chat';box.hidden=true;
box.innerHTML='<b></b> <button data-a="x" aria-label="Bağla">✕</button><div></div><input aria-label="Mesaj" placeholder="Yazın və Enter basın" maxlength="200"><button data-a="m" aria-label="Danış">🎤</button><button data-a="s" aria-label="Göndər">➤</button>';
document.body.append(box);
const[title,log,input]=[box.querySelector('b'),box.querySelector('div'),box.querySelector('input')];let npc;
const line=(who,text)=>{const p=document.createElement('p');p.textContent=`${who}: ${text}`;log.append(p);log.scrollTop=1e6};
async function ask(text,n,c){try{const r=await fetch(location.hostname.endsWith('vercel.app')?'api/chat':'https://baku-taxi.vercel.app/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,name:n.name,age:n.age,job:n.job,time:c.clock,passenger:c.passenger,history:(n.history||=[]).slice(-6)}),signal:AbortSignal.timeout(8000)});const a=(await r.json()).reply;if(a)n.history.push(text,a);return a}catch{}}
async function send(text=input.value.trim()){if(!text||!npc)return;input.value='';line('Siz',text);const who=npc,c=ctx(),local=reply(text,who,c),a=await ask(text,who,c)||local;if(who!==npc||box.hidden)return;line(who.name,a);say(who.name,a,who.female)}
function close(){if(box.hidden)return;box.hidden=true;input.blur();window.speechSynthesis?.cancel();onClose?.(npc)}
input.onkeydown=e=>{if(e.key==='Enter')send();if(e.key==='Escape')close()};
box.querySelector('[data-a=x]').onclick=close;box.querySelector('[data-a=s]').onclick=()=>send();
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition,mic=box.querySelector('[data-a=m]');
if(!Rec)mic.hidden=true;else mic.onclick=()=>{const r=new Rec();r.lang='az-AZ';mic.textContent='🔴';r.onresult=e=>send(e.results[0][0].transcript);r.onerror=e=>line('Mikrofon',e.error);r.onend=()=>mic.textContent='🎤';r.start()};
return{open(n){npc=n;title.textContent=n.name;log.textContent='';box.hidden=false;line(n.name,'Buyurun?');say(n.name,'Buyurun?',n.female);input.focus()},close,get isOpen(){return!box.hidden}}}
