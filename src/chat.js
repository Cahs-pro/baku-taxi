import{reply}from'./dialog.js';
export function createChat({ctx,say=()=>{},onClose}){
const box=document.createElement('div');box.id='chat';box.hidden=true;
box.innerHTML='<b></b> <button data-a="x" aria-label="Bağla">✕</button><div></div><input aria-label="Mesaj" placeholder="Yazın və Enter basın" maxlength="200"><button data-a="m" aria-label="Danış">🎤</button><button data-a="s" aria-label="Göndər">➤</button>';
document.body.append(box);
const[title,log,input]=[box.querySelector('b'),box.querySelector('div'),box.querySelector('input')];let npc;
const line=(who,text)=>{const p=document.createElement('p');p.textContent=`${who}: ${text}`;log.append(p);log.scrollTop=1e6};
function send(text=input.value.trim()){if(!text||!npc)return;input.value='';line('Siz',text);const a=reply(text,npc,ctx());line(npc.name,a);say(npc.name,a,npc.female)}
function close(){if(box.hidden)return;box.hidden=true;input.blur();window.speechSynthesis?.cancel();onClose?.(npc)}
input.onkeydown=e=>{if(e.key==='Enter')send();if(e.key==='Escape')close()};
box.querySelector('[data-a=x]').onclick=close;box.querySelector('[data-a=s]').onclick=()=>send();
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition,mic=box.querySelector('[data-a=m]');
if(!Rec)mic.hidden=true;else mic.onclick=()=>{const r=new Rec();r.lang='az-AZ';mic.textContent='🔴';r.onresult=e=>send(e.results[0][0].transcript);r.onerror=e=>line('Mikrofon',e.error);r.onend=()=>mic.textContent='🎤';r.start()};
return{open(n){npc=n;title.textContent=n.name;log.textContent='';box.hidden=false;line(n.name,'Buyurun?');say(n.name,'Buyurun?',n.female);input.focus()},close,get isOpen(){return!box.hidden}}}
