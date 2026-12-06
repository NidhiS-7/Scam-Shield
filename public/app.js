
const $=s=>document.querySelector(s);
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- Knowledge base ---------- */
const BRANDS={paypal:"paypal.com",amazon:"amazon.com",google:"google.com",microsoft:"microsoft.com",apple:"apple.com",netflix:"netflix.com",facebook:"facebook.com",instagram:"instagram.com",whatsapp:"whatsapp.com",linkedin:"linkedin.com",sbi:"sbi.co.in",hdfc:"hdfcbank.com",hdfcbank:"hdfcbank.com",icici:"icicibank.com",icicibank:"icicibank.com",axisbank:"axisbank.com",paytm:"paytm.com",phonepe:"phonepe.com",flipkart:"flipkart.com",fedex:"fedex.com",dhl:"dhl.com",irctc:"irctc.co.in",uidai:"uidai.gov.in"};
const RISKY_TLD=/\.(zip|top|xyz|click|country|gq|tk|ml|cf|ga|work|support|loan|rest|live|buzz|icu|cyou|monster|link|site|online)$/;
const SHORT=/^(bit\.ly|tinyurl\.com|t\.co|goo\.gl|cutt\.ly|rb\.gy|is\.gd|shorturl\.at|ow\.ly|t\.ly)$/;
const SENS=/(login|signin|verify|secure|update|account|kyc|wallet|claim|bonus|reward|refund|support|billing|redelivery)/;
/* [category, weight, title, explanation, regex] */
const RULES=[
["Urgency",14,"Pressure to act fast","Scammers rush you so you don’t stop to check.",/\b(urgent(ly)?|immediately|within \d+ ?(hours?|hrs|minutes?|mins?)|last chance|expires? (today|soon)|act now|final (notice|warning)|right away|today only|24 hours)\b/gi],
["Threat",18,"Threat of loss or penalty","Fear of blocked accounts or fines is a common lever to bypass your judgment.",/\b(account (will be |has been |is )?(suspended|blocked|locked|closed|deactivated)|legal action|arrest(ed)?|warrant|penalty|terminated|unauthori[sz]ed (login|transaction|activity)|suspicious activity|unusual activity)\b/gi],
["Authority",28,"Impersonates an authority","Real agencies don’t investigate or settle cases over chat, calls or UPI. “Digital arrest” does not exist in law.",/\b(cbi|customs|narcotics|trai|enforcement directorate|cyber ?crime (cell|branch)|income tax (dept|department)|digital arrest|parcel (was |is )?seized|under (investigation|arrest))\b/gi],
["Credentials",22,"Asks for secrets","OTPs, PINs, CVVs and passwords are never requested by genuine banks or companies.",/\b(otp|one[- ]time (password|code)|cvv|upi pin|atm pin|password|passcode|card number|net ?banking|login details|aadhaar|pan (card|number)|seed phrase|recovery phrase)\b/gi],
["Credentials",20,"Asks you to “verify” details","Unprompted requests to verify, update or reactivate an account are the core of phishing.",/\b(verify|confirm|update|re-?activate|validate|complete)\b.{0,40}\b(account|identity|details|kyc|bank|card|payment|wallet)\b/gi],
["Payment",22,"Asks for money in a hard-to-reverse way","Gift cards, crypto, UPI transfers and “fees” are favoured because they can’t be recalled.",/\b(gift ?cards?|google play card|bitcoin|usdt|crypto(currency)?|wire transfer|western union|processing fee|registration fee|customs fee|advance (fee|payment)|refundable deposit|pay (the )?fine|send money|transfer (the )?(amount|funds))\b/gi],
["Greed",24,"Too-good-to-be-true reward","Unexpected prizes and easy money bait you into paying or sharing details.",/\b(you (have )?won|lottery|congratulations|jackpot|lucky draw|claim (your )?(prize|reward|gift)|free (iphone|gift|recharge)|reward points?)\b/gi],
["Greed",22,"Fake job or task scheme","Pay-to-work, “like and earn” and Telegram task jobs are a widespread fraud pattern.",/\b(work from home|part[- ]time job|earn (up to )?(₹|rs\.?|\$)?\s?\d[\d,]*\s?(per|a|\/)\s?(day|hour|week)|like (and|&) (subscribe|review)|no experience (needed|required)|telegram (group|channel)|tasks? based)\b/gi],
["Greed",24,"Unrealistic investment promise","Guaranteed or risk-free returns don’t exist in legitimate investing.",/\b(guaranteed returns?|double your (money|investment)|risk[- ]free|100% (profit|returns?)|insider tip|trading signals?|high returns?)\b/gi],
["Greed",24,"Advance-fee story","Inheritance, stranded-abroad and large-transfer stories end with you paying a fee.",/\b(inheritance|beneficiary|deceased|diplomat|stuck (abroad|overseas)|my late (husband|father)|transfer .{0,20}million)\b/gi],
["Secrecy",24,"Asks you to keep it secret","Isolation stops friends and family from spotting the scam.",/\b(do not (tell|inform|share this)|keep (this )?(confidential|secret)|don[’']?t tell (anyone|your family)|stay on (the )?(call|line))\b/gi],
["Urgency",26,"Tech-support or remote-access pitch","Fake alerts push you to install remote-control apps or call a scam line.",/\b(virus detected|your (computer|device|phone) (is|has been) (infected|hacked)|call (us )?(now|immediately)|anydesk|teamviewer|remote access|install (this )?(app|apk)|\.apk)\b/gi],
["Link",18,"Delivery problem with a fee or action","Fake courier notices ask for a small payment, which captures your card.",/\b(package|parcel|delivery|courier)\b.{0,50}\b(failed|held|on hold|pending|unable|reschedule|fee|customs|unpaid)\b/gi],
["Link",10,"Prompts you to click","Messages built around a link to tap are more often phishing than information.",/\b(click (the )?(link|here|below)|tap (the )?link|open (the )?link|log ?in (here|now|below))\b/gi],
["Hype",8,"Impersonal greeting","Mass messages use generic greetings instead of your name.",/\b(dear (customer|user|sir|madam|valued|account holder)|valued customer)\b/gi],
["Payment",12,"Pushes a phone number to call","Scam numbers connect you to someone trained to pressure you.",/call .{0,24}\+?\d[\d \-]{8,}/gi],
["Impersonation",24,"Family-or-friend impersonation script","“New number, urgent money” messages pretend to be someone you know. Call them on their old number first.",/\b((hi|hello|hey),? (mum|mom|mummy|dad|papa|bhai|didi)|new (phone )?number|dropped my phone|lost my phone)\b/gi],
["Payment",18,"Asks you to pay a bill or deposit for someone","Urgent requests to pay on someone’s behalf, or to deposit quickly, are how money gets moved before you think.",/\b(pay (this|my|the) (bill|invoice|fee)|deposit (today|now|immediately)|pay (it )?now)\b/gi],
["Payment",30,"Scan-or-PIN money-out trick","Scanning a QR code or entering your UPI PIN always sends money out. You never do either to receive it.",/\b(scan (this|the|our) qr( code)?|enter your (upi )?pin)\b/gi],
["Urgency",12,"Artificial scarcity","“Limited seats” and countdowns are there to stop you thinking it through.",/\b(limited (seats|slots|spots|offer)|only \d+ (seats|spots|slots) left|hurry)\b/gi]];
const SAFE=/\b(do not|never|don[’']?t) share (your |this )?(otp|password|pin|cvv)\b|\bif (this was|not) you\b.{0,40}\b(back of your card|official app|branch)\b/gi;

/* ---------- Engine ---------- */
function lev(a,b){const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]}
const norm=s=>s.replace(/0/g,"o").replace(/1/g,"l").replace(/3/g,"e").replace(/5/g,"s").replace(/rn/g,"m").replace(/vv/g,"w");
function regDomain(h){const p=h.split(".");if(p.length<=2)return h;const sl=["co","com","org","gov","net","ac","nic"];return(p[p.length-1].length===2&&sl.includes(p[p.length-2]))?p.slice(-3).join("."):p.slice(-2).join(".")}
function combine(s){let p=1,n=0;for(const x of s){if(x.w>0)p*=1-Math.min(x.w,60)/100*.85;else n+=x.w}return Math.max(0,Math.min(99,Math.round((1-p)*100+n)))}

function urlCheck(raw){
 let u;try{u=new URL(/^[a-z]+:\/\//i.test(raw)?raw:"http://"+raw)}catch{return null}
 const host=u.hostname.toLowerCase(),reg=regDomain(host),label=reg.split(".")[0],sig=[],add=(w,t,why)=>sig.push({w,t,why,cat:"Link",ev:[host]});
 let trusted=null;
 if(/^\d{1,3}(\.\d{1,3}){3}$/.test(host))add(35,"Link goes to a raw IP address","Real services use named domains, not numbers.");
 if(host.includes("xn--")||/[^\x00-\x7F]/.test(host))add(40,"Look-alike characters in the domain","Punycode or foreign letters can imitate a trusted name.");
 if(/@/.test(raw.replace(/^[a-z]+:\/\//i,"").split("/")[0]))add(35,"Hidden destination using @","Everything before @ is ignored by the browser, so the real site is after it.");
 for(const[b,dom]of Object.entries(BRANDS)){
  if(reg===dom||(label===b&&/\.(com|in|co\.in|co\.uk|org|net|gov\.in)$/.test(reg))){trusted=b;continue}
  const toks=host.split(/[.\-]/);
  if(label===b)add(40,`Uses “${b}” on an unusual domain ending`,`The real ${b} site is ${dom}; this is ${reg}.`);
  else if(toks.includes(b)&&!trusted)add(45,`Borrows the name “${b}” but belongs to ${reg}`,`Scammers put a brand in the address; the part that counts is the end: ${reg}.`);
  else if(b.length>=5&&label.length>=5&&(norm(label)===b||lev(label,b)===1))add(45,`Spelled like “${b}” but isn’t`,`${reg} is a one-letter variation of ${dom}.`);
 }
 if(RISKY_TLD.test(host))add(18,"Domain ending often used for abuse","Cheap endings like this are heavily used in throwaway scam sites.");
 if(SHORT.test(host))add(22,"Shortened link hides the destination","You can’t see where it leads before you tap.");
 if(u.protocol==="http:")add(12,"Not encrypted (http)","Legitimate login and payment pages use https.");
 if((host.match(/-/g)||[]).length>=3||host.split(".").length>=5)add(15,"Cluttered address","Long hyphenated or deeply nested addresses are used to bury the real domain.");
 if(SENS.test(host+u.pathname))add(12,"Sensitive keywords in the address","Words like login, verify or claim appear in phishing pages.");
 if(raw.length>110)add(6,"Very long link","Long links often hide tracking or redirects.");
 if(trusted&&!sig.length)sig.push({w:-14,t:`Matches the real ${trusted} domain`,why:"The address itself looks genuine. Phishing can still arrive through it, so check why you got it.",cat:"Link",ev:[host]});
 return{raw,host,reg,sig,score:combine(sig),trusted};
}
function headerCheck(t){
 const g=r=>(t.match(r)||[])[1]||"",s=[],from=g(/^from:\s*(.+)$/im),rt=g(/^reply-to:\s*(.+)$/im);
 const dom=x=>((x.match(/@([\w.\-]+)/)||[])[1]||"").toLowerCase();
 if(!from)return s;const fd=dom(from);
 if(rt&&dom(rt)&&regDomain(dom(rt))!==regDomain(fd))s.push({w:28,cat:"Sender",t:"Replies go to a different address",why:"The visible sender and the reply address don’t match, a classic spoofing sign.",ev:[`From ${fd} → Reply ${dom(rt)}`]});
 const nm=from.replace(/<.*/,"").toLowerCase();
 for(const[b,d]of Object.entries(BRANDS))if(nm.includes(b)&&regDomain(fd)!==d&&!regDomain(fd).startsWith(b+".")){s.push({w:40,cat:"Sender",t:`Sender name says “${b}” but the address doesn’t`,why:`The email actually comes from ${fd}.`,ev:[from.trim()]});break}
 const f=t.match(/\b(spf|dkim|dmarc)=(fail|softfail|none)\b/gi);
 if(f)s.push({w:30,cat:"Sender",t:"Email authentication failed",why:"SPF, DKIM or DMARC checks failed, meaning the sender may not be who it claims.",ev:[...new Set(f.map(x=>x.toLowerCase()))]});
 return s;
}
function analyze(text){
 const sigs=[],ranges=[],links=[];
 sigs.push(...headerCheck(text));
 for(const[cat,w,t,why,re]of RULES){const ev=[];for(const m of text.matchAll(re)){if(ev.length<3)ev.push(m[0].trim());ranges.push({s:m.index,e:m.index+m[0].length,sev:w>=20?"bad":"warn"})}if(ev.length)sigs.push({w,cat,t,why,ev})}
 if([...text.matchAll(SAFE)].length)sigs.push({w:-12,cat:"Hype",t:"Includes a genuine security reminder",why:"Real companies warn you not to share OTPs or passwords.",ev:["do not share OTP / password"]});
 const UR=/(?:https?:\/\/|www\.)[^\s<>"')]+|(?<![@\w.\-])[a-z0-9\-]+(?:\.[a-z0-9\-]+)*\.(?:com|in|net|org|xyz|top|click|info|co|me|io|link|live|site|online|support|work|zip|app|ly|gl)\b(?:\/[^\s<>"')]*)?/gi;
 for(const m of text.matchAll(UR)){const raw=m[0].replace(/[.,;:!?]+$/,"");const r=urlCheck(raw);if(r){links.push(r);sigs.push(...r.sig.map(x=>({...x,ev:[raw]})));ranges.push({s:m.index,e:m.index+raw.length,sev:r.score>=40?"bad":r.score>=15?"warn":""})}}
 const letters=text.replace(/[^A-Za-z]/g,"");if(letters.length>40&&(letters.replace(/[^A-Z]/g,"").length/letters.length)>.5)sigs.push({w:8,cat:"Hype",t:"Mostly capital letters",why:"Shouting text is used to create alarm.",ev:[]});
 const cats=new Set(sigs.filter(s=>s.w>0).map(s=>s.cat));
 if((cats.has("Urgency")||cats.has("Threat")||cats.has("Authority")||cats.has("Secrecy")||cats.has("Impersonation"))&&(cats.has("Credentials")||cats.has("Payment")||cats.has("Link")||cats.has("Greed")))sigs.push({w:14,cat:"Pattern",t:"Pressure plus a request",why:"Urgency or fear combined with an ask for data, money or a click is the signature of social engineering.",ev:[]});
 const score=combine(sigs),v=score<22?"ok":score<50?"warn":"bad";
 const conf=(text.trim().length<35&&!links.length)?"Low":(cats.size>=3||score>=60||(!sigs.length&&text.length>200))?"High":"Medium";
 sigs.sort((a,b)=>b.w-a.w);
 return{score,v,conf,sigs,ranges,links,cats,ent:entities(text)};
}
function entities(t){return{phones:[...new Set((t.match(/\+?\d[\d\s\-]{8,13}\d/g)||[]).map(x=>x.trim()))].slice(0,4),upi:[...new Set(t.match(/[\w.\-]+@(?:oksbi|okhdfcbank|okicici|okaxis|ybl|ibl|axl|paytm|upi|apl)\b/gi)||[])].slice(0,3)}}
function actions(r){
 const a=[],c=r.cats,hi=r.v!=="ok";
 if(c.has("Authority"))a.push("Hang up. Police and agencies never demand money or secrecy over a call. Call the official number yourself.");
 if(c.has("Impersonation"))a.push("Call the person on the number you already have, or ask a question only they could answer, before sending anything.");
 if(c.has("Credentials"))a.push("Never share OTPs, PINs, CVV or passwords. Genuine staff don’t ask for them.");
 if(c.has("Payment")||c.has("Greed"))a.push("Don’t pay any “fee” to receive a prize, job, refund or parcel. Real ones are free to claim.");
 if(r.links.some(l=>l.score>=15))a.push("Don’t tap the link. Open the official app or type the website address yourself.");
 if(c.has("Sender"))a.push("Check the sender’s full address, not just the display name.");
 if(c.has("Urgency")||c.has("Threat"))a.push("Pause for ten minutes. Genuine problems survive a short wait; scams don’t.");
 if(c.has("Secrecy"))a.push("Talk to someone you trust before doing anything.");
 if(r.v==="bad")a.push("Report it: in India call 1930 or visit cybercrime.gov.in. Block the sender and delete the message.");
 if(!hi)a.push("No strong red flags, but still confirm through an official app or number before sharing details or paying.");
 if(r.v==="warn"&&a.length<3)a.push("If unsure, contact the company using details from its official website.");
 return a;
}
const defang=u=>u.replace(/^http/i,"hxxp").replace(/\./g,"[.]");

/* ---------- Check view ---------- */
const SAMPLES=[
["Bank KYC SMS","Dear customer, your SBI account will be blocked within 24 hours. Complete KYC now: http://sbi-kyc-update.top/login and share the OTP received."],
["“Digital arrest”","This is CBI. A parcel in your name was seized at customs. You are under digital arrest. Stay on the call and do not tell anyone. Pay the fine via UPI to clear your name."],
["Phishing email","From: PayPal Support <help@secure-mail.com>\nReply-To: refunds@gmail.com\nAuthentication-Results: spf=fail dkim=none dmarc=fail\n\nDear user, unusual activity detected. Verify your account now: https://paypal.com.account-verify.xyz/signin"],
["Job offer","Congratulations! Work from home, earn up to ₹5,000 per day by liking videos. No experience needed. Join our Telegram group and pay a ₹500 registration fee."],
["Real order SMS","Your Amazon order #402-1234 has shipped and will arrive Thursday. Track it in the Amazon app. Never share your OTP or password with anyone."]];
$("#samples").innerHTML=SAMPLES.map((s,i)=>`<button class="chip" data-i="${i}">${s[0]}</button>`).join("");
$("#samples").onclick=e=>{const i=e.target.dataset.i;if(i!=null){$("#in").value=SAMPLES[i][1];run()}};
const VT={ok:["Looks low risk","No strong signs of a scam were found."],warn:["Be careful: this looks suspicious","Several signs match known scam patterns."],bad:["Likely a scam","This matches multiple well-known scam tactics. Don’t engage."]};
function hl(text,ranges){
 const rs=ranges.filter(r=>r.sev).sort((a,b)=>a.s-b.s),out=[];let p=0;
 for(const r of rs){if(r.s<p)continue;out.push(esc(text.slice(p,r.s)),`<mark class="${r.sev}">${esc(text.slice(r.s,r.e))}</mark>`);p=r.e}
 out.push(esc(text.slice(p)));return out.join("");
}
let last=null;
function run(){const t=$("#in").value.trim(),b=$("#in").parentElement;if(!t||matchMedia("(prefers-reduced-motion: reduce)").matches)return doRun();b.classList.add("scan");window.ping&&ping();setTimeout(()=>{b.classList.remove("scan");doRun()},650)}
function doRun(){
 const text=$("#in").value.trim();if(!text){$("#res").innerHTML="";return}
 const r=analyze(text);last={text,r};
 const[h,sub]=VT[r.v],acts=actions(r);
 $("#res").innerHTML=`
 <div class="verdict ${r.v}"><div class="vt"><div><h2>${h}</h2><div class="meta">${sub} Confidence: ${r.conf}${r.conf==="Low"?" (very little to judge)":""}.</div></div><div class="score">${r.score}<small> / 100 risk</small></div></div>
  <div class="meter"><div class="track"><i class="z ok"></i><i class="z warn"></i><i class="z bad"></i><b class="mk" id="mk" style="left:0"></b></div><div class="ticks"><span>Low</span><span>Suspicious</span><span>Likely scam</span></div></div></div>
 <div class="grid"><div class="box card"><h3>Why it looks this way</h3>${r.sigs.length?r.sigs.map(s=>`<div class="sig"><span class="dot ${s.w<0?"g":s.w>=24?"h":s.w<12?"l":""}"></span><div><b>${esc(s.t)}</b><span class="tag">${s.cat}</span><p>${esc(s.why)}</p>${s.ev.length?`<q>${s.ev.map(esc).join(" · ")}</q>`:""}</div></div>`).join(""):"<p>No scam patterns matched. That isn’t proof of safety, so verify anything involving money or personal data.</p>"}</div>
 <div class="box card"><h3>What to do</h3><ul class="act">${acts.map(a=>`<li>${esc(a)}</li>`).join("")}</ul></div></div>
 ${r.links.length?`<div class="box card" style="margin-top:16px"><h3>Link inspector</h3>${r.links.map(l=>`<div class="lk"><b>${esc(l.reg)}</b> <span class="tag">${l.score>=40?"dangerous":l.score>=15?"suspicious":"no issues found"}</span><br>Real destination: <code>${esc(l.host)}</code><br>Safe to share: <code>${esc(defang(l.raw))}</code></div>`).join("")}</div>`:""}
 <div class="box card" style="margin-top:16px"><h3>Flagged text</h3><div class="msg">${hl(text,r.ranges)}</div>${r.ent.phones.length||r.ent.upi.length?`<p class="meta">Contact details found: ${[...r.ent.phones,...r.ent.upi].map(x=>`<code>${esc(x)}</code>`).join(" ")}. Don’t call or pay these.</p>`:""}</div>
 <div class="row"><button class="btn g" id="cp">Copy report</button></div>`;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const m=$("#mk");if(m)m.style.left=(r.score<22?r.score/22*22:r.score<50?22+(r.score-22)/28*28:50+(r.score-50)/50*50)+"%"}));
 $("#cp").onclick=async()=>{const t=`Scam Shield report\nVerdict: ${h} (${r.score}/100, confidence ${r.conf})\n\nReasons:\n${r.sigs.map(s=>"- "+s.t).join("\n")}\n\nAdvice:\n${acts.map(a=>"- "+a).join("\n")}`;try{await navigator.clipboard.writeText(t);$("#cp").textContent="Copied"}catch{$("#cp").textContent="Copy unavailable"}};
 save(text,r);window.fx&&fx(r);
}
let HIST=[];try{HIST=JSON.parse(localStorage.getItem("ss_hist")||"[]")}catch{}
function save(text,r){HIST=HIST.filter(x=>x.t!==text);HIST.unshift({t:text,s:r.score,v:r.v,d:Date.now()});HIST=HIST.slice(0,12);try{localStorage.setItem("ss_hist",JSON.stringify(HIST))}catch{}drawHist()}
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return!t?"":m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" d ago"};
const VL={ok:"Low risk",warn:"Suspicious",bad:"Likely scam"};
function drawHist(){
 const el=$("#hist"),f=HIST.filter(x=>x.v!=="ok").length;
 el.innerHTML=`<div class="hh"><h3>Recent checks</h3><span>${HIST.length?`${HIST.length} checked, ${f} flagged`:""}</span>${HIST.length?'<button class="chip" id="hclr">Clear history</button>':""}</div>`+(HIST.length?`<div class="hl">${HIST.map((x,i)=>`<button class="hc ${x.v}" data-i="${i}"><b>${x.s}</b> <small>${VL[x.v]}, ${ago(x.d)}</small><p>${esc(x.t.replace(/\s+/g," ").slice(0,90))}</p></button>`).join("")}</div>`:'<div class="hempty">Nothing checked yet. Your last 12 checks will show here, stored only on this device.</div>');
 el.onclick=e=>{if(e.target.id==="hclr"){HIST=[];try{localStorage.removeItem("ss_hist")}catch{}drawHist();return}const b=e.target.closest(".hc");if(b){document.querySelector('nav [data-t="check"]').click();$("#in").value=HIST[b.dataset.i].t;run();scrollTo({top:0,behavior:"smooth"})}}
}
$("#go").onclick=run;$("#clr").onclick=()=>{$("#in").value="";$("#res").innerHTML=""};
$("#in").addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))run()});
drawHist();

/* ---------- Recovery playbook ---------- */
const PB=[
["I tapped a link",["Don’t enter anything more. Close the page.","Clear browser data and run a security scan on your phone.","If you typed a password, change it everywhere you reuse it and turn on two-step login.","Watch bank and email activity for the next few weeks."]],
["I shared an OTP or card details",["Call your bank now using the number on your card and block the card or UPI.","Change your net-banking password and UPI PIN.","Report at cybercrime.gov.in or call 1930 within the first hour if money moved.","Ask the bank to flag any disputed transactions in writing."]],
["I sent money",["Contact your bank immediately and ask to freeze or recall the transfer.","Call 1930 in India (or your national fraud line) and file a report with screenshots, transaction IDs and numbers.","Stop all contact with the scammer. Don’t pay “recovery” fees; those are second scams.","Tell family so they aren’t targeted next."]],
["I installed an app",["Turn on airplane mode, then uninstall the app (Settings → Apps).","Remove device-admin or accessibility permissions it asked for.","From another device, change banking and email passwords.","Consider a factory reset if the app won’t uninstall."]],
["I gave a password",["Change that password now, and any account that shares it.","Turn on two-step verification.","Review recent logins and sign out of all devices.","Check email forwarding rules and recovery details weren’t changed."]]];
function drawPB(i){
 $("#help").innerHTML=`<div class="hero"><h1>Don’t panic. Act in this order.</h1><p>Speed matters. Pick what happened.</p></div><div class="pb">${PB.map((x,j)=>`<button data-j="${j}" aria-pressed="${j===i}">${x[0]}</button>`).join("")}</div>${i>=0?`<div class="box card"><h3>${PB[i][0]}</h3><ol class="st">${PB[i][1].map(s=>`<li>${esc(s)}</li>`).join("")}</ol></div>`:""}`;
 $("#help .pb").onclick=e=>{const b=e.target.closest("button");if(b)drawPB(+b.dataset.j)}}
drawPB(-1);

/* ---------- Tabs ---------- */
document.querySelector("nav").onclick=e=>{const t=e.target.dataset.t;if(!t)return;
 document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));
 ["check","practice","help","history"].forEach(id=>$("#"+id).hidden=id!==t);if(t==="history")drawHist()};

/* ---------- Gemini chat (via local proxy: server.py) ---------- */
const CH=[];let busy=false;
const cmEl=$("#cm");
function bub(t,c){const d=document.createElement("div");d.className="b "+c;d.innerHTML=esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");cmEl.appendChild(d);cmEl.scrollTop=cmEl.scrollHeight;return d}
function chatCtx(){if(!last)return"";const r=last.r;return `Message the user checked:\n"""${last.text.slice(0,1500)}"""\nScam Shield verdict: ${r.v} (${r.score}/100, confidence ${r.conf}). Signals: ${r.sigs.slice(0,8).map(x=>x.t).join("; ")||"none"}.`}
const KB=[
[/otp|pin\b|password|cvv|passcode/i,"**Never share an OTP, PIN, CVV or password with anyone.** Banks, couriers, police and tech companies never ask for them. If someone does, it’s a scam. Hang up and call the number on your card or official app."],
[/paid|sent (the )?money|transferred|lost (money|₹)|already (paid|sent)/i,"**Act fast:** 1) Call your bank now and ask to freeze or recall the transfer. 2) Call 1930 or file at cybercrime.gov.in with screenshots and transaction IDs. 3) Stop all contact and don’t pay any “recovery fee”, which is a second scam."],
[/clicked|tapped|opened (the )?link/i,"**If you only tapped:** close the page, enter nothing, and scan your phone. **If you typed a password:** change it everywhere you reuse it and turn on two-step login. Watch your bank activity for a few weeks."],
[/digital arrest|cbi|police|customs|narcotics|court/i,"**“Digital arrest” doesn’t exist.** No agency arrests or settles cases over video call or UPI. Hang up, don’t pay, tell family, and report at 1930 or cybercrime.gov.in."],
[/job|work from home|task|telegram|earn/i,"**Fake job warning signs:** pay to join, “like and earn” tasks, Telegram-only contact, big pay for no skills. Real employers never charge you to get hired."],
[/upi|qr|collect request|refund/i,"**You never enter a PIN to receive money.** A collect request or QR scan always sends money out. Anyone asking you to “accept” a refund this way is scamming you."],
[/kyc|bank|account (blocked|suspended)/i,"Banks don’t update KYC through links or calls. Open your bank’s own app or visit a branch. Messages that threaten blocking within hours are pressure tactics."],
[/lottery|prize|won|reward|gift/i,"You can’t win a contest you didn’t enter. Real prizes never need a fee, OTP or bank details to claim."],
[/parcel|courier|delivery|fedex|dhl|india post/i,"Fake delivery notices ask for a small fee to capture your card. Check the tracking number on the courier’s official site or app instead of the link."],
[/email|sender|header|spoof|phish/i,"Check the **full sender address**, not the display name. Mismatched Reply-To, failed SPF/DKIM/DMARC, and links whose real domain differs from the brand are the strongest email red flags. Paste the email with headers into the checker."],
[/report|1930|cyber ?crime|complain/i,"In India: call **1930** or file at **cybercrime.gov.in**. Keep screenshots, numbers, UPI IDs and transaction IDs. Elsewhere, use your national fraud reporting site and your bank’s helpline."],
[/website|site|domain|url|link/i,"Look at the **end of the domain**: paypal.com.verify-now.xyz belongs to verify-now.xyz, not PayPal. Watch for look-alike spellings, odd endings (.top, .xyz, .click), shorteners and http. Paste it in the checker to inspect."]];
function localAnswer(q){
 if(/safe|legit|real|scam|check|this (message|mail|email|sms|text|link)/i.test(q)&&last){const r=last.r,t=r.sigs.slice(0,3).map(x=>x.t).join("; ");return `For the message you just checked: **${VL[r.v]}** (${r.score}/100). ${t?"Main flags: "+t+". ":""}${actions(r)[0]}`}
 for(const[re,a]of KB)if(re.test(q))return a;
 return "I can answer common scam questions right now: OTPs, links, payments, jobs, KYC, parcels, UPI and what to do if you’ve been hit. For anything specific, paste the message in the checker above and ask me again, or run the local server for Gemini answers.";
}
function setMode(l){$("#cmode").textContent=l?"Powered by Gemini":"Offline guide"}
async function ask(q){
 if(busy||!q.trim())return;busy=true;$("#cs").innerHTML="";bub(q,"u");CH.push({role:"user",text:q});
 const w=bub("Thinking…","a");let txt=null,live=false,err=false;
 try{
  const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:CH.slice(-10),context:chatCtx()})});
  const d=await res.json().catch(()=>({}));
  if(res.ok&&d.reply){txt=d.reply;live=true}else if(d.error){txt=d.error;err=true}
 }catch(e){}
 if(txt==null)txt=localAnswer(q);
 setMode(live);w.className=err?"b e":"b a";w.innerHTML=esc(txt).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
 if(err)CH.pop();else CH.push({role:"model",text:txt});
 busy=false;cmEl.scrollTop=cmEl.scrollHeight;
}
function openChat(){const o=$("#chat").hidden;$("#chat").hidden=!o;$("#fab").setAttribute("aria-expanded",o);$("#fab").textContent=o?"Close":"Ask Shield";
 if(o&&!cmEl.children.length){bub("Hi, I’m Shield. Ask me about a suspicious message, call or website, or what to do if you’ve been targeted. If you’ve just run a check, I can see the result.","a");
  $("#cs").innerHTML=["Is this safe to reply to?","Why do scammers ask for OTP?","I already paid. What now?"].map(x=>`<button class="chip">${x}</button>`).join("");
  $("#cs").onclick=e=>{if(e.target.matches(".chip"))ask(e.target.textContent)}}
 if(o)$("#ci").focus()}
$("#fab").onclick=openChat;
$("#cf").onsubmit=e=>{e.preventDefault();const v=$("#ci").value;$("#ci").value="";ask(v)};

/* ---------- Living background ---------- */
(function(){
const cv=document.getElementById("bg"),c=cv.getContext("2d"),rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const MO={n:[[60,90,220],[124,155,255]],ok:[[46,160,110],[76,195,138]],warn:[[214,150,30],[227,166,58]],bad:[[220,60,50],[242,115,106]]};
let W,H,P=[],R=[],M={x:-999,y:-999},dark=false,cur=MO.n[0].slice(),tgt=cur,sp=1,tsp=1,timer;
function lum(){const m=(getComputedStyle(document.body).backgroundColor.match(/\d+/g)||[255,255,255]).map(Number);dark=(m[0]*.3+m[1]*.6+m[2]*.1)<110;if(!timer)tgt=MO.n[dark?1:0]}
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);
 P=Array.from({length:Math.min(90,Math.round(W*H/17000))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4,r:1+Math.random()*1.6}));lum();if(rm)draw()}
const rgba=a=>`rgba(${cur[0]|0},${cur[1]|0},${cur[2]|0},${a})`;
function draw(){
 c.clearRect(0,0,W,H);
 for(let i=0;i<cur.length;i++)cur[i]+=(tgt[i]-cur[i])*.05;sp+=(tsp-sp)*.05;
 if(M.x>0){const g=c.createRadialGradient(M.x,M.y,0,M.x,M.y,190);g.addColorStop(0,rgba(dark?.16:.12));g.addColorStop(1,rgba(0));c.fillStyle=g;c.fillRect(M.x-190,M.y-190,380,380)}
 for(const p of P){
  if(!rm){p.x+=p.vx*sp;p.y+=p.vy*sp;const dx=M.x-p.x,dy=M.y-p.y,d=dx*dx+dy*dy;if(d<22500&&d>1){p.x+=dx*.004;p.y+=dy*.004}
   if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10;if(p.y<-10)p.y=H+10;if(p.y>H+10)p.y=-10}
  c.fillStyle=rgba(.55);c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill()}
 c.lineWidth=1;
 for(let i=0;i<P.length;i++){const a=P[i];
  for(let j=i+1;j<P.length;j++){const b=P[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<125){c.strokeStyle=rgba((1-d/125)*.22);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
  const dm=Math.hypot(a.x-M.x,a.y-M.y);if(dm<170){c.strokeStyle=rgba((1-dm/170)*.5);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(M.x,M.y);c.stroke()}}
 R=R.filter(r=>r.t<100);for(const r of R){r.t++;c.strokeStyle=rgba(.4*(1-r.t/100));c.lineWidth=r.big?2:1.2;c.beginPath();c.arc(r.x,r.y,r.t*(r.big?7:3.2),0,6.283);c.stroke()}
}
function loop(){draw();requestAnimationFrame(loop)}
addEventListener("pointermove",e=>{M.x=e.clientX;M.y=e.clientY},{passive:true});
addEventListener("pointerleave",()=>{M.x=-999});addEventListener("pointerup",e=>{if(e.pointerType!=="mouse")M.x=-999});
addEventListener("pointerdown",e=>{M.x=e.clientX;M.y=e.clientY;R.push({x:e.clientX,y:e.clientY,t:0,big:0})});
addEventListener("resize",size);matchMedia("(prefers-color-scheme: dark)").addEventListener("change",lum);
size();if(!rm)loop();
window.ping=()=>R.push({x:W/2,y:Math.min(260,H/3),t:0,big:1});
window.fx=r=>{
 tgt=MO[r.v][dark?1:0];tsp=r.v==="bad"?2.4:r.v==="warn"?1.6:.8;ping();clearTimeout(timer);timer=setTimeout(()=>{timer=0;tgt=MO.n[dark?1:0];tsp=1},9000);
 const els=[...document.querySelectorAll("#res > *, #res .grid > *")];els.forEach((e,i)=>{e.classList.add("rise");if(i)e.style.animationDelay=(i*.1)+"s"});
 document.querySelectorAll("#res .sig").forEach((e,i)=>{e.classList.add("rise");e.style.animationDelay=(.3+i*.07)+"s"});
 const sc=document.querySelector(".score");if(sc&&!rm){const t0=performance.now(),n=sc.firstChild;(function s(t){const k=Math.min(1,(t-t0)/800);n.nodeValue=Math.round(r.score*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(s)})(t0)}
};
})();

/* Show whether the Gemini backend is configured */
fetch("/api/status").then(r=>r.json()).then(d=>setMode(!!d.gemini)).catch(()=>{});
