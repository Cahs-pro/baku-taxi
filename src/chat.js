import{reply}from'./dialog.js';
export function createChat({ctx,canSpeak,onClose}){
const box=document.createElement('div');box.id='chat';box.hidden=true;
box.innerHTML='<b></b> <button data-a="x" aria-label="Bağla">✕</button><div></div><input aria-label="Mesaj" placeholder="Yazın və Enter basın" maxlength="200"><button data-a="m" aria-label="Danış">🎤</button><button data-a="s" aria-label="Göndər">➤</button>';
document.body.append(box);
const[title,log,input]=[box.querySelector('b'),box.querySelector('div'),box.querySelector('input')];let npc;
const line=(who,text)=>{const p=document.createElement('p');p.textContent=`${who}: ${text}`;log.append(p);log.scrollTop=1e6};
function speak(text){const s=window.speechSynthesis;if(!s||!canSpeak())return;s.cancel();const v=s.getVoices(),voice=v.find(x=>x.lang.startsWith('az'))||v.find(x=>x.lang.startsWith('tr'));
if(!voice)return;const u=new SpeechSynthesisUtterance(voice.lang.startsWith('tr')?text.replace(/ə/g,'e').replace(/Ə/g,'E').replace(/x/g,'h').replace(/q/g,'g'):text);u.voice=voice;u.lang=voice.lang;u.pitch=npc.female?1.3:.8;s.speak(u)}
function send(text=input.value.trim()){if(!text||!npc)return;input.value='';line('Siz',text);const a=reply(text,npc,ctx());line(npc.name,a);speak(a)}
function close(){if(box.hidden)return;box.hidden=true;input.blur();window.speechSynthesis?.cancel();onClose?.(npc)}
input.onkeydown=e=>{if(e.key==='Enter')send();if(e.key==='Escape')close()};
box.querySelector('[data-a=x]').onclick=close;box.querySelector('[data-a=s]').onclick=()=>send();
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition,mic=box.querySelector('[data-a=m]');
if(!Rec)mic.hidden=true;else mic.onclick=()=>{const r=new Rec();r.lang='az-AZ';mic.textContent='🔴';r.onresult=e=>send(e.results[0][0].transcript);r.onerror=e=>line('Mikrofon',e.error);r.onend=()=>mic.textContent='🎤';r.start()};
return{open(n){npc=n;title.textContent=n.name;log.textContent='';box.hidden=false;line(n.name,'Buyurun?');speak('Buyurun?');input.focus()},close,get isOpen(){return!box.hidden}}}
