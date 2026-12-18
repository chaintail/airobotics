'use strict';
const $=id=>document.getElementById(id),qa=s=>Array.from(document.querySelectorAll(s));
qa('[data-ref]').forEach(el=>{el.href=sources[el.dataset.ref];el.target='_blank';el.rel='noopener noreferrer'});
function selectOne(list, fn){qa('['+list+']').forEach((el,i,arr)=>{el.onclick=()=>{arr.forEach(x=>x.setAttribute('aria-pressed',x===el));fn(i)}})}
const media=[
 ['rotary.webp','Rotary drive cutaway','Rotary power take-off (PTO) concept. A motor in the base turns a drive socket under the seat. A lead screw moves the linkage. Select the drawing to enlarge it.'],
 ['linkage.mp4','Linkage motion study','Sped-up animation of the alternative linear actuator. The linked leg rest lowers as the backrest rises. The motion is simulated without a rider.'],
 ['force.webp','Four-bar linkage with lifting moments and counterbalance','The lower legs help counterbalance the torso. The thrust shown applies to this linear actuator geometry only. A rotary coupling needs its own load calculation. Select to enlarge.'],
 ['cushion.mp4','Cushion geometry study','Folding changes the surface length at the hips and knees. The drawing models unloaded geometry. Pressure, sliding and comfort still need testing.'],
 ['base.webp','Alternative powered base with an external actuator','An alternative actuator pushes the backrest through a mechanical connection. This version would need room behind the seat. Select to enlarge.']];
selectOne('data-media',i=>{
 const [src,alt,note]=media[i];$('caption').textContent=note;
 if(src.endsWith('mp4')){const v=document.createElement('video');v.controls=true;v.muted=true;v.playsInline=true;v.src=src;v.setAttribute('aria-label',alt);$('frame').replaceChildren(v);if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)v.play().catch(()=>{})}
 else{const a=document.createElement('a'),im=new Image();a.target='_blank';a.rel='noopener';a.href=src;im.src=src;im.alt=alt;a.append(im);$('frame').replaceChildren(a)}
});
const num=(x,d=0)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const usd=(x,d=0)=>(x<0?'−':'')+'US$'+num(Math.abs(x),d),thb=(x,d=0)=>(x<0?'−':'')+'฿'+num(Math.abs(x),d),pair=(x,d=0)=>thb(x,d)+' (about '+usd(x/33,d)+')';
const settings=[['bed','Haven bed-chair',40000,160000,1000,65000,1],['drive','Powered base',60000,300000,5000,120000,1],['bedcredit','Bed purchase avoided',0,60000,1000,45000,1],['service','Extra yearly service per place',0,15000,100,1200,1],['upkeep','Additional yearly service per base',0,30000,100,0,1],['life','Equipment life',3,10,1,6,0,' years'],['interest','Financing rate',0,15,1,8,0,'%'],['gain','Staff-minutes freed per transfer',-2,4,.1,2.2,0,' min'],['extra','Extra work per one-way trip',0,90,5,30,0,' sec'],['travel','Escort time per meal round trip',0,10,.01,2.52,0,' min']];
for(const [k,name,min,max,step,x,isPrice] of settings){const el=document.createElement('div');el.className='range';el.innerHTML='<div class="between"><label for="'+k+'">'+name+'</label><output id="'+k+'val" for="'+k+'"></output></div><input type="range" min="'+min+'" max="'+max+'" id="'+k+'" value="'+x+'" step="'+step+'">';$(k==='gain'||k==='extra'||k==='travel'?'timeInputs':'priceInputs').append(el)}
function calc(p){
 const rate=p.interest/100,f=rate===0?1/p.life:rate/(1-(1+rate)**-p.life);
 const installed=p.bed+p.drive*p.bases/8,credit=p.bedcredit+(p.chair?7500:0),up=installed-credit,svc=p.service+p.upkeep*p.bases/8,price=(up*f+svc)/365,add=(p.drive*f+p.upkeep)/8/365;
 const hrs=(2*p.gain-4*p.extra/60)*8*330/60,more=p.travel*2*330*8/60;
 return {installed,credit,up,price,add,hrs,more,full:hrs+more};
}
function refresh(){
 const p={bases:+$('bases').value,chair:$('chair').checked};
 for(const [k,name,min,max,step,x,isPrice,unit] of settings){p[k]=+$(k).value;$(k+'val').textContent=isPrice?thb(p[k])+' / '+usd(p[k]/33):p[k]+unit}
 const {installed,credit,up,price,add,hrs,more,full}=calc(p);
 $('baseN').textContent=p.bases+' of 8';
 $('amount').textContent=thb(price,2);
 $('equiv').textContent='About '+usd(Math.abs(price)/33,2)+(price<0?' less per day':price===0?' difference per day':' extra per day');
 $('ledger').innerHTML=[['Installed per place',installed],['Purchases avoided',credit],['Upfront difference',up],['Monthly difference',365*price/12]].map(([label,v])=>'<div><span>'+label+'</span><strong>'+thb(v)+' <span>≈ '+usd(v/33)+'</span></strong></div>').join('');
 $('marg').textContent='Each extra base adds '+pair(add,2)+' per place per day.';
 $('explain').textContent='A dedicated base for everyone would cost '+pair(p.bed+p.drive)+' per place including the bed-chair. With '+p.bases+(p.bases===1?' base':' bases')+' for eight, the home would spend '+pair(installed*8)+' upfront and avoid '+pair(credit*8)+' in scheduled purchases.'+(p.chair?' This includes one planned chair purchase of '+pair(7500)+' per person.':' No wheelchair purchase is credited.');
 const size=+$('us').querySelector('[data-market][aria-pressed="true"]').dataset.market;
 const usCost=size*((5000-2813-($('usChair').checked?542:0))*.08/(1-1.08**-6)+300);
 const n=+$('shifts').value, billed=n*52, avoided=billed*34.06, scale=size/8;
 $('usN').textContent=n;
 const tooFew=billed>0 && billed>full*scale+1e-8;
 const futureOnly=billed>0 && billed>hrs*scale+1e-8 && !tooFew;
 $('usScope').textContent=(tooFew?'Beyond available hours':futureOnly?'Future case only':'Annual cost covered')+' · '+size+' residents';
 $('usRatio').textContent=tooFew?'Too few hours':num(avoided/usCost*100,1)+'%';
 $('usBalance').textContent=tooFew?'This reduction exceeds both scenarios.':usd(Math.abs(avoided-usCost))+(avoided<usCost?' shortfall':' above cost');
 const reduction=num(billed)+' fewer billed hours would save '+usd(avoided)+' against '+usd(usCost)+' in extra cost.';
 $('usMath').textContent=(tooFew?'The model frees at most '+num(Math.max(0,full*scale),1)+' hours a year. You selected '+num(billed)+' hours.':reduction)+' Break-even takes '+Math.ceil(usCost/34.06)+' whole billed hours a year.';
 $('usCheck').textContent=billed===0?'The home keeps all paid hours.':tooFew?'Try reducing the agency hours above.':futureOnly?'Only the future scenario frees enough hours. Check actual shift coverage.':'Both scenarios free enough total hours. Check actual shift coverage.';
 const hours=v=>num(Math.abs(v),1)+' h '+(Math.abs(v)<1e-8?'net':v<0?'extra work':'freed');
 $('timeResult').innerHTML='<p><span class="hours">'+hours(hrs)+'</span>per year across eight residents, keeping escorts</p><p><span class="hours">'+hours(full)+'</span>annual total if all modelled meal escort time is released</p>';
 const w=v=>thb(Math.abs(v)*75/8/365,2)+(v<0?' of added work':'');
 $('compare').textContent='Per resident per day, the Thai wage value of the time change is '+w(hrs)+' with escorts and '+w(full)+' in the future scenario. Compare that with '+thb(Math.abs(price),2)+(price<0?' in lower equipment cost.':' in extra equipment cost.')+' The future scenario '+(full<0?'uses ':'releases ')+num(Math.abs(full)/8,1)+' hours per resident a year, worth '+usd(Math.abs(full)*43000/2080/8)+' at the US wage below.';
}
qa('input[type=range],#chair,#usChair').forEach(el=>el.addEventListener('input',refresh));
selectOne('data-market',refresh);
$('reset').onclick=()=>{settings.forEach(([k,,,,,x])=>$(k).value=x);$('bases').value=2;$('chair').checked=false;$('usChair').checked=false;$('shifts').value=5;qa('[data-market]')[0].click()};refresh();
const plans=[
 [['3:00','Both bases pick up residents heading to the music room.'],['3:05','The first base is free to take the singer back to her room.'],'Both bookings run on time. The person who wants to leave waits five minutes.'],
 [['2:55','With her agreement, one resident takes an earlier ride to the singalong.'],['3:00','One base collects the other guest. The second can take the singer home.'],'A schedule can leave room for a change of plans, as long as the earlier ride is genuinely optional.'],
 [['3:00','Two bases collect the guests. A third picks up the singer for her return trip.'],['3:05','All three rides are complete. Nobody had to change their booking.'],'At the starting prices, a third base adds ฿8.89 per resident a day. What is it worth to be able to change your mind?']];
function schedule(i){const [a,b,n]=plans[i];$('planRows').innerHTML=[a,b].map(([t,txt])=>'<div class="event"><b>'+t+'</b><span>'+txt+'</span></div>').join('')+'<p>'+n+'</p>'}
selectOne('data-plan',schedule);schedule(0);
const dims=[
 ['Initiative','Who started the trip?','Count the journeys residents initiate each day, including requests they communicate with assistance.'],
 ['Fulfillment','Did people get where they wanted to go?','Compare fulfilled requests with all requests. Ask about unspoken wishes separately.'],
 ['Responsiveness','How long did it take to arrive?','Measure from deciding to go until arriving, including waiting before a request was entered.'],
 ['Life space','Which places were within reach?','Count distinct places visited during the day and ask which places were missing.'],
 ['Flexibility','Could someone change their plans?','Count changes the home could honor within the time the resident considered acceptable.'],
 ['Social choice','Did they sit with the people they chose?','Ask whether the person got their preferred company or solitude. A seat location alone cannot answer that.'],
 ['Exit autonomy','Could they leave when they wanted?','Measure the time from deciding to leave until departure. Include residents who gave up waiting.'],
 ['Self-directed time','Whose schedule shaped the day?','Ask how much of the day residents spent in places they chose. Let them describe what counted as their choice.']];
dims.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.dataset.dim=i;b.setAttribute('aria-pressed',i===6);$('choices').append(b)});
function dimension(i){$('dimension').innerHTML=dims[i][1]+'<p>'+dims[i][2]+'</p>'}selectOne('data-dim',dimension);dimension(6);
const topics=[...new Set(collection.flatMap(x=>x[2]))].sort();topics.forEach(t=>$('topic').add(new Option(t,t)));
let count=8;
function search(start){if(start)count=8;const q=$('query').value.toLowerCase().trim().split(/\s+/),t=$('topic').value;
const hits=collection.filter(([label,href,groups])=>(!t||groups.includes(t))&&q.every(k=>[label,new URL(href).hostname,...groups].join(' ').toLowerCase().includes(k)));
$('resultCount').textContent=hits.length?'Showing '+Math.min(count,hits.length)+' of '+hits.length+' matching links':'No matches. Try a shorter term or choose all topics.';
$('refs').replaceChildren();for(const [label,href] of hits.slice(0,count)){const r=document.createElement('div'),a=document.createElement('a'),s=document.createElement('span');r.className='ref';a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;s.textContent=new URL(href).hostname.replace(/^www\./,'');r.append(a,s);$('refs').append(r)}
$('more').hidden=count>=hits.length}
$('query').oninput=$('topic').onchange=()=>search(true);$('more').onclick=()=>{count+=20;search(false)};search(true);
