import{KB}from'./knowledge.js';
// offline rule-based "mini AI" for Azerbaijani; works with or without diacritics
export const norm=s=>s.toLocaleLowerCase('az').replace(/[əıöüğşç]/g,c=>'eiougsc'['əıöüğşç'.indexOf(c)]).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const NAMES=[['Rəşad',0],['Elvin',0],['Tural',0],['Murad',0],['Aysel',1],['Nigar',1],['Günel',1],['Leyla',1]];
const norm2=k=>k.split('|').map(w=>norm(w)+(w.endsWith(' ')?' ':'')).join('|');
export function newNpc(seed,female=seed%2){female=female?1:0;const list=NAMES.filter(n=>n[1]===female),[name]=list[seed%list.length],job=['müəllim','satıcı','tələbə','mühəndis','həkim','sürücü'][seed%6];
return{name,female,age:19+seed*7%40,job:female&&job==='müəllim'?'müəllimə':job,turns:0}}
const IAM={'müəllim':'müəlliməm','müəllimə':'müəlliməyəm','satıcı':'satıcıyam','tələbə':'tələbəyəm','mühəndis':'mühəndisəm','həkim':'həkiməm','sürücü':'sürücüyəm'};
const DIR=['şimalda','şimal-şərqdə','şərqdə','cənub-şərqdə','cənubda','cənub-qərbdə','qərbdə','şimal-qərbdə'];
function where(ctx,re,what){let best,d=Infinity;for(const[t,x,z]of ctx.places)if(re.test(norm(t))){const q=Math.hypot(x-ctx.x,z-ctx.z);if(q<d){d=q;best=[t,x,z]}}
if(!best)return`Bu tərəflərdə ${what} tanımıram.`;const[t,x,z]=best,a=Math.round(Math.atan2(x-ctx.x,ctx.z-z)/(Math.PI/4));return`${t.replace(/^Ⓜ /,'')}: təxminən ${Math.round(d/10)*10} metr ${DIR[(a+8)%8]}.`}
const pick=(n,a)=>a[n.turns%a.length];
const RULES=[
[/\b(salam|sabahiniz|sabahin|axsaminiz|axsamin|gunortan)/,n=>pick(n,['Salam!','Salam, xoş gördük!','Əleyküm salam!'])],
[/menim adim (\w+)|\badim (\w+)dir/,(n,c,m)=>{n.player=(m[1]||m[2]).replace(/^./,x=>x.toUpperCase());return`Tanış olmağıma şadam, ${n.player}!`}],
[/(necesen|necesiniz|ne var ne yox|keyfin|veziyyet)/,n=>pick(n,['Yaxşıyam, sağ olun. Siz necəsiniz?','Babat, işlər gedir. Sizdə nə var?'])],
[/\b(adin|adiniz|kimsen|kimsiniz)\b/,n=>`Adım ${n.name}.`],
[/menim adim ne|adim nedir/,n=>n.player?`Sizin adınız ${n.player}.`:'Adınızı hələ deməmisiniz.'],
[/(nece yas|yasin)/,n=>`${n.age} yaşım var.`],
[/(ne is|harda isleyir|pesen|senetin)/,n=>`Mən ${IAM[n.job]}.`],
[/\bmetro/,(n,c)=>where(c,/metro/,'metro')],
[/(stadion|arena|neftci)/,(n,c)=>where(c,/arena|stadion|neftci/,'stadion')],
[/\bpark/,(n,c)=>where(c,/park/,'park')],
[/mekteb/,(n,c)=>where(c,/mekteb/,'məktəb')],
[/(dayanacaq|avtobus)/,(n,c)=>where(c,/dayanacag/,'dayanacaq')],
[/(saat nece|vaxt nedir|saat kacdir|saati)/,(n,c)=>`Saat ${c.clock}.`],
[/(hava|gecedir|gunduz)/,(n,c)=>c.night?'Gecədir, sərin və sakitdir.':'Gündüz hava xoşdur.'],
[/(hara gedir|haraya|hara aparim)/,(n,c)=>c.passenger?`Sürməyə davam edin, ${Math.round(c.left||0)} metr qalıb.`:pick(n,['Evə gedirəm.','Bazara gedirəm.','Sadəcə gəzirəm.'])],
[/(nece manat|qiymet|gedis haqqi|neceye)/,()=>'Taksi haqqı 2 manatdan başlayır, hər kilometrə 70 qəpik.'],
[/(taksi|mindirim|aparim|gedek)/,(n,c)=>c.passenger?'Gedək, sağ olun.':'Sağ olun, bu dəfə piyada gedəcəm. Sifariş üçün Taksi karyerasına baxın.'],
[/(futbol|matc)/,()=>'Neftçiyə azarkeşəm! Oyun günü küçələr dolur.'],
[/(yemek|doner|acam|restoran)/,()=>'Yaxşı bir dönər heç vaxt pis olmur.'],
[/(masin|mersedes|w123)/,()=>'W123! Atam da belə maşın sürürdü, möhkəm maşındır.'],
[/(yavas|suretli|tez sur|tixac)/,(n,c)=>c.passenger?'Ehtiyatla sürün, tələsmirəm.':'Bu küçələrdə ehtiyatlı olmaq lazımdır.'],
[/(sag ol|tesekkur|cox sag)/,()=>'Dəyməz!'],
[/(hele|gorusenedek|hoscakal|\bbay\b|xudahafiz)/,n=>`Sağ olun${n.player?', '+n.player:''}, yaxşı yol!`]];
export function reply(text,npc,ctx){const t=norm(text),out=[];
for(const[re,answer]of RULES){const m=t.match(re);if(m){out.push(answer(npc,ctx,m));if(out.length===2)break}}
if(!out.length){const sum=text.match(/(\d+)\s*([+\-*x])\s*(\d+)/);if(sum){const[,a,o,b]=sum;out.push(`${o==='+'?+a+ +b:o==='-'?a-b:a*b} edir.`)}
else{let best,score=0;for(const[keys,...a]of KB){const n=(t+' ').match(new RegExp('\\b('+norm2(keys)+')','g'))?.length||0;if(n>score){score=n;best=a}}if(best)out.push(pick(npc,best))}}
npc.turns++;return out.join(' ')||pick(npc,['Bağışlayın, tam başa düşmədim. Metro, park, saat və ya özüm haqqında soruşa bilərsiniz.','Maraqlıdır... Bunu bir az başqa cür deyin.','Bunu bilmirəm. Yolu soruşsanız, kömək edərəm.'])}
