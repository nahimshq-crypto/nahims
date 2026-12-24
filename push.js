const webpush=require("web-push");
const U="https://emqaheyrvfcmjenzhcyk.supabase.co",KEY="sb_publishable_EMD4UMaN2Nbx_-ZSh_x0ag_WU86yqq9",PUB="BBR7Inc-Xrp0Yeo8-pnHS_636UbLjsnEKXNAa5Ljf-Qfhl62Hrjkd935eTsxmbKh-lqY_qmHxTZWN7ecFgzqIf8";
module.exports=async(req,res)=>{res.setHeader("Content-Type","application/json");
try{if(req.method!=="POST"){res.statusCode=405;return res.end('{"error":"POST only"}')}
const priv=process.env.VAPID_PRIVATE_KEY;if(!priv){res.statusCode=500;return res.end('{"error":"The VAPID_PRIVATE_KEY is not set in Vercel yet"}')}
const tok=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");if(!tok){res.statusCode=401;return res.end('{"error":"Log in first"}')}
const body=typeof req.body==="string"?JSON.parse(req.body||"{}"):(req.body||{});const title=String(body.title||"NAHIMS").slice(0,80),text=String(body.body||"").slice(0,160),url=String(body.url||"/").slice(0,200);
const r=await fetch(U+"/rest/v1/rpc/push_targets",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+tok,"Content-Type":"application/json"},body:"{}"});
if(!r.ok){res.statusCode=403;return res.end('{"error":"Not allowed"}')}
const subs=(await r.json()).map(x=>x.sub);webpush.setVapidDetails("mailto:admin@nahims.ng",PUB,priv);
const dead=[];let sent=0;await Promise.all(subs.map(s=>webpush.sendNotification(s,JSON.stringify({title,body:text,url})).then(()=>sent++).catch(e=>{if([404,410,401,403].includes(e.statusCode))dead.push(s.endpoint)})));
if(dead.length)await fetch(U+"/rest/v1/rpc/prune_push",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+tok,"Content-Type":"application/json"},body:JSON.stringify({p_endpoints:dead})});
res.end(JSON.stringify({sent,total:subs.length}))}catch(e){res.statusCode=500;res.end(JSON.stringify({error:String(e.message||e)}))}};
