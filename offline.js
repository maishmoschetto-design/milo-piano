(()=>{
 const button=document.createElement("button"),card=document.createElement("dialog");
 button.id="offlineState";card.id="installHelp";button.dataset.own="";card.dataset.own="";
 document.querySelector("header").append(button);document.body.append(card);
 const choose=(zh,en)=>document.documentElement.dataset.lang==="en"?en:zh;
 const standalone=()=>navigator.standalone||matchMedia("(display-mode: standalone)").matches;
 let state="saving",checkin=null;
 const sym={saving:"↓",ready:"✓",web:"↗"};
 function caption(){
  if(state==="ready")return choose("离线已就绪","Offline ready");
  if(state==="web")return choose("联网使用","Online only");
  return choose("正在保存","Saving…");
 }
 function paint(){
  const label=caption();button.textContent=sym[state]+' '+label;button.dataset.state=state;
  button.setAttribute("aria-label",label);
 }
 function showHelp(){
  const title=state==="ready"?choose("琴房已保存在这台设备上","Saved on this device"):state==="saving"?choose("正在保存插画、琴音和课程","Saving the lessons and piano"):choose("当前仅可联网使用","Online access only");
  const steps=standalone()?choose("保持网络连接，等右上角显示「离线已就绪」。打开飞行模式，再从主屏幕打开一次琴房，试听第一课。","Stay connected until you see Offline ready. Turn on airplane mode, reopen the app and play Lesson 1."):choose("在 iPad 的 Chrome 中点分享按钮，选择「添加到主屏幕」并确认。如果有「作为网页 App 打开」，请保持开启。","In Chrome on iPad, tap Share, then Add to Home Screen and confirm. Leave Open as Web App on if available.");
  const next=standalone()?choose("只需第一次保存时联网。清理网站数据或设备回收空间后，需要重新联网保存。","Reconnect if the device clears site data to reclaim space."):choose("首次从主屏幕打开时，保持联网，等图标里的琴房也显示「离线已就绪」。以后无需打开家里的电脑。","Open the new icon once while online. Wait for Offline ready inside the app. Your home computer can stay off.");
  card.innerHTML='<h2>'+title+'</h2><p>'+steps+'</p><p>'+next+'</p>';
  if(state==="web"){
   const reload=document.createElement("button");reload.textContent=choose("联网后重试","Try again online");reload.onclick=()=>location.reload();card.append(reload)
  }
  const ok=document.createElement("button");ok.className="primary";ok.textContent=choose("知道了","Got it");ok.onclick=()=>card.close();card.append(ok);
  if(!card.open)card.showModal()
 }
 function status(value){state=value;paint();if(card.open)showHelp()}
 button.onclick=showHelp;
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:["data-lang"]});
 paint();
 async function verify(){
  const worker=navigator.serviceWorker.controller;
  if(!worker)return;
  const ch=new MessageChannel();
  ch.port1.onmessage=e=>{clearTimeout(checkin);status(e.data===true?"ready":"web");ch.port1.close()};
  worker.postMessage("verify", [ch.port2]);
 }
 async function init(){
  if(!window.isSecureContext||!("serviceWorker" in navigator)){status("web");return}
  checkin=setTimeout(()=>status("web"),120000);
  try{
   navigator.serviceWorker.addEventListener("controllerchange",verify);
   const reg=await navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"});
   if(reg.installing)reg.installing.addEventListener("statechange",e=>{
    if(e.target.state==="redundant"&&!navigator.serviceWorker.controller)status("web")
   });
   await navigator.serviceWorker.ready;verify()
  }catch{status("web")}
 }
 init()
})();
