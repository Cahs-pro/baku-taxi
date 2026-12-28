// Gemini proxy: the key stays on the server (Vercel env GEMINI_API_KEY)
const clean=(x,n=300)=>String(x??'').slice(0,n);
module.exports=async(req,res)=>{const origin=req.headers.origin||'';
if(origin&&!/^https?:\/\/([\w-]+\.)*(itch\.zone|itch\.io|baku-taxi\.vercel\.app|localhost(:\d+)?)$/.test(origin))return res.status(403).end();
res.setHeader('Access-Control-Allow-Origin',origin||'*');res.setHeader('Access-Control-Allow-Headers','Content-Type');
if(req.method==='OPTIONS')return res.status(204).end();if(req.method!=='POST')return res.status(405).end();
const key=(process.env.GEMINI_API_KEY||'').trim().replace(/^["']|["']$/g,''),b=req.body||{};
if(!key)return res.status(503).json({error:'AI is not configured'});if(!b.text)return res.status(400).end();
const history=Array.isArray(b.history)?b.history.slice(-6):[],deadline=Date.now()+7500,tried=[];
const request={systemInstruction:{parts:[{text:`Sən Bakıda yaşayan ${clean(b.name,30)} adlı personajsan (yaş ${clean(b.age,3)}, peşə ${clean(b.job,30)}). Oyunda saat ${clean(b.time,5)}. ${b.passenger?'Taksidə sərnişinsən.':'Küçədə piyadasan.'} Yalnız Azərbaycan dilində, 1-2 qısa cümlə ilə cavab ver. Məzmun 12 yaşa uyğun olsun.`}]},
contents:[...history.map((t,i)=>({role:i%2?'model':'user',parts:[{text:clean(t)}]})),{role:'user',parts:[{text:clean(b.text)}]}]};
for(const model of[process.env.GEMINI_MODEL,'gemini-3.5-flash-lite','gemini-3.1-flash-lite','gemini-3.8-flash'].filter(Boolean)){const left=deadline-Date.now();if(left<800)break;
try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},signal:AbortSignal.timeout(Math.min(left,3000)),
// default thinking level is "high", which is too slow for a game chat
body:JSON.stringify({...request,generationConfig:{maxOutputTokens:1000,...(model==='gemini-3.5-flash-lite'?{thinkingConfig:{thinkingLevel:'MINIMAL'}}:{})}})});
const data=await r.json().catch(()=>({}));
if(!r.ok){tried.push(`${model}: ${r.status} ${clean(data.error?.message,120)}`);if(r.status===401||r.status===403)break;continue}
const reply=data.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('').trim();
if(reply)return res.status(200).json({reply:clean(reply,400)});tried.push(model+': empty answer')}catch(e){tried.push(`${model}: ${e.name}`)}}
console.error('gemini failed',tried);res.status(502).json({error:'AI request failed',detail:tried})};
