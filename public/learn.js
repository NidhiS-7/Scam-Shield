/* Practice hub: lessons, games, XP and badges. Runs after app.js and reuses its engine. */
const sh=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const LV=[[0,"Rookie"],[60,"Watcher"],[150,"Sleuth"],[300,"Guardian"],[500,"Shield master"]];
const BADGES={first:["First steps","Earn your first XP"],eye:["Sharp eye","Perfect scam-or-legit round"],hot:["On fire","5 correct in a row"],hunter:["Flag hunter","Perfect red-flag hunt"],sleuth:["Link sleuth","Every link right"],hero:["Story hero","Safe ending in both stories"],scholar:["Scholar","Finish every lesson"],brain:["Big brain","Perfect quick quiz"]};
let PG={xp:0,best:0,lessons:[],badges:[],stories:[]};
try{Object.assign(PG,JSON.parse(localStorage.getItem("ss_prog")||"{}"))}catch{}
const keep=()=>{try{localStorage.setItem("ss_prog",JSON.stringify(PG))}catch{}};
const lvl=()=>{let i=0;LV.forEach((l,j)=>{if(PG.xp>=l[0])i=j});return i};
function toast(t){let b=$("#toasts");if(!b){b=document.createElement("div");b.id="toasts";b.setAttribute("aria-live","polite");document.body.appendChild(b)}const d=document.createElement("div");d.className="toast";d.textContent=t;b.appendChild(d);setTimeout(()=>d.remove(),2600)}
function badge(k){if(!PG.badges.includes(k)){PG.badges.push(k);keep();toast("Badge unlocked: "+BADGES[k][0]);window.ping&&ping()}}
function award(xp){if(xp<=0)return;const b=lvl();PG.xp+=xp;keep();toast("+"+xp+" XP");badge("first");if(lvl()>b){toast("Level up: "+LV[lvl()][1]);window.ping&&ping()}}
const P=()=>$("#practice");
function shell(h,back){P().innerHTML=`<button class="chip" id="bk">Back</button>${h}`;$("#bk").onclick=back||hub;scrollTo({top:0})}
const optHtml=o=>o.map((x,j)=>`<button class="op" data-j="${j}">${esc(x.t)}</button>`).join("");
function opts(sel,o,cb,once){const box=P().querySelector(sel);box.onclick=e=>{const b=e.target.closest(".op");if(!b||b.disabled)return;const x=o[+b.dataset.j];
 if(x.ok||once)[...box.children].forEach((c,j)=>{c.disabled=true;if(o[j].ok)c.classList.add("ok")});
 if(!x.ok)b.classList.add("no");b.disabled=true;cb(x.ok,b)}}
function finish(title,msg,again){shell(`<div class="hero"><h1>${title}</h1><p>${msg}</p></div><div class="row"><button class="btn" id="ag">Play again</button><button class="btn g" id="hb">Back to practice</button></div>`);$("#ag").onclick=again;$("#hb").onclick=hub;window.ping&&ping()}

/* ---------- Hub ---------- */
const MODES=[["learn","Learn the tricks","Eight short lessons, each with a check"],["spot","Scam or legit?","Eight messages, build a streak"],["hunt","Red-flag hunt","Tap the suspicious parts"],["link","Link detective","Pick the real website"],["story","Choose your reply","Branching scam stories"],["quiz","Quick quiz","Six mixed questions"]];
function hub(){
 const i=lvl(),n=LV[i+1],pct=n?Math.round((PG.xp-LV[i][0])/(n[0]-LV[i][0])*100):100;
 P().innerHTML=`<div class="hero"><h1>Train your scam radar.</h1><p>Quick games and lessons. Earn XP, unlock badges, and get faster at spotting the real thing.</p></div>
 <div class="box card lv"><div class="lvh"><b>${LV[i][1]}</b><span>${PG.xp} XP${n?`, ${n[0]-PG.xp} to ${n[1]}`:", top level"}</span></div><div class="xp"><i></i></div></div>
 <div class="modes">${MODES.map(m=>`<button class="mode" data-m="${m[0]}"><b>${m[1]}</b><span>${m[2]}</span></button>`).join("")}</div>
 <h3 class="bh">Badges ${PG.badges.length} of ${Object.keys(BADGES).length}</h3>
 <div class="badges">${Object.entries(BADGES).map(([k,v])=>`<div class="bd${PG.badges.includes(k)?" on":""}"><b>${v[0]}</b><span>${v[1]}</span></div>`).join("")}</div>`;
 P().querySelector(".modes").onclick=e=>{const m=e.target.closest(".mode");if(m)GAMES[m.dataset.m]()};
 const bar=P().querySelector(".xp i");requestAnimationFrame(()=>requestAnimationFrame(()=>{bar.style.width=pct+"%"}));
}

/* ---------- Lessons ---------- */
const LS=[
{t:"Phishing links",how:"A message pushes you to tap a link that looks like a real login page. Whatever you type goes straight to the scammer.",signs:["A brand name in the wrong place, like paypal.com.verify-now.xyz","One-letter misspellings such as paypa1","Shortened links that hide the destination"],todo:"Don’t tap. Open the company’s app, or type its address yourself.",q:["In https://secure.amazon.in.order-help.com/ which part decides who owns the site?",["amazon.in","order-help.com","secure","https"],1]},
{t:"OTP and KYC fraud",how:"A caller or SMS says your account will be blocked unless you update KYC or read out a code. The OTP is the key that approves a payment.",signs:["“Account blocked in 24 hours”","A link to “update KYC”","Anyone asking for your OTP, PIN or CVV"],todo:"Never share codes. Banks handle KYC in their app or at a branch.",q:["A caller from “your bank” asks for the OTP to stop a fraud. What do you do?",["Read it out quickly","Hang up and call the number on your card","Ask them to SMS it again","Give them half of it"],1]},
{t:"“Digital arrest” and fake officers",how:"Callers pose as police, CBI or customs, say a parcel or SIM is linked to a crime, and keep you on a video call while you transfer money.",signs:["Orders to stay on the call and tell no one","Demands to move money to a “safe account”","Threats of arrest over a call"],todo:"Hang up. No agency arrests people online or takes payment to clear a case. Report to 1930.",q:["Which is true about “digital arrest”?",["It’s a legal process for serious cases","It doesn’t exist; it’s a scam script","It only applies to businesses","It needs your Aadhaar number"],1]},
{t:"UPI and QR tricks",how:"Scammers say you’ll receive a refund, then send a collect request or QR code. Approving it sends money out of your account.",signs:["“Scan this QR to receive money”","A request to enter your UPI PIN to receive","Fake buyers on resale sites"],todo:"You never need a PIN to receive money. Decline unexpected requests.",q:["When do you enter a UPI PIN?",["To receive money","To send money or approve a payment","To check a refund","To confirm a prize"],1]},
{t:"Fake jobs and task scams",how:"You’re offered easy money for liking videos or rating products. Small early payouts build trust, then a “premium task” needs a deposit.",signs:["Contact only through WhatsApp or Telegram","Fees or “refundable” deposits to join","High pay for no skills"],todo:"Real employers don’t charge you to work. Stop at the first request for money.",q:["A job pays ₹150 for early tasks, then asks for a ₹5,000 deposit. This is…",["A normal security deposit","A trust-building scam","A tax step","A bonus"],1]},
{t:"Investment and crypto bait",how:"A friendly “analyst” or group promises guaranteed profits. A fake app shows growing gains until you try to withdraw.",signs:["Guaranteed or risk-free returns","Pressure to deposit before a deadline","Fees or taxes to unlock your withdrawal"],todo:"Use only regulated platforms. If it promises no risk, it’s lying.",q:["Which promise is a red flag?",["Returns can go up or down","Guaranteed 40% monthly, risk-free","A registered broker","Published fees"],1]},
{t:"“Hi Mum” and impersonation",how:"A message from an unknown number claims to be your child or friend with a new phone and an urgent bill to pay.",signs:["A new number and urgent money","Refusal to take a voice or video call","Emotional pressure"],todo:"Call the person on their old number. Agree on a family code word.",q:["Best first step after a “Hi Mum, new number” text?",["Send the money","Call the old number to check","Reply with your bank details","Ask them to call you at once"],1]},
{t:"Fake apps and tech support",how:"A pop-up says your phone is infected and pushes you to call a number or install a remote-control app. With it, scammers can see your screen and your OTPs.",signs:["Alarming virus warnings","Requests to install AnyDesk, TeamViewer or an .apk file","Callers who “found a problem” with your device"],todo:"Install apps only from the official store. Never give a caller remote access.",q:["A caller asks you to install a screen-sharing app to “fix” your phone. You…",["Install it","Refuse and hang up","Install it but close the banking app","Share the code it shows"],1]}];
function learn(){
 shell(`<div class="hero"><h1>Learn the tricks.</h1><p>${PG.lessons.length} of ${LS.length} done. Each lesson ends with a quick check for XP.</p></div><div class="modes">${LS.map((l,i)=>`<button class="mode${PG.lessons.includes(i)?" done":""}" data-i="${i}"><b>${l.t}</b><span>${PG.lessons.includes(i)?"Completed":"About a minute"}</span></button>`).join("")}</div>`);
 P().querySelector(".modes").onclick=e=>{const m=e.target.closest(".mode");if(m)lesson(+m.dataset.i)};
}
function lesson(i){
 const l=LS[i],o=sh(l.q[1].map((t,j)=>({t,ok:j===l.q[2]})));
 shell(`<div class="box card" style="margin-top:14px"><h3>${l.t}</h3><p>${l.how}</p><b>Warning signs</b><ul class="pl">${l.signs.map(x=>`<li>${x}</li>`).join("")}</ul><b>What to do</b><p>${l.todo}</p></div>
 <div class="box card" style="margin-top:14px"><h3>Check yourself</h3><p>${l.q[0]}</p><div id="ops">${optHtml(o)}</div><div id="fb"></div></div>`,learn);
 opts("#ops",o,ok=>{
  if(!ok){$("#fb").innerHTML=`<p class="dim">Not that one. Have another go.</p>`;return}
  const first=!PG.lessons.includes(i);if(first)PG.lessons.push(i);award(first?15:3);
  if(PG.lessons.length===LS.length)badge("scholar");
  $("#fb").innerHTML=`<div class="fb ok"><b>Right.</b> ${l.todo}</div><div class="row">${i+1<LS.length?`<button class="btn" id="nl">Next lesson</button>`:""}<button class="btn g" id="bl">All lessons</button></div>`;
  $("#bl").onclick=learn;if($("#nl"))$("#nl").onclick=()=>lesson(i+1);
 });
}

/* ---------- Scam or legit ---------- */
const SC=[
["Dear customer, your SBI account will be blocked within 24 hours. Complete KYC now: http://sbi-kyc-update.top/login and share the OTP received.",1,"Threat, deadline, a look-alike link and an OTP request. Banks never do KYC by link."],
["Hi, your FedEx parcel is on hold due to an unpaid customs fee of ₹49. Pay now at http://fedex-redelivery.click/pay or it will be returned.",1,"A tiny fee on a look-alike site is a card-capture trick."],
["HDFC Bank: Rs 450.00 debited from a/c XX1234 on 05-12 at SWIGGY. If not you, call the number on the back of your card.",0,"Informational, no link, and it sends you to the number on your own card."],
["Congratulations! Work from home, earn up to ₹5,000 per day by liking videos. No experience needed. Join our Telegram group and pay a ₹500 registration fee.",1,"Easy money, Telegram, and a fee to start working: a task scam."],
["Your Amazon order #402-1234 has shipped and will arrive Thursday. Track it in the Amazon app. Never share your OTP or password with anyone.",0,"No link and no ask. It points you to the app and warns you about OTPs."],
["This is CBI. A parcel in your name was seized at customs. You are under digital arrest. Stay on the call and do not tell anyone. Pay the fine via UPI to clear your name.",1,"“Digital arrest” doesn’t exist. Real agencies don’t demand secrecy or UPI payments."],
["Hi Mum, I dropped my phone in water and this is my new number. Can you pay this bill for me? It’s urgent, I’ll pay you back tonight.",1,"A new number plus urgent money is the classic impersonation script. Call the old number."],
["Never share this OTP with anyone. 482913 is your login code for Zomato. Valid for 10 minutes.",0,"A code you asked for, with a warning not to share it."],
["Reminder: your electricity bill of ₹1,240 is due on 12 Dec. Pay through the official app or at the office counter. Ignore if already paid.",0,"Calm and specific, and it sends you to official channels."],
["Join our VIP trading group. Guaranteed returns of 40% a month, risk-free. Insider tips from our analyst. Limited seats, deposit today.",1,"Guaranteed, risk-free returns don’t exist."],
["WARNING: your phone has been hacked. Call us now on +1 888 555 0142 and install AnyDesk so our engineer can remove the virus.",1,"A fake alarm plus a remote-access app: they want control of your phone."],
["SBI: Rs 2,000 credited to your a/c XX4521 on 03-12 via UPI. Avl Bal Rs 9,800.",0,"A plain credit alert with no link and no request."],
["Your electricity refund of ₹2,300 is ready. Scan this QR code and enter your UPI PIN to receive it.",1,"You never scan or enter a PIN to receive money."],
["Your Flipkart order is out for delivery today. Track it in the Flipkart app.",0,"No link, no payment, just a pointer to the app."]];
function spot(){
 const q=sh(SC).slice(0,8);let i=0,ok=0,st=0,best=0,pts=0;
 const step=()=>{
  if(i>=q.length){const perfect=ok===q.length,bonus=perfect?20:0;award(pts+bonus);PG.best=Math.max(PG.best,best);keep();if(perfect)badge("eye");if(best>=5)badge("hot");
   return finish(`${ok} of ${q.length} right.`,`Best streak ${best}. You earned ${pts+bonus} XP${perfect?", including a perfect-round bonus":""}.`,spot)}
  shell(`<div class="prog">${q.map((_,k)=>`<i class="${k<i?"d":k===i?"c":""}"></i>`).join("")}</div><div class="box q"><div class="dim">Streak ${st}</div><blockquote>${esc(q[i][0])}</blockquote><div class="opts"><button class="btn" data-a="1">Scam</button><button class="btn g" data-a="0">Looks legit</button></div><div id="fb"></div></div>`);
  P().querySelector(".opts").onclick=e=>{const a=e.target.dataset.a;if(a==null)return;const right=+a===q[i][1];
   if(right){ok++;st++;best=Math.max(best,st);pts+=10+Math.min(st,5)*2}else st=0;
   const r=analyze(q[i][0]);
   P().querySelector(".opts").remove();
   $("#fb").innerHTML=`<div class="fb ${right?"ok":"bad"}"><b>${right?"Correct.":"Not quite."}</b> ${esc(q[i][2])}<div class="dim" style="margin-top:6px">Engine: ${r.score}/100${r.sigs.length?", "+r.sigs.slice(0,3).map(x=>esc(x.t.toLowerCase())).join(", "):", no scam tactics found"}.</div></div><div class="row"><button class="btn" id="nx">${i+1<q.length?"Next":"Finish"}</button></div>`;
   $("#nx").onclick=()=>{i++;step()}};
 };step();
}

/* ---------- Red-flag hunt ---------- */
const HU=[
"[[URGENT]]: Dear customer, your SBI account will be [[blocked within 24 hours]]. [[Verify KYC now]] at [[http://sbi-kyc-update.top/login]] and [[share the OTP]] you receive.",
"Hi, this is Priya from HR. [[Work from home]] roles pay [[₹4,000 per day]] for [[liking videos]]. [[No experience needed]]. Message us on [[Telegram]] and pay a [[₹500 registration fee]] to start.",
"Reminder: your electricity bill of ₹1,240 is due on 12 Dec. Pay through the official app or at the office counter. Ignore if already paid.",
"[[Congratulations!]] You have won a [[free iPhone]]. To [[claim your prize]], pay a [[₹199 delivery fee]] by UPI within [[10 minutes]].",
"[[This is the CBI.]] A parcel in your name contains illegal items and you are under [[digital arrest]]. [[Stay on the call]], [[do not tell anyone]] and [[transfer ₹90,000]] to our safe account."];
function hunt(){
 let i=0,tot=0,flawless=true;const msgs=sh(HU);
 const step=()=>{
  if(i>=msgs.length){award(tot);if(flawless)badge("hunter");return finish("Hunt complete.",`You earned ${tot} XP${flawless?" and a flawless run":""}.`,hunt)}
  const m=msgs[i],n=(m.match(/\[\[/g)||[]).length;
  const body=m.split(/(\[\[.*?\]\])/).filter(x=>x!=="").map(p=>p.startsWith("[[")?`<button class="tk" data-f="1">${esc(p.slice(2,-2))}</button>`:p.split(/(\s+)/).map(w=>w===""?"":/^\s+$/.test(w)?w:`<button class="tk">${esc(w)}</button>`).join("")).join("");
  shell(`<div class="prog">${msgs.map((_,k)=>`<i class="${k<i?"d":k===i?"c":""}"></i>`).join("")}</div><div class="box q"><p class="dim">Tap every word or phrase that looks suspicious. Some messages are completely fine.</p><div class="msg" id="hm">${body}</div><div id="fb"></div><div class="row"><button class="btn" id="ck">Check answers</button></div></div>`);
  const hm=$("#hm");hm.onclick=e=>{const t=e.target.closest(".tk");if(t&&!t.disabled)t.classList.toggle("sel")};
  $("#ck").onclick=()=>{let hit=0,miss=0,fp=0;
   hm.querySelectorAll(".tk").forEach(t=>{const s=t.classList.contains("sel"),f=t.dataset.f==="1";t.disabled=true;t.classList.remove("sel");
    if(f&&s){t.classList.add("hit");hit++}else if(f){t.classList.add("miss");miss++}else if(s){t.classList.add("fp");fp++}});
   const perfect=!miss&&!fp,xp=Math.max(0,hit*4-fp*2)+(perfect?8:0);tot+=xp;if(!perfect)flawless=false;
   $("#fb").innerHTML=`<div class="fb ${perfect?"ok":"bad"}"><b>${n===0?(fp?"This one was fine.":"Right, nothing to flag."):`${hit} of ${n} flags found.`}</b> ${n===0?"Calm tone, specific details and official channels. Not every message is a scam.":"Green = found, red underline = missed."}${fp?` Crossed-out words were not suspicious.`:""} +${xp} XP</div>`;
   $("#ck").textContent=i+1<msgs.length?"Next message":"Finish";$("#ck").onclick=()=>{i++;step()}};
 };step();
}

/* ---------- Link detective ---------- */
const LK=[
["Which is the real PayPal login page?",[["https://www.paypal.com/signin",1],["https://paypal.com.secure-login.xyz/signin",0],["https://paypa1.com/signin",0],["http://paypal-support.top/login",0]],"Read the owner from the end of the domain. The fakes bury “paypal” inside another domain, swap in a 1, or use an unrelated ending."],
["Which is SBI’s real website?",[["https://sbi.co.in",1],["https://sbi-co-in.com",0],["https://sbi.co.in.help-desk.xyz",0],["https://sbicoin.net",0]],"“sbi.co.in” followed by more words (help-desk.xyz) means a different owner. Hyphens and near-spellings are also tells."],
["Which is the real Amazon India account page?",[["https://arnazon.in/your-account",0],["https://www.amazon.in/gp/your-account",1],["https://amazon.in.order-help.com/account",0],["https://amazon-in.shop/account",0]],"“rn” squeezed together looks like “m”. And the owner is order-help.com in the third link."],
["Which is the real Google sign-in?",[["https://accounts.gooogle.com",0],["https://google.com-security.info",0],["https://accounts.google.com",1],["https://google-accounts.top",0]],"A subdomain like accounts. is fine when the owner (google.com) is right. “gooogle” has an extra o, and the others belong to different owners."],
["Which is the real IRCTC site?",[["https://irctc.co.in.refund-claim.cc",0],["https://lrctc.co.in",0],["https://www.irctc.co.in",1],["https://irctc-tickets.online",0]],"A lowercase L looks like an I. And anything after “.co.in” changes who owns it."],
["Which is the real Netflix login?",[["https://netflix.com@bill-help.xyz/login",0],["https://netf1ix.com/login",0],["https://www.netflix.com/login",1],["https://netflix-billing.click/login",0]],"Everything before an @ is ignored by the browser, so the first link really goes to bill-help.xyz."]];
function link(){
 const qs=sh(LK);let i=0,ok=0;
 const step=()=>{
  if(i>=qs.length){const perfect=ok===qs.length;award(ok*8+(perfect?12:0));if(perfect)badge("sleuth");return finish(`${ok} of ${qs.length} found.`,`You earned ${ok*8+(perfect?12:0)} XP.`,link)}
  const q=qs[i],o=sh(q[1].map(([t,k])=>({t,ok:!!k})));
  shell(`<div class="prog">${qs.map((_,k)=>`<i class="${k<i?"d":k===i?"c":""}"></i>`).join("")}</div><div class="box q"><h3>${q[0]}</h3><div id="ops">${optHtml(o)}</div><div id="fb"></div></div>`);
  opts("#ops",o,good=>{if(good)ok++;
   P().querySelectorAll("#ops .op").forEach((b,j)=>{const r=urlCheck(o[j].t);b.insertAdjacentHTML("beforeend",`<small>Owner: ${esc(r?r.reg:"?")}</small>`)});
   $("#fb").innerHTML=`<div class="fb ${good?"ok":"bad"}"><b>${good?"Correct.":"Not quite."}</b> ${esc(q[2])}</div><div class="row"><button class="btn" id="nx">${i+1<qs.length?"Next":"Finish"}</button></div>`;
   $("#nx").onclick=()=>{i++;step()}},true);
 };step();
}

/* ---------- Choose your reply (branching stories) ---------- */
const ST={
bank:{t:"The urgent bank call",n:{
 s:{x:"Your phone rings. “This is the HDFC fraud team. A ₹48,000 transfer from your account is in progress. To stop it, read me the OTP we just sent.” Your phone did just buzz with a code.",o:[["Read out the OTP to stop the transfer","bad"],["Ask for his employee ID","id"],["Say you’ll call the bank back, then hang up","good"]]},
 id:{x:"He gives an ID instantly, then raises his voice: “Every second you delay costs you money! Read the code now!”",o:[["Give the code to be safe","bad"],["Hang up and call the number on the back of your card","good"]]},
 bad:{end:0,x:"The OTP was approving a payment, not cancelling one. ₹48,000 is gone. The code message itself said not to share it. Call your bank and 1930 immediately."},
 good:{end:1,x:"You call the number on your card. The bank confirms there’s no transfer and no fraud-team call. You block the number and warn your family. Well played."}}},
job:{t:"The WhatsApp job offer",n:{
 s:{x:"A message from an unknown number: “Earn ₹4,000 a day by liking videos from home. Reply YES to start.”",o:[["Reply YES, it’s easy money","t"],["Search the company name first","look"],["Block and report the number","good"]]},
 t:{x:"You’re added to a Telegram group. After three tasks you receive ₹150. Then a “manager” says: “Premium task unlocks ₹12,000 profit. Deposit ₹5,000, fully refundable.”",o:[["Deposit it, you’ve already been paid once","bad"],["Stop. No real job asks for a deposit","good2"]]},
 look:{x:"You find no registration, no website, and posts from people who lost money. The sender pushes: “Only 5 spots left today!”",o:[["Join anyway, just to see","t"],["Block and report","good"]]},
 bad:{end:0,x:"The ₹150 was bait. After your deposit comes a new fee, then silence. Every step asked for a little more money. Report it at 1930."},
 good:{end:1,x:"Blocked and reported. Easy money that arrives by message is almost always a hook."},
 good2:{end:1,x:"You keep your savings and walk away with ₹150 of bait. The moment a job asks for money, it’s a scam. Report the group."}}}};
function story(){
 shell(`<div class="hero"><h1>Choose your reply.</h1><p>Real scams branch like a story. Pick what you’d do and see where it leads.</p></div><div class="modes">${Object.entries(ST).map(([k,v])=>`<button class="mode${PG.stories.includes(k)?" done":""}" data-k="${k}"><b>${v.t}</b><span>${PG.stories.includes(k)?"Safe ending found":"Play"}</span></button>`).join("")}</div>`);
 P().querySelector(".modes").onclick=e=>{const m=e.target.closest(".mode");if(m)play(m.dataset.k)};
}
function play(k,cur="s",trail=[]){
 const s=ST[k],nd=s.n[cur];
 if(nd.end!==undefined){
  const first=nd.end&&!PG.stories.includes(k);if(nd.end&&first)PG.stories.push(k);award(nd.end?(first?30:5):5);
  if(Object.keys(ST).every(x=>PG.stories.includes(x)))badge("hero");
  return shell(`<div class="box card" style="margin-top:14px"><h3>${s.t}</h3>${trail.map(x=>`<p class="you">You: ${esc(x)}</p>`).join("")}<div class="fb ${nd.end?"ok":"bad"}"><b>${nd.end?"Safe ending.":"You were scammed."}</b> ${esc(nd.x)}</div><div class="row"><button class="btn" id="ag">${nd.end?"Replay":"Try again"}</button><button class="btn g" id="ot">Other stories</button></div></div>`,story),
   $("#ag").onclick=()=>play(k),$("#ot").onclick=story,window.ping&&ping();
 }
 shell(`<div class="box card" style="margin-top:14px"><h3>${s.t}</h3>${trail.map(x=>`<p class="you">You: ${esc(x)}</p>`).join("")}<p>${esc(nd.x)}</p><div id="ops">${nd.o.map((o,j)=>`<button class="op" data-j="${j}">${esc(o[0])}</button>`).join("")}</div></div>`,story);
 $("#ops").onclick=e=>{const b=e.target.closest(".op");if(b){const o=nd.o[+b.dataset.j];play(k,o[1],[...trail,o[0]])}};
}

/* ---------- Quick quiz ---------- */
const QZ=[
["True or false: a bank employee may ask for your OTP to cancel a fraudulent transaction.",["True","False"],1,"Never. OTPs approve payments, and no genuine staff will ask for one."],
["Which domain actually owns https://secure.paypal.com.login-now.xyz/ ?",["paypal.com","secure.paypal.com","login-now.xyz","com.login-now"],2,"The owner is the last part before the first slash: login-now.xyz."],
["True or false: you must enter your UPI PIN to receive money.",["True","False"],1,"A PIN is only for sending. A “receive” flow that asks for it is taking money out."],
["A caller says you’re under “digital arrest”. What’s right?",["Stay on the call and obey","Hang up; it’s a scam","Pay the fine to clear it","Share your Aadhaar"],1,"No agency does this. Hang up and report to 1930."],
["Which payment request is the biggest red flag?",["Pay on delivery at your door","Buy gift cards and send the codes","Pay by card on a known site","Pay through the official app"],1,"Gift cards and crypto are hard to trace or reverse, which is why scammers love them."],
["A job asks for a “refundable” ₹2,000 deposit. This is…",["Normal practice","A scam sign","Required by law","A tax"],1,"Real employers never charge you to hire you."],
["Safest way to reach your bank after a worrying message?",["Tap the link in the message","Open the official app or type the site yourself","Call the number in the SMS","Reply to the SMS"],1,"Go to the source yourself, never through the message."],
["Which email sign suggests spoofing?",["Matching From and Reply-To","SPF passes","Reply-To on a different, free-mail domain","A plain greeting"],2,"A mismatched Reply-To sends your answer to someone else."],
["You shared an OTP and money left your account. First move?",["Wait a day","Call your bank to freeze it, then 1930","Message the caller","Delete the SMS"],1,"Minutes matter: bank first, then 1930 and cybercrime.gov.in."],
["Which is a sign a prize message is fake?",["You entered the contest","It asks for a fee to release the prize","It comes from a brand’s verified app","It has no links"],1,"Real prizes are free to claim."]];
function quiz(){
 const qs=sh(QZ).slice(0,6);let i=0,ok=0;
 const step=()=>{
  if(i>=qs.length){const perfect=ok===qs.length,xp=ok*6+(perfect?10:0);award(xp);if(perfect)badge("brain");return finish(`${ok} of ${qs.length} right.`,`You earned ${xp} XP.`,quiz)}
  const q=qs[i],o=sh(q[1].map((t,j)=>({t,ok:j===q[2]})));
  shell(`<div class="prog">${qs.map((_,k)=>`<i class="${k<i?"d":k===i?"c":""}"></i>`).join("")}</div><div class="box q"><h3>${q[0]}</h3><div id="ops">${optHtml(o)}</div><div id="fb"></div></div>`);
  opts("#ops",o,good=>{if(good)ok++;$("#fb").innerHTML=`<div class="fb ${good?"ok":"bad"}"><b>${good?"Correct.":"Not quite."}</b> ${esc(q[3])}</div><div class="row"><button class="btn" id="nx">${i+1<qs.length?"Next":"Finish"}</button></div>`;$("#nx").onclick=()=>{i++;step()}},true);
 };step();
}

const GAMES={learn,spot,hunt,link,story,quiz};
hub();
