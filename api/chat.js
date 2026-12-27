// Gemini proxy: the key stays on the server (Vercel env GEMINI_API_KEY)
const clean=(x,n=300)=>String(x??'').slice(0,n);
module.exports=async(req,res)=>{const origin=req.headers.origin||'';
if(origin&&!/^https?:\/\/([\w-]+\.)*(itch\.zone|itch\.io|baku-taxi\.vercel\.app|localhost(:\d+)?)$/.test(origin))return res.status(403).end();
res.setHeader('Access-Control-Allow-Origin',origin||'*');res.setHeader('Access-Control-Allow-Headers','Content-Type');
if(req.method==='OPTIONS')return res.status(204).end();if(req.method!=='POST')return res.status(405).end();
const key=process.env.GEMINI_API_KEY,b=req.body||{};if(!key)return res.status(503).json({error:'AI is not configured'});if(!b.text)return res.status(400).end();
const history=Array.isArray(b.history)?b.history.slice(-6):[];
try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL||'gemini-helium'}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},signal:AbortSignal.timeout(7000),body:JSON.stringify({
systemInstruction:{parts:[{text:`Sən Bakıda yaşayan ${clean(b.name,30)} adlı personajsan (yaş ${clean(b.age,3)}, peşə ${clean(b.job,30)}). Oyunda saat ${clean(b.time,5)}. ${b.passenger?'Taksidə sərnişinsən.':'Küçədə piyadasan.'} Yalnız Azərbaycan dilində, 1-2 qısa cümlə ilə cavab ver. Məzmun 12 yaşa uyğun olsun.`}]},
contents:[...history.map((t,i)=>({role:i%2?'model':'user',parts:[{text:clean(t)}]})),{role:'user',parts:[{text:clean(b.text)}]}],generationConfig:{maxOutputTokens:1000}})});
if(!r.ok){console.error('gemini',r.status);return res.status(502).end()}
const reply=(await r.json()).candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('').trim();res.status(200).json({reply:clean(reply,400)})}catch(e){console.error(e.name);res.status(502).end()}};
