// speech with a subtitle that highlights in step with the voice
export function createVoice(canSpeak){const el=document.createElement('div');el.id='sub';el.hidden=true;document.body.append(el);let timer,id=0;
const hide=()=>el.hidden=true;
function say(name,text,female){const me=++id;clearTimeout(timer);
const show=n=>{const a=document.createElement('b'),b=document.createElement('span');a.textContent=text.slice(0,n);b.textContent=text.slice(n);el.replaceChildren(name+': ',a,b);el.hidden=false};
const s=window.speechSynthesis;s?.cancel();
// a man is never read by a woman's voice (and the reverse): without a matching voice only the subtitle shows
const want=female?/banu|emel|female|filiz|yelda|seda/i:/babek|ahmet|tolga|\bmale/i,local=(s?.getVoices()||[]).filter(v=>/^(az|tr)/.test(v.lang)&&want.test(v.name)),voice=local.find(v=>v.lang.startsWith('az'))||local[0];
if(!voice||!canSpeak()){show(text.length);timer=setTimeout(hide,1500+text.length*70);return}
const u=new SpeechSynthesisUtterance(voice.lang.startsWith('tr')?text.replace(/ə/g,'e').replace(/Ə/g,'E').replace(/x/g,'h').replace(/q/g,'g'):text);u.voice=voice;u.lang=voice.lang;
let words=false;u.onboundary=e=>{if(me!==id)return;words=true;const end=text.slice(e.charIndex).search(/\s|$/);show(e.charIndex+end)};
u.onstart=()=>{if(me===id)setTimeout(()=>{if(me===id&&!words)show(text.length)},600)};
u.onend=u.onerror=()=>{if(me===id){clearTimeout(timer);show(text.length);timer=setTimeout(hide,900)}};
show(0);timer=setTimeout(hide,5000+text.length*130);s.speak(u)}
say.stop=()=>{id++;clearTimeout(timer);window.speechSynthesis?.cancel();hide()};return say}
