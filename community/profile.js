(()=>{"use strict";
const c=window.WORLDSERVA_PROFILE_CONTEXT,root=document.getElementById("profileScreen");if(!root)return;if(!c){const nav=document.getElementById("profileNav");if(nav){nav.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();document.body.classList.add("worldserva-profile-page");root.classList.add("open");root.innerHTML='<div style="padding:1cm .5cm;font:16px Times New Roman,serif;color:#000;background:#fff;min-height:100%"><button type="button" id="profileUnavailableClose" style="border:0;background:transparent;font:24px Times New Roman,serif">×</button><p>Profile services are temporarily unavailable. Please refresh and try again.</p></div>';root.querySelector("#profileUnavailableClose")?.addEventListener("click",()=>{root.classList.remove("open");document.body.classList.remove("worldserva-profile-page");});},true);nav.setAttribute("aria-disabled","false");nav.removeAttribute("tabindex");}return;}
const $=id=>root.querySelector("#"+id),esc=c.esc;let target=null,activeUser=null,profile={},posts=[],tab="grid",drafts=[];
root.innerHTML='<header class="p-head"><div class="p-head-left"></div><div class="p-head-center"><button id="pHistory" aria-label="Profile view history">◷</button></div><div class="p-head-right"><button id="pFollowers" aria-label="Add friend / followers">♙+</button><button id="pBack" aria-label="Close profile">×</button></div></header><main class="p-main"><div class="p-brandbar"><div class="p-brand-globe" aria-hidden="true">🌐</div><strong>WORLDSERVA</strong><button id="pMoreMenu" class="p-more-menu" type="button" aria-label="More profile options" title="More options">⋮</button><div id="pMorePanel" class="p-more-panel" hidden><button type="button" data-profile-menu="history">Profile view history</button><button type="button" data-profile-menu="share">Share profile</button><button type="button" data-profile-menu="qr">QR code</button></div></div><div class="p-identity"><div class="p-avatar-wrap"><div class="p-avatar" id="pAvatar"></div></div><div class="p-identity-info"><h2 id="pName"></h2><p id="pHandle"></p><div class="p-stats"><button id="pFollowersCount"><b id="pFollowersN">0</b><span>Followers</span></button><button id="pFollowing"><b id="pFollowingN">0</b><span>Following</span></button><button id="pPostsStat"><b id="pPostsStatValue">0</b><span>Posts</span></button></div></div></div><p id="pBio" class="p-bio"></p><div id="pSocials"></div><div class="p-actions"><button id="pShare">Share profile</button><button id="pQr">QR code</button></div><div class="p-tabs"><button data-tab="grid" aria-label="Posts">▥</button><button data-tab="private" aria-label="Private">♙</button><button data-tab="reposts" aria-label="Reposts">⇄</button><button data-tab="drafts" aria-label="Saved">♧</button><button data-tab="liked" aria-label="Liked">♡</button></div><div class="p-grid" id="pGrid"></div><p id="pStatus"></p></main><section class="p-sub" id="pListPage" hidden><header><button data-back>← Back</button><b id="pListTitle">Members</b></header><div id="pList"></div></section><section class="p-sub" id="pHistoryPage" hidden><header><button data-back>← Back</button><b>Profile view history</b></header><div id="pHistoryList"></div></section><section class="p-sub" id="pQrPage" hidden><header><button data-back>← Back</button><b>Profile QR code</b></header><img id="pQrImage" alt="Profile QR code"><p>Scan to open this profile.</p></section>';
const st=document.createElement("style");
st.textContent=`html,body{min-height:100%!important;height:auto!important;overflow-x:hidden!important;overflow-y:auto!important}
body.worldserva-profile-page{background:#fff!important;color:#000!important;overflow-x:hidden!important;overflow-y:auto!important}
body.worldserva-profile-page .feed,body.worldserva-profile-page .header-main,body.worldserva-profile-page .top,body.worldserva-profile-page .category-title{display:none!important}
#profileScreen{display:none;position:relative!important;inset:auto!important;z-index:auto!important;width:100%!important;min-height:100vh!important;height:auto!important;max-height:none!important;margin:0!important;padding:0!important;overflow:visible!important;transform:none!important;border:0!important;border-radius:0!important;background:#fff!important;color:#000!important;font-family:"Times New Roman",Times,serif!important;box-sizing:border-box!important}
#profileScreen.open{display:block!important}#profileScreen,#profileScreen *{box-sizing:border-box!important;font-family:"Times New Roman",Times,serif!important}
#profileScreen>.p-head{display:none!important}
#profileScreen>.p-main{position:relative!important;width:100%!important;max-width:760px!important;min-height:100vh!important;margin:0 auto!important;padding:1cm .5cm calc(5cm + env(safe-area-inset-bottom))!important;overflow:visible!important;background:#fff!important;color:#000!important}
#profileScreen .p-identity{position:relative!important;display:block!important;min-height:120px!important;margin:0!important;padding:0!important}
#profileScreen .p-identity-info{position:relative!important;display:block!important;width:calc(100% - 150px)!important;max-width:calc(100% - 150px)!important;min-width:0!important;margin:0!important;padding:0!important;text-align:left!important}
#profileScreen .p-avatar-wrap{position:absolute!important;display:block!important;top:0!important;right:1.5cm!important;left:auto!important;bottom:auto!important;transform:none!important;width:112px!important;height:112px!important;margin:0!important;z-index:1!important}
#profileScreen .p-avatar{position:absolute!important;inset:0!important;width:112px!important;height:112px!important;border-radius:50%!important;overflow:hidden!important;background:#f2f2f2!important}
#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{display:block!important;width:112px!important;height:112px!important;border-radius:50%!important;object-fit:cover!important;object-position:center!important}
#profileScreen .p-avatar span{display:grid!important;place-items:center!important;background:#f2f2f2!important;color:#000!important;font-size:36px!important}
#profileScreen .p-more-menu{position:absolute!important;top:0!important;right:0!important;left:auto!important;bottom:auto!important;display:grid!important;place-items:center!important;width:34px!important;height:38px!important;margin:0!important;padding:0!important;transform:none!important;border:0!important;background:transparent!important;color:#000!important;font:28px/1 "Times New Roman",Times,serif!important;z-index:5!important}
#profileScreen .p-more-panel{position:absolute!important;top:42px!important;right:0!important;z-index:20!important;min-width:190px!important;padding:6px 0!important;background:#fff!important;color:#000!important;border:1px solid #e5e1d9!important;box-shadow:0 4px 18px #00000018!important}
#profileScreen .p-more-panel[hidden]{display:none!important}
#profileScreen .p-more-panel button{display:block!important;width:100%!important;padding:11px 14px!important;text-align:left!important;border:0!important;background:#fff!important;color:#000!important;font:15px "Times New Roman",Times,serif!important}
#profileScreen .p-identity h2{margin:0!important;color:#000!important;font:700 22px/1.25 "Times New Roman",Times,serif!important;overflow-wrap:anywhere!important}
#profileScreen .p-identity-info>p,#profileScreen .p-bio{color:#000!important}
#profileScreen .p-stats{display:flex!important;justify-content:flex-start!important;flex-wrap:wrap!important;gap:16px!important;margin:12px 0 0!important}
#profileScreen .p-stats button,#profileScreen .p-stats b,#profileScreen .p-stats span{border:0!important;background:transparent!important;color:#000!important;font-family:"Times New Roman",Times,serif!important}
#profileScreen .p-stats b{font-size:20px!important}#profileScreen .p-stats span{font-size:14px!important}
#profileScreen .p-bio{margin:14px 0 6px!important;font-size:15px!important;line-height:1.45!important;white-space:pre-line!important}
#profileScreen #pSocials{display:flex!important;gap:12px!important;flex-wrap:wrap!important;margin:8px 0!important}#profileScreen #pSocials a{color:#087b38!important}
#profileScreen .p-actions{display:flex!important;gap:10px!important;margin:10px 0!important}
#profileScreen .p-actions button{flex:1!important;min-width:0!important;border:0!important;border-bottom:1px solid #ddd!important;border-radius:0!important;background:transparent!important;color:#000!important;padding:9px 4px!important;font:16px "Times New Roman",Times,serif!important}
#profileScreen .p-tabs{display:flex!important;justify-content:space-around!important;margin:12px 0 0!important;padding:0!important;border-bottom:1px solid #ddd!important}
#profileScreen .p-tabs button{position:relative!important;flex:1 1 0!important;border:0!important;background:transparent!important;color:#555!important;padding:10px 4px!important;font:24px "Times New Roman",Times,serif!important}
#profileScreen .p-tabs button.active{color:#000!important}#profileScreen .p-tabs button.active:after{content:""!important;position:absolute!important;left:12%!important;right:12%!important;bottom:-1px!important;height:2px!important;background:#c62828!important}
#profileScreen .p-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:2px!important;width:100%!important;margin:0!important;padding:0!important;background:transparent!important}
#profileScreen .p-tile{position:relative!important;display:block!important;min-width:0!important;width:100%!important;aspect-ratio:1/1!important;overflow:hidden!important;border:0!important;border-radius:0!important;background:#f4f4f4!important;box-shadow:none!important}
#profileScreen .p-tile img,#profileScreen .p-tile video{display:block!important;width:100%!important;height:100%!important;object-fit:cover!important}
#profileScreen .p-tile>span:not(.view-count){display:-webkit-box!important;width:100%!important;height:100%!important;padding:9px!important;overflow:hidden!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:4!important;background:#f5f5f5!important;color:#000!important;font:14px/1.35 "Times New Roman",Times,serif!important}
#profileScreen .p-empty{grid-column:1/-1!important;padding:30px 10px!important;text-align:center!important;color:#333!important}
#profileScreen .p-sub{position:relative!important;inset:auto!important;z-index:auto!important;width:100%!important;min-height:100vh!important;height:auto!important;overflow:visible!important;padding:0 .5cm calc(5cm + env(safe-area-inset-bottom))!important;background:#fff!important;color:#000!important;font-family:"Times New Roman",Times,serif!important}
#profileScreen .p-sub[hidden]{display:none!important}#profileScreen .p-sub header{position:relative!important;top:auto!important;box-shadow:none!important;background:#fff!important;color:#000!important}
#profileScreen .p-sub button{color:#087b38!important;background:transparent!important;border:0!important}
#profileScreen .p-sub input:not([type=checkbox]),#profileScreen .p-sub textarea{font:16px "Times New Roman",Times,serif!important;background:#fff!important;color:#000!important;border:1px solid #ddd!important}
#profileScreen #pQrImage{display:block!important;width:230px!important;height:230px!important;margin:40px auto!important}
#profileScreen .p-member{display:flex!important;align-items:center!important;gap:12px!important;padding:12px 0!important;border-bottom:1px solid #ddd!important}
#profileScreen .p-member img{width:40px!important;height:40px!important;border-radius:50%!important;object-fit:cover!important}
#profileScreen .p-member button{margin-left:auto!important;color:#087b38!important}
#profileScreen #pAvatarChange,#profileScreen #pStoryAdd{display:none!important;visibility:hidden!important;pointer-events:none!important}
.bottom{z-index:1005!important}
@media(max-width:380px){#profileScreen>.p-main{padding-left:14px!important;padding-right:14px!important}#profileScreen .p-identity-info{width:calc(100% - 135px)!important;max-width:calc(100% - 135px)!important}#profileScreen .p-avatar-wrap{width:100px!important;height:100px!important;right:1.5cm!important}#profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:100px!important;height:100px!important}}`;
document.head.appendChild(st);

const polish=document.createElement("style");
polish.textContent=`
/* Profile layout: centered slightly-left avatar, page-flow scrolling, independent top-right menu. */
#profileScreen{background:#fff!important;color:#000!important;font-family:"Times New Roman",Times,serif!important}
#profileScreen>.p-main{padding-top:1cm!important;overflow:visible!important;background:#fff!important;color:#000!important}
#profileScreen .p-identity{position:relative!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;min-height:0!important}
#profileScreen .p-avatar-wrap{position:relative!important;display:block!important;order:0!important;top:auto!important;right:auto!important;bottom:auto!important;left:calc(50% - .35cm)!important;transform:translateX(-50%)!important;width:132px!important;height:132px!important;margin:0!important;z-index:1!important}
#profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:132px!important;height:132px!important}
#profileScreen .p-identity-info{position:relative!important;order:1!important;display:block!important;width:100%!important;max-width:100%!important;margin:1cm 0 0!important;padding:0!important;text-align:left!important}
#profileScreen .p-identity h2{color:#000!important;font:700 23px/1.25 "Times New Roman",Times,serif!important}
#profileScreen .p-identity-info>p,#profileScreen .p-bio,#profileScreen .p-stats button,#profileScreen .p-stats b,#profileScreen .p-stats span{color:#000!important}
#profileScreen .p-more-menu{position:absolute!important;top:0!important;right:0!important;left:auto!important;bottom:auto!important;transform:none!important;color:#000!important;z-index:5!important}
#profileScreen .p-more-panel{top:42px!important;right:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important}
#profileScreen .p-more-panel button{background:#fff!important;color:#000!important}
#profileScreen #pSocials a,#profileScreen .p-sub button{color:#087b38!important}
#profileScreen .p-actions button{border:0!important}
#profileScreen .p-tabs{border-bottom:1px solid #e8e4dc!important}
#profileScreen #pAvatarChange,#profileScreen #pStoryAdd{display:none!important;visibility:hidden!important;pointer-events:none!important}

/* Strict monochrome profile palette: black surfaces and white text only. */
#profileScreen,#profileScreen .p-main,#profileScreen .p-sub,#profileScreen .p-sub header,
#profileScreen .p-more-panel,#profileScreen .p-more-panel button,
#profileScreen .p-tile,#profileScreen .p-tile>span:not(.view-count),
#profileScreen .p-avatar,#profileScreen .p-avatar span{background:#000!important;color:#fff!important}
#profileScreen,#profileScreen *{color:#fff!important}
#profileScreen .p-tabs{border-bottom:1px solid #fff!important}
#profileScreen .p-tabs button{color:#fff!important}
#profileScreen .p-tabs button.active:after{background:#fff!important}
#profileScreen .p-actions button,#profileScreen .p-sub button,
#profileScreen #pSocials a,#profileScreen .p-member button{color:#fff!important}
#profileScreen .p-actions button{border-bottom:1px solid #fff!important}
#profileScreen .p-more-panel{border:1px solid #fff!important;box-shadow:none!important}
#profileScreen .p-more-panel button{background:#000!important;color:#fff!important}
#profileScreen .p-empty,#profileScreen #pStatus{color:#fff!important}
#profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,
#profileScreen .p-avatar span{background:#000!important}
#profileScreen .p-tile{background:#000!important}
`;
document.head.appendChild(polish);

function page(id){root.querySelectorAll(".p-sub").forEach(x=>x.hidden=x.id!==id);root.querySelector(".p-main").hidden=!!id;}
function status(t){$("pStatus").textContent=t||"";}
function avatar(p){return p?.avatar_type==="video"&&p.avatar_url?'<video src="'+esc(p.avatar_url)+'" autoplay muted loop playsinline></video>':p?.avatar_url?'<img src="'+esc(p.avatar_url)+'">':'<span>◉</span>';}
async function loadTab(which){
 tab=which;root.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===which));let list=[];
 if(which==="grid")list=posts;
 if(which==="private")list=posts.filter(x=>x.visibility==="private");
 if(which==="drafts"){drafts=JSON.parse(localStorage.getItem("worldserva-drafts-"+target)||"[]");$("pGrid").innerHTML=drafts.map((x,i)=>'<button class="p-tile" data-draft="'+i+'"><span>'+esc(x.body||"Draft")+'</span></button>').join("")||'<div class="p-empty">No drafts saved on this device.</div>';return;}
 if(which==="liked"){const {data}=await c.db.from("community_likes").select("post_id").eq("user_id",target);const ids=(data||[]).map(x=>x.post_id);if(ids.length){const r=await c.db.from("community_posts").select("*").in("id",ids).eq("visibility","public");list=r.data||[];}}
 if(which==="reposts"){const {data}=await c.db.from("community_reposts").select("post_id").eq("user_id",activeUser?.id);const ids=(data||[]).map(x=>x.post_id);if(ids.length){const r=await c.db.from("community_posts").select("*").in("id",ids).eq("visibility","public");list=r.data||[];}}
 $("pGrid").innerHTML=list.map(p=>'<div class="p-tile">'+(p.media_url?(p.media_type==="video"?'<video src="'+esc(p.media_url)+'" muted playsinline></video>':'<img src="'+esc(p.media_url)+'" loading="lazy">'):'<span>'+esc((p.body||"").slice(0,100))+'</span>')+(p.media_url?'<span class="view-count">▶ '+esc(String(p.view_count??p.views??0))+'</span>':'')+'<button data-open-post="'+esc(p.id)+'" style="left:4px">Open</button>'+(target===activeUser?.id?'<button data-pin-post="'+esc(p.id)+'" style="right:4px">'+((profile.pinned_post_ids||[]).includes(p.id)?"Unpin":"Pin")+'</button>':'')+'</div>').join("")||'<div class="p-empty">Nothing to show here yet.</div>';
}
async function openProfile(id){
 activeUser=c.getUser();if(!activeUser){const auth=await c.db.auth.getUser();activeUser=auth.data?.user||null;}target=id||activeUser?.id;if(!target){location.href="../auth/";return;}document.body.classList.add("worldserva-profile-page");root.classList.add("open");page("");status("");
 const own=target===activeUser?.id;const title=root.querySelector(".p-head-center");if(title)title.setAttribute("aria-label",own?"Your profile":"Member profile");$("pQr").hidden=!own;root.querySelector(".p-tabs").hidden=!own;
 const {data,error}=await c.db.from("profiles").select("*").eq("id",target).maybeSingle();if(error){status(error.message);return;}profile=data||{};if(!profile.avatar_url){const cachedProfile=c.getProfiles?.()?.[target];profile.avatar_url=cachedProfile?.avatar_url||(target===activeUser?.id?(c.getAvatar?.()||activeUser.user_metadata?.avatar_url||activeUser.user_metadata?.picture):null)||null;}$("pAvatar").innerHTML=avatar(profile);$("pName").textContent=profile.display_name||"WORLDSERVA member";$("pHandle").textContent=profile.username?"@"+profile.username:"";$("pBio").textContent=profile.bio||"";$("pSocials").innerHTML=[["Instagram",profile.instagram_url],["YouTube",profile.youtube_url],["TikTok",profile.tiktok_url]].filter(x=>x[1]).map(x=>'<a href="'+esc(x[1])+'" target="_blank" rel="noopener noreferrer">'+x[0]+'</a>').join("");
 const [pr,fr,fg]=await Promise.all([c.db.from("community_posts").select("*").eq("author_id",target).order("created_at",{ascending:false}).limit(100),c.db.from("community_follows").select("follower_id",{count:"exact",head:true}).eq("followed_id",target),c.db.from("community_follows").select("followed_id",{count:"exact",head:true}).eq("follower_id",target)]);
 posts=pr.data||[];$("pPostsStatValue").textContent=posts.length;$("pFollowersN").textContent=fr.count||0;$("pFollowingN").textContent=fg.count||0;
 $("pShare").hidden=false;
 if(own){await loadTab("grid");}
 else {if(activeUser&&profile.profile_views_enabled!==false)await c.db.from("community_profile_views").insert({profile_id:target,viewer_id:activeUser?.id});$("pGrid").innerHTML=posts.filter(x=>x.visibility==="public"||!x.visibility).map(p=>'<div class="p-tile">'+(p.media_url?(p.media_type==="video"?'<video src="'+esc(p.media_url)+'" muted playsinline></video>':'<img src="'+esc(p.media_url)+'" loading="lazy">'):'<span>'+esc((p.body||"").slice(0,100))+'</span>')+(p.media_url?'<span class="view-count">▶ '+esc(String(p.view_count??p.views??0))+'</span>':'')+'</div>').join("")||'<div class="p-empty">No public posts yet.</div>';}
}
async function memberList(kind){const col=kind==="followers"?"follower_id":"followed_id",where=kind==="followers"?"followed_id":"follower_id";const {data}=await c.db.from("community_follows").select(col).eq(where,target);const ids=(data||[]).map(x=>x[col]);const {data:ps}=ids.length?await c.db.from("profiles").select("id,display_name,username,avatar_url").in("id",ids):{data:[]};$("pList").innerHTML=(ps||[]).map(p=>'<div class="p-member">'+(p.avatar_url?'<img src="'+esc(p.avatar_url)+'">':'◉')+'<span>'+esc(p.display_name||p.username||"Member")+'</span><button data-member="'+esc(p.id)+'">View</button></div>').join("")||"<p>No members yet.</p>";$("pListTitle").textContent=kind==="followers"?"Followers":"Following";page("pListPage");}
root.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="pMoreMenu"){const panel=$("pMorePanel");if(panel)panel.hidden=!panel.hidden;return;}if(b.dataset.profileMenu){$("pMorePanel").hidden=true;if(b.dataset.profileMenu==="history"){$("pHistory").click();return;}if(b.dataset.profileMenu==="share"){$("pShare").click();return;}if(b.dataset.profileMenu==="qr"){$("pQr").click();return;}}if(b.id==="pAvatarChange"){const input=document.createElement("input");input.type="file";input.accept="image/jpeg,image/png,image/webp";input.onchange=async()=>{const f=input.files?.[0];if(!f)return;try{status("Uploading profile picture…");const url=await c.upload(f,"avatars");const result=await c.db.from("profiles").upsert({id:activeUser.id,avatar_url:url,avatar_type:"image"},{onConflict:"id"});if(result.error)throw result.error;profile.avatar_url=url;profile.avatar_type="image";c.setAvatar?.(url);$("pAvatar").innerHTML=avatar(profile);status("Profile picture updated.");}catch(x){status("Profile picture upload failed: "+x.message);}};input.click();return;}if(b.id==="pStoryAdd"){const input=document.createElement("input");input.type="file";input.accept="image/*,video/*";input.onchange=async()=>{const f=input.files?.[0];if(!f)return;try{const url=await c.upload(f,"posts");const {error}=await c.db.from("community_posts").insert({author_id:activeUser?.id,body:"\u200B",visibility:"public",media_url:url,media_type:f.type.startsWith("video/")?"video":"image",post_kind:"story",category_slug:"tech",category_tags:["story"]});if(error)throw error;status("Story published.");await openProfile(activeUser?.id);}catch(x){status("Story upload failed: "+x.message);}};input.click();return;}if(b.id==="pBack"){if(root.querySelector(".p-sub:not([hidden])"))page("");else{root.classList.remove("open");document.body.classList.remove("worldserva-profile-page");}return;}if(b.hasAttribute("data-back")){page("");return;}if(b.id==="pShare"){const url=location.origin+"/community/#profile-"+target;if(navigator.share)navigator.share({title:"WORLDSERVA profile",url}).catch(()=>{});else navigator.clipboard?.writeText(url).then(()=>status("Profile link copied."));return;}if(b.id==="pQr"){const url=location.origin+"/community/#profile-"+target;$("pQrImage").src="https://api.qrserver.com/v1/create-qr-code/?size=260x260&data="+encodeURIComponent(url);page("pQrPage");return;}if(b.id==="pFollowers"||b.id==="pFollowersCount"){await memberList("followers");return;}if(b.id==="pFollowing"){await memberList("following");return;}if(b.id==="pHistory"||b.id==="pHistoryInline"){const {data}=await c.db.from("community_profile_views").select("viewer_id,viewed_at").eq("profile_id",activeUser?.id).order("viewed_at",{ascending:false}).limit(100);const ids=[...new Set((data||[]).map(x=>x.viewer_id))];const {data:ps}=ids.length?await c.db.from("profiles").select("id,display_name,username").in("id",ids):{data:[]};const map=Object.fromEntries((ps||[]).map(x=>[x.id,x]));$("pHistoryList").innerHTML=(data||[]).map(x=>'<p>'+esc(map[x.viewer_id]?.display_name||"WORLDSERVA member")+' · '+esc(new Date(x.viewed_at).toLocaleString())+'</p>').join("")||"No profile visits yet.";page("pHistoryPage");return;}if(b.dataset.tab){await loadTab(b.dataset.tab);return;}if(b.dataset.draft!==undefined){const d=drafts[Number(b.dataset.draft)];if(d){document.getElementById("postBody").value=d.body||"";document.getElementById("composer").classList.add("open");root.classList.remove("open");}return;}if(b.dataset.member){await openProfile(b.dataset.member);return;}if(b.dataset.pinPost){const ids=profile.pinned_post_ids||[];const next=ids.includes(b.dataset.pinPost)?ids.filter(x=>x!==b.dataset.pinPost):[b.dataset.pinPost,...ids].slice(0,3);const {error}=await c.db.from("profiles").update({pinned_post_ids:next}).eq("id",target);if(error)status(error.message);else{profile.pinned_post_ids=next;await loadTab(tab);}return;}if(b.dataset.openPost){location.hash=b.dataset.openPost;root.classList.remove("open");return;}});

window.WORLDSERVA_OPEN_PROFILE=openProfile;
document.addEventListener("click",e=>{const nav=e.target.closest?.("#profileNav");if(!nav)return;e.preventDefault();e.stopImmediatePropagation();const current=c.getUser?.();openProfile(current?.id).catch(err=>{root.classList.add("open");page("");status("Profile could not open: "+(err?.message||"Please try again."));});},true);const profileNav=document.getElementById("profileNav");if(profileNav){profileNav.removeAttribute("aria-disabled");profileNav.removeAttribute("tabindex");profileNav.style.pointerEvents="auto";profileNav.style.touchAction="manipulation";}
const route=location.hash.match(/^#profile-([0-9a-f-]{36})$/i);if(route)setTimeout(()=>openProfile(route[1]),300);
})();


/* WORLDSERVA: retire the legacy Account page from the community experience. The social Profile remains the sole member profile destination. */
(()=>{
 const legacySelectors=['#accountScreen','#accountPage','#account-settings','.account-screen','.account-page','[data-page="account"]','[data-route="account"]'];
 const removeLegacy=()=>{document.querySelectorAll(legacySelectors.join(',')).forEach(node=>node.remove());document.querySelectorAll('a[href]').forEach(a=>{const href=(a.getAttribute('href')||'').toLowerCase();if(/^\/?(account|account\/|settings\/account|profile\/settings)([?#].*)?$/.test(href.replace(/^\.\.\//,''))){a.remove();}});};
 const openSocialProfile=()=>{removeLegacy();const current=window.WORLDSERVA_PROFILE_CONTEXT?.getUser?.();if(window.WORLDSERVA_OPEN_PROFILE&&current?.id)window.WORLDSERVA_OPEN_PROFILE(current.id);};
 removeLegacy();
 document.addEventListener('click',event=>{const link=event.target.closest?.('a[href]');if(!link)return;const href=(link.getAttribute('href')||'').toLowerCase();if(/^\/?(account|account\/|settings\/account|profile\/settings)([?#].*)?$/.test(href.replace(/^\.\.\//,''))){event.preventDefault();event.stopImmediatePropagation();openSocialProfile();}},true);
 const retireAccountHash=()=>{if(/^#(account|account-settings|settings-account)$/i.test(location.hash)){history.replaceState(null,'',location.pathname+location.search+'#my-profile');openSocialProfile();}};
 window.addEventListener('hashchange',retireAccountHash);retireAccountHash();
})();


/* Final corrective pass: make the social profile a normal scrolling page with a stable, uncluttered hierarchy. */
(()=>{
 const style=document.createElement("style");
 style.id="worldserva-profile-final-correction";
 style.textContent=`
 html:has(body.worldserva-profile-page){height:auto!important;min-height:100%!important;overflow-x:hidden!important;overflow-y:auto!important}
 html:has(body.worldserva-profile-page) body{position:static!important;height:auto!important;min-height:100vh!important;max-height:none!important;overflow-x:hidden!important;overflow-y:visible!important;overscroll-behavior-y:auto!important}
 body.worldserva-profile-page{position:static!important;height:auto!important;min-height:100vh!important;overflow-x:hidden!important;overflow-y:visible!important;background:#fff!important;color:#000!important}
 body.worldserva-profile-page .feed,
 body.worldserva-profile-page .top,
 body.worldserva-profile-page .header-main,
 body.worldserva-profile-page .category-title{display:none!important}
 #profileScreen.open{display:block!important;position:static!important;inset:auto!important;top:auto!important;right:auto!important;bottom:auto!important;left:auto!important;width:100%!important;height:auto!important;min-height:100vh!important;max-height:none!important;margin:0!important;padding:0!important;overflow:visible!important;transform:none!important;background:#fff!important;color:#000!important;font-family:"Times New Roman",Times,serif!important}
 #profileScreen.open>.p-main{position:relative!important;display:block!important;width:100%!important;max-width:680px!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0 auto!important;padding:1cm 18px calc(110px + env(safe-area-inset-bottom))!important;overflow:visible!important;background:#fff!important;color:#000!important}
 #profileScreen .p-identity{position:relative!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;width:100%!important;min-height:0!important;margin:0!important;padding:0!important;overflow:visible!important}
 #profileScreen .p-avatar-wrap{position:relative!important;display:block!important;order:0!important;top:auto!important;right:auto!important;bottom:auto!important;left:calc(50% - .5cm)!important;transform:translateX(-50%)!important;width:150px!important;height:150px!important;margin:0!important;padding:0!important;z-index:1!important}
 #profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{display:block!important;width:150px!important;height:150px!important;border-radius:50%!important;object-fit:cover!important;object-position:center!important;overflow:hidden!important}
 #profileScreen .p-avatar{position:absolute!important;inset:0!important;background:#f1eee7!important}
 #profileScreen .p-avatar span{display:grid!important;place-items:center!important;color:#000!important;background:#f1eee7!important;font-size:42px!important}
 #profileScreen .p-identity-info{position:relative!important;order:1!important;display:block!important;width:100%!important;max-width:none!important;min-width:0!important;margin:1cm 0 0!important;padding:0!important;text-align:left!important}
 #profileScreen .p-identity h2{margin:0!important;padding:0!important;color:#000!important;font:700 25px/1.2 "Times New Roman",Times,serif!important;letter-spacing:0!important;overflow-wrap:anywhere!important}
 #profileScreen .p-identity-info>p{margin:5px 0 0!important;color:#222!important;font:16px/1.3 "Times New Roman",Times,serif!important}
 #profileScreen .p-stats{display:flex!important;justify-content:flex-start!important;align-items:flex-start!important;flex-wrap:wrap!important;gap:28px!important;margin:18px 0 0!important;padding:0!important}
 #profileScreen .p-stats button{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:4px!important;min-width:58px!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;color:#000!important;text-align:left!important}
 #profileScreen .p-stats b{color:#000!important;font:700 20px/1.1 "Times New Roman",Times,serif!important}
 #profileScreen .p-stats span{color:#333!important;font:14px/1.2 "Times New Roman",Times,serif!important}
 #profileScreen .p-more-menu{position:absolute!important;top:0!important;right:.5cm!important;bottom:auto!important;left:auto!important;display:grid!important;place-items:center!important;width:38px!important;height:38px!important;margin:0!important;padding:0!important;transform:none!important;border:0!important;border-radius:0!important;background:transparent!important;color:#000!important;font:28px/1 "Times New Roman",Times,serif!important;z-index:10!important;cursor:pointer!important}
 #profileScreen .p-more-panel{position:absolute!important;top:42px!important;right:.5cm!important;left:auto!important;z-index:20!important;min-width:190px!important;padding:4px 0!important;border:0!important;border-radius:0!important;box-shadow:0 3px 14px #00000018!important;background:#fff!important;color:#000!important}
 #profileScreen .p-more-panel[hidden]{display:none!important}
 #profileScreen .p-more-panel button{display:block!important;width:100%!important;margin:0!important;padding:12px 14px!important;border:0!important;border-bottom:1px solid #eee!important;background:#fff!important;color:#000!important;text-align:left!important;font:15px "Times New Roman",Times,serif!important}
 #profileScreen .p-bio{margin:20px 0 8px!important;padding:0!important;color:#000!important;font:16px/1.5 "Times New Roman",Times,serif!important;white-space:pre-line!important}
 #profileScreen #pSocials{display:flex!important;gap:16px!important;flex-wrap:wrap!important;margin:8px 0 14px!important}
 #profileScreen #pSocials a{color:#087b38!important;font:15px/1.3 "Times New Roman",Times,serif!important;text-decoration:underline!important;text-underline-offset:3px!important}
 #profileScreen .p-actions{display:flex!important;justify-content:flex-start!important;gap:24px!important;margin:12px 0 16px!important;padding:0!important}
 #profileScreen .p-actions button{flex:0 0 auto!important;min-width:0!important;margin:0!important;padding:8px 0!important;border:0!important;border-bottom:1px solid #888!important;border-radius:0!important;background:transparent!important;color:#000!important;font:16px "Times New Roman",Times,serif!important}
 #profileScreen .p-tabs{display:flex!important;justify-content:space-between!important;gap:8px!important;margin:14px 0 0!important;padding:0!important;border-bottom:1px solid #ddd!important}
 #profileScreen .p-tabs button{position:relative!important;flex:1 1 0!important;min-height:46px!important;margin:0!important;padding:10px 4px!important;border:0!important;background:transparent!important;color:#333!important;font:23px/1 "Times New Roman",Times,serif!important}
 #profileScreen .p-tabs button.active{color:#000!important}
 #profileScreen .p-tabs button.active:after{content:""!important;position:absolute!important;left:18%!important;right:18%!important;bottom:-1px!important;height:2px!important;background:#c62828!important}
 #profileScreen .p-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:2px!important;width:100%!important;margin:2px 0 0!important;padding:0!important}
 #profileScreen .p-tile{position:relative!important;display:block!important;min-width:0!important;width:100%!important;aspect-ratio:1/1!important;overflow:hidden!important;border:0!important;border-radius:0!important;background:#f3f0e9!important;box-shadow:none!important}
 #profileScreen .p-tile img,#profileScreen .p-tile video{display:block!important;width:100%!important;height:100%!important;object-fit:cover!important}
 #profileScreen .p-tile>span:not(.view-count){display:-webkit-box!important;width:100%!important;height:100%!important;padding:9px!important;overflow:hidden!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:4!important;background:#f3f0e9!important;color:#000!important;font:14px/1.35 "Times New Roman",Times,serif!important}
 #profileScreen .p-empty{grid-column:1/-1!important;padding:34px 12px!important;color:#222!important;font:16px/1.4 "Times New Roman",Times,serif!important;text-align:center!important}
 #profileScreen .p-sub{position:relative!important;inset:auto!important;width:100%!important;height:auto!important;min-height:100vh!important;max-height:none!important;overflow:visible!important;padding:0 18px calc(110px + env(safe-area-inset-bottom))!important;background:#fff!important;color:#000!important;font-family:"Times New Roman",Times,serif!important}
 #profileScreen .p-sub[hidden]{display:none!important}
 #profileScreen .p-sub header{position:relative!important;top:auto!important;background:#fff!important;color:#000!important;box-shadow:none!important}
 #profileScreen .p-sub button{color:#087b38!important;background:transparent!important;border:0!important}
 #profileScreen #pStatus{margin:12px 0!important;color:#111!important;font:14px "Times New Roman",Times,serif!important}
 #profileScreen #pAvatarChange,#profileScreen #pStoryAdd{display:none!important;visibility:hidden!important;pointer-events:none!important}
 @media(max-width:380px){
  #profileScreen.open>.p-main{padding-left:14px!important;padding-right:14px!important}
  #profileScreen .p-avatar-wrap,#profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:140px!important;height:140px!important}
  #profileScreen .p-more-menu{right:.5cm!important}
 }
 /* Final palette lock: warm white surface, pure black content, restrained functional accents. */
 #profileScreen.open,#profileScreen.open>.p-main,#profileScreen .p-sub,
 #profileScreen .p-more-panel,#profileScreen .p-more-panel button{background:#fffdf7!important;color:#000!important}
 #profileScreen .p-identity h2,#profileScreen .p-identity-info>p,
 #profileScreen .p-bio,#profileScreen .p-stats button,
 #profileScreen .p-stats b,#profileScreen .p-actions button,
 #profileScreen .p-tabs button.active,#profileScreen .p-sub header,
 #profileScreen .p-sub p,#profileScreen #pStatus{color:#000!important}
 #profileScreen .p-stats span,#profileScreen .p-tabs button{color:#222!important}
 #profileScreen .p-actions button,#profileScreen .p-tabs{border-color:#ded8cc!important}
 #profileScreen .p-tabs button.active:after{background:#c62828!important}
 #profileScreen #pSocials a,#profileScreen .p-sub button{color:#087b38!important}
 #profileScreen .p-tile{background:#f3f0e9!important}
 #profileScreen .p-tile>span:not(.view-count){background:#f3f0e9!important;color:#000!important}
 #profileScreen .p-empty{color:#000!important}

 `;
 document.head.appendChild(style);
})();


/* WORLDSERVA final profile colour correction — overrides all earlier profile palettes. */
(()=>{
 const s=document.createElement("style");
 s.id="worldserva-profile-colour-lock";
 s.textContent=`
  html:has(body.worldserva-profile-page),body.worldserva-profile-page,#profileScreen.open,#profileScreen.open>.p-main,#profileScreen .p-sub{color-scheme:light!important;background:#fff!important;color:#000!important}
  #profileScreen.open *{font-family:"Times New Roman",Times,serif!important;color:#000!important;background-color:transparent!important;box-shadow:none!important;text-shadow:none!important}
  #profileScreen.open .p-main,#profileScreen.open .p-sub,#profileScreen.open .p-more-panel,#profileScreen.open .p-more-panel button,#profileScreen.open .p-sub header{background:#fff!important;color:#000!important}
  #profileScreen.open .p-avatar,#profileScreen.open .p-avatar span{background:#f2f0e9!important;color:#000!important}
  #profileScreen.open .p-tile,#profileScreen.open .p-tile>span:not(.view-count){background:#f2f0e9!important;color:#000!important}
  #profileScreen.open input,#profileScreen.open textarea,#profileScreen.open select{background:#fff!important;color:#000!important;border-color:#d8d3c9!important}
  #profileScreen.open a,#profileScreen.open #pSocials a,#profileScreen.open .p-sub button{color:#087b38!important}
  #profileScreen.open .p-tabs button.active:after{background:#c62828!important}
  #profileScreen.open .p-more-menu,#profileScreen.open .p-more-panel button,#profileScreen.open .p-actions button,#profileScreen.open .p-tabs button{color:#000!important}
  #profileScreen.open .p-tabs,#profileScreen.open .p-actions{border-color:#ded8cc!important}
  #profileScreen.open .p-empty,#profileScreen.open #pStatus{color:#000!important}
 `;
 document.head.appendChild(s);
})();


/* WORLDSERVA profile avatar glass card and exact spacing. */
(()=>{
 const style=document.createElement("style");
 style.id="worldserva-profile-avatar-glass-card";
 style.textContent=`
  #profileScreen .p-avatar-wrap{
   box-sizing:border-box!important;
   width:calc(150px + 1cm)!important;
   height:calc(150px + 1cm)!important;
   padding:.5cm!important;
   border:1px solid rgba(0,0,0,.10)!important;
   border-radius:22px!important;
   background:rgba(255,255,255,.38)!important;
   -webkit-backdrop-filter:blur(12px)!important;
   backdrop-filter:blur(12px)!important;
   box-shadow:0 8px 24px rgba(0,0,0,.08)!important;
  }
  #profileScreen .p-avatar{
   top:.5cm!important;
   left:.5cm!important;
   right:auto!important;
   bottom:auto!important;
   width:150px!important;
   height:150px!important;
  }
  #profileScreen .p-avatar img,
  #profileScreen .p-avatar video,
  #profileScreen .p-avatar span{
   width:150px!important;
   height:150px!important;
  }
  #profileScreen .p-identity-info{
   margin:.5cm 0 0!important;
  }
  @media(max-width:380px){
   #profileScreen .p-avatar-wrap{
    width:calc(140px + 1cm)!important;
    height:calc(140px + 1cm)!important;
   }
   #profileScreen .p-avatar{
    top:.5cm!important;
    left:.5cm!important;
    right:auto!important;
    bottom:auto!important;
    width:140px!important;
    height:140px!important;
   }
   #profileScreen .p-avatar img,
   #profileScreen .p-avatar video,
   #profileScreen .p-avatar span{
    width:140px!important;
    height:140px!important;
   }
  }
 `;
 document.head.appendChild(style);
})();


/* Correct avatar card geometry: image in normal flow, equal 0.5cm inset on every side,
   and a separate 0.5cm gap between the card and the profile name. */
(()=>{
 const s=document.createElement("style");
 s.id="worldserva-avatar-card-measured-layout";
 s.textContent=`
  #profileScreen .p-identity{align-items:stretch!important}
  #profileScreen .p-avatar-wrap{
   position:relative!important;
   display:flex!important;
   align-items:center!important;
   justify-content:center!important;
   box-sizing:content-box!important;
   width:150px!important;
   height:150px!important;
   padding:.5cm!important;
   margin:0!important;
   top:auto!important;
   right:auto!important;
   bottom:auto!important;
   left:calc(50% - .5cm)!important;
   transform:translateX(-50%)!important;
   border:1px solid rgba(0,0,0,.10)!important;
   border-radius:22px!important;
   background:rgba(255,255,255,.38)!important;
   -webkit-backdrop-filter:blur(12px)!important;
   backdrop-filter:blur(12px)!important;
   box-shadow:0 8px 24px rgba(0,0,0,.08)!important;
  }
  #profileScreen .p-avatar{
   position:relative!important;
   inset:auto!important;
   flex:0 0 150px!important;
   width:150px!important;
   height:150px!important;
   margin:0!important;
  }
  #profileScreen .p-avatar img,
  #profileScreen .p-avatar video,
  #profileScreen .p-avatar span{
   width:150px!important;height:150px!important;
  }
  #profileScreen .p-identity-info{
   position:relative!important;
   margin:.5cm 0 0!important;
  }
  @media(max-width:380px){
   #profileScreen .p-avatar-wrap{
    width:140px!important;height:140px!important;
    padding:.5cm!important;
   }
   #profileScreen .p-avatar{
    flex-basis:140px!important;width:140px!important;height:140px!important;
   }
   #profileScreen .p-avatar img,
   #profileScreen .p-avatar video,
   #profileScreen .p-avatar span{
    width:140px!important;height:140px!important;
   }
  }
 `;
 document.head.appendChild(s);
})();


/* Page-width avatar glass panel: 0.5cm from each page edge; panel ends above the name. */
(()=>{
 const s=document.createElement("style");
 s.id="worldserva-avatar-card-page-width";
 s.textContent=`
  #profileScreen .p-avatar-wrap{
   display:flex!important;
   position:relative!important;
   align-items:center!important;
   justify-content:center!important;
   box-sizing:border-box!important;
   width:calc(100% + 36px - 1cm)!important;
   max-width:none!important;
   height:auto!important;
   min-height:calc(150px + 1cm)!important;
   padding:.5cm!important;
   margin:0 0 0 -18px!important;
   left:auto!important;
   right:auto!important;
   top:auto!important;
   bottom:auto!important;
   transform:none!important;
   border:1px solid rgba(0,0,0,.10)!important;
   border-radius:22px!important;
   background:rgba(255,255,255,.38)!important;
   -webkit-backdrop-filter:blur(12px)!important;
   backdrop-filter:blur(12px)!important;
   box-shadow:0 8px 24px rgba(0,0,0,.08)!important;
  }
  #profileScreen .p-avatar{
   position:relative!important;
   inset:auto!important;
   flex:0 0 150px!important;
   width:150px!important;height:150px!important;
   margin:0!important;
  }
  #profileScreen .p-avatar img,
  #profileScreen .p-avatar video,
  #profileScreen .p-avatar span{width:150px!important;height:150px!important}
  #profileScreen .p-identity-info{margin:.5cm 0 0!important}
  @media(max-width:380px){
   #profileScreen .p-avatar-wrap{
    width:calc(100% + 28px - 1cm)!important;
    min-height:calc(140px + 1cm)!important;
    padding:.5cm!important;
    margin-left:-14px!important;
   }
   #profileScreen .p-avatar{
    flex-basis:140px!important;width:140px!important;height:140px!important;
   }
   #profileScreen .p-avatar img,
   #profileScreen .p-avatar video,
   #profileScreen .p-avatar span{width:140px!important;height:140px!important}
  }
 `;
 document.head.appendChild(s);
})();


/* Profile header and identity block — match the approved reference through the three stats. */
(()=>{const s=document.createElement("style");s.id="worldserva-approved-profile-top";s.textContent=`
 #profileScreen.open>.p-main{padding-top:1cm!important}
 #profileScreen .p-brandbar{position:relative!important;display:flex!important;align-items:center!important;gap:14px!important;width:100%!important;min-height:54px!important;margin:0 0:0!important;padding:0!important;background:#fff!important;color:#000!important}
 #profileScreen .p-brandbar strong{display:block!important;color:#000!important;font:700 28px/1.1 "Times New Roman",Times,serif!important;letter-spacing:.2px!important}
 #profileScreen .p-brand-globe{display:grid!important;place-items:center!important;width:58px!important;height:58px!important;flex:0 0 58px!important;border-radius:50%!important;font:48px/1 "Times New Roman",Times,serif!important}
 #profileScreen .p-brandbar .p-more-menu{position:absolute!important;top:50%!important;right:0!important;left:auto!important;transform:translateY(-50%)!important;width:38px!important;height:42px!important;color:#000!important;font-size:30px!important}
 #profileScreen .p-brandbar .p-more-panel{position:absolute!important;top:48px!important;right:0!important;left:auto!important;z-index:50!important}
 #profileScreen .p-identity{display:flex!important;flex-direction:column!important;align-items:stretch!important;margin:28px 0 0!important}
 #profileScreen .p-avatar-wrap{display:flex!important;justify-content:flex-start!important;align-items:center!important;width:calc(100% + 36px - 1cm)!important;min-height:calc(150px + 1cm)!important;height:auto!important;margin:0 0 0 calc(.5cm - 18px)!important;padding:.5cm!important;box-sizing:border-box!important}
 #profileScreen .p-avatar{position:relative!important;inset:auto!important;flex:0 0 150px!important;width:150px!important;height:150px!important}
 #profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:150px!important;height:150px!important}
 #profileScreen .p-identity-info{width:100%!important;max-width:none!important;margin:.5cm 0 0!important;padding:0!important}
 #profileScreen .p-identity h2{font:700 42px/1.15 "Times New Roman",Times,serif!important;color:#000!important;margin:0!important}
 #profileScreen .p-identity-info>p{display:none!important}
 #profileScreen .p-stats{display:flex!important;justify-content:flex-start!important;align-items:center!important;gap:0!important;flex-wrap:nowrap!important;width:100%!important;margin:22px 0 0!important}
 #profileScreen .p-stats button{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:9px!important;flex:1 1 0!important;min-width:0!important;padding:0 8px!important;white-space:nowrap!important;color:#000!important}
 #profileScreen .p-stats button+button{border-left:1px solid #000!important}
 #profileScreen .p-stats b{font:400 25px/1.2 "Times New Roman",Times,serif!important;color:#000!important}
 #profileScreen .p-stats span{font:400 20px/1.2 "Times New Roman",Times,serif!important;color:#000!important}
 @media(max-width:420px){#profileScreen .p-brandbar strong{font-size:25px!important}#profileScreen .p-brand-globe{width:50px!important;height:50px!important;flex-basis:50px!important;font-size:42px!important}#profileScreen .p-stats button{gap:5px!important;padding:0 4px!important}#profileScreen .p-stats b{font-size:20px!important}#profileScreen .p-stats span{font-size:15px!important}}
 @media(max-width:350px){#profileScreen .p-stats span{font-size:13px!important}#profileScreen .p-stats b{font-size:18px!important}}
 `;document.head.appendChild(s)})();
