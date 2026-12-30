import fs from 'node:fs';import assert from 'node:assert/strict';
const load=async f=>{let s=fs.readFileSync(f,'utf8');if(s.includes("'./knowledge.js'"))s=s.replace("'./knowledge.js'","'data:text/javascript,"+encodeURIComponent(fs.readFileSync('src/knowledge.js','utf8')).replace(/'/g,'%27')+"'");return import('data:text/javascript,'+encodeURIComponent(s))};
const D=await load('src/dialog.js'),C=await load('src/city.js'),n=D.newNpc(4,true),ctx={x:0,z:0,clock:'14:30',places:[['Ⓜ Metro',0,-200],['Neftçi Arena',300,0]]};
const ask=q=>D.reply(q,n,ctx);
assert(/Salam|salam/.test(ask('Salam')));assert.equal(ask('adın nədir'),'Adım Aysel.');assert.equal(ask('ADIN NEDIR?'),'Adım Aysel.');
assert(/200 metr şimalda/.test(ask('metro harada?')));assert(/300 metr şərqdə/.test(ask('stadion hardadi')));assert(/14:30/.test(ask('saat neçədir')));
ask('mənim adım Kamran');assert(/Kamran/.test(ask('sağ ol, xudahafiz')));assert(/başa düşmədim|başqa cür|bilmirəm/.test(ask('qwerty zzz')));
assert(/Plov/.test(ask('plov sevirsən')));assert(/Qazmağını|Plov/.test(ask('aş yeyirsən')));assert.equal(ask('5+7 neçədir'),'12 edir.');assert(/Xəzri/.test(ask('bu gün külək var')));
for(let i=0;i<40;i++)for(const f of[0,1]){const p=D.newNpc(i,f);assert.equal(['Aysel','Nigar','Günel','Leyla'].includes(p.name),!!f);assert(!/undefined/.test(D.reply('nə iş görürsən',p,ctx)))}
assert(C.daylight(12)===1&&C.daylight(0)===0);console.log('PASS dialogue intents, directions, memory, day/night curve');
