(()=>{"use strict";
const c=window.WORLDSERVA_PROFILE_CONTEXT,root=document.getElementById("profileScreen");if(!root)return;if(!c){const nav=document.getElementById("profileNav");if(nav){nav.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();document.body.classList.add("worldserva-profile-page");root.classList.add("open");root.innerHTML='<div style="padding:1cm .5cm;font:16px Times New Roman,serif;color:#000;background:#fff;min-height:100%"><button type="button" id="profileUnavailableClose" style="border:0;background:transparent;font:24px Times New Roman,serif">×</button><p>Profile services are temporarily unavailable. Please refresh and try again.</p></div>';root.querySelector("#profileUnavailableClose")?.addEventListener("click",()=>{root.classList.remove("open");document.body.classList.remove("worldserva-profile-page");});},true);nav.setAttribute("aria-disabled","false");nav.removeAttribute("tabindex");}return;}
const $=id=>root.querySelector("#"+id),esc=c.esc;let target=null,activeUser=null,profile={},posts=[],tab="grid",drafts=[];
root.innerHTML='<header class="p-head"><div class="p-head-left"></div><div class="p-head-center"><button id="pHistory" aria-label="Profile view history">◷</button></div><div class="p-head-right"><button id="pFollowers" aria-label="Add friend / followers">♙+</button><button id="pBack" aria-label="Close profile">×</button></div></header><main class="p-main"><div class="p-identity"><div class="p-identity-info"><h2 id="pName"></h2><p id="pHandle"></p><div class="p-stats"><button id="pFollowing"><b id="pFollowingN">0</b><span>Following</span></button><button id="pFollowersCount"><b id="pFollowersN">0</b><span>Followers</span></button><button id="pLikesStat"><b id="pLikesStatValue">0</b><span>Likes</span></button></div></div><div class="p-avatar-wrap"><div class="p-avatar" id="pAvatar"></div></div><button id="pMoreMenu" class="p-more-menu" type="button" aria-label="More profile options" title="More options">⋮</button><div id="pMorePanel" class="p-more-panel" hidden><button type="button" data-profile-menu="history">Profile view history</button><button type="button" data-profile-menu="share">Share profile</button><button type="button" data-profile-menu="qr">QR code</button></div></div><p id="pBio" class="p-bio"></p><div id="pSocials"></div><div class="p-actions"><button id="pShare">Share profile</button><button id="pQr">QR code</button></div><div class="p-tabs"><button data-tab="grid" aria-label="Posts">▥</button><button data-tab="private" aria-label="Private">♙</button><button data-tab="reposts" aria-label="Reposts">⇄</button><button data-tab="drafts" aria-label="Saved">♧</button><button data-tab="liked" aria-label="Liked">♡</button></div><div class="p-grid" id="pGrid"></div><p id="pStatus"></p></main><section class="p-sub" id="pListPage" hidden><header><button data-back>← Back</button><b id="pListTitle">Members</b></header><div id="pList"></div></section><section class="p-sub" id="pHistoryPage" hidden><header><button data-back>← Back</button><b>Profile view history</b></header><div id="pHistoryList"></div></section><section class="p-sub" id="pQrPage" hidden><header><button data-back>← Back</button><b>Profile QR code</b></header><img id="pQrImage" alt="Profile QR code"><p>Scan to open this profile.</p></section>';
const st=document.createElement("style");
st.textContent=`
#profileScreen{
 position:fixed!important;inset:0 0 calc(62px + env(safe-area-inset-bottom)) 0!important;
 z-index:999!important;display:none;background:#fff!important;color:#000!important;
 overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;
 overscroll-behavior:contain!important;font-family:"Times New Roman",Times,serif!important;
}
#profileScreen.open{display:block!important;pointer-events:auto!important}
#profileScreen:not(.open){pointer-events:none!important}
#profileScreen,#profileScreen *{box-sizing:border-box!important;font-family:"Times New Roman",Times,serif!important}
#profileScreen .p-head{display:flex;align-items:center;justify-content:space-between;min-height:48px;padding:0 .5cm;background:#fff;border:0;box-shadow:none;position:relative;z-index:2}
#profileScreen .p-head-left,#profileScreen .p-head-center,#profileScreen .p-head-right{display:flex;align-items:center;gap:12px}
#profileScreen .p-head-center{position:absolute;left:50%;transform:translateX(-50%)}
#profileScreen .p-head-right{margin-left:auto}
#profileScreen .p-head button,#profileScreen .p-sub header button{min-width:32px;min-height:36px;padding:2px;border:0;background:transparent;color:#000;font-size:23px;cursor:pointer}
#profileScreen .p-main{width:100%;max-width:760px;margin:0 auto;padding:1cm .5cm 1.5cm!important}
#profileScreen .p-identity{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;min-height:150px;margin:0}
#profileScreen .p-identity-info{flex:1 1 auto;min-width:0;padding-top:0}
#profileScreen .p-identity h2{margin:0;color:#000;font-size:24px;line-height:1.2;font-weight:700;overflow-wrap:anywhere}
#profileScreen .p-identity-info>p{margin:5px 0 0;color:#000;font-size:16px;line-height:1.25}
#profileScreen .p-avatar-wrap{position:relative;flex:0 0 112px;width:112px;height:112px;margin:0 1.5cm 0 0;transform:none;inset:auto}
#profileScreen .p-avatar{position:absolute;inset:0;width:112px;height:112px;border-radius:50%;overflow:hidden}
#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{display:block;width:112px;height:112px;border-radius:50%;object-fit:cover}
#profileScreen .p-avatar span{display:grid;place-items:center;background:#f2f2f2;color:#000;font-size:38px}
#profileScreen .p-more-menu{position:absolute!important;top:0!important;right:0!important;left:auto!important;width:32px!important;height:36px!important;margin:0!important;padding:0!important;display:grid!important;place-items:center!important;border:0!important;background:transparent!important;color:#000!important;font-size:28px!important;line-height:1!important;cursor:pointer!important;z-index:3!important}
#profileScreen .p-stats{display:flex;align-items:flex-start;justify-content:flex-start;gap:22px;margin:15px 0 0;padding:0}
#profileScreen .p-stats button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;padding:0;border:0;background:transparent;color:#000;cursor:pointer}
#profileScreen .p-stats b{font-size:20px;line-height:1.1;font-weight:700}
#profileScreen .p-stats span{font-size:14px;line-height:1.2;color:#000}
#profileScreen .p-bio{margin:10px 0 7px;padding:0;color:#000;font-size:16px;line-height:1.4;white-space:pre-line;overflow-wrap:anywhere}
#profileScreen #pSocials{display:flex;flex-wrap:wrap;gap:12px;margin:7px 0 12px;font-size:15px}
#profileScreen #pSocials a{color:#000;text-decoration:underline;text-underline-offset:2px}
#profileScreen .p-actions{display:flex;gap:12px;margin:10px 0 12px}
#profileScreen .p-actions button{flex:1;min-width:0;padding:9px 8px;border:0;border-radius:0;background:#f4f4f4;color:#000;font-size:15px;cursor:pointer}
#profileScreen .p-tabs{display:flex;justify-content:space-between;margin:10px 0 0;padding:0;border-bottom:1px solid #ddd}
#profileScreen .p-tabs button{position:relative;flex:1;padding:10px 4px 9px;border:0;background:transparent;color:#555;font-size:23px;cursor:pointer}
#profileScreen .p-tabs button.active{color:#000;font-weight:700}
#profileScreen .p-tabs button.active:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:#000}
#profileScreen .p-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;width:100%;margin:0;padding:0;background:transparent}
#profileScreen .p-tile{position:relative;display:block;min-width:0;width:100%;aspect-ratio:1/1;overflow:hidden;margin:0;padding:0;border:0!important;border-radius:0!important;background:#f5f5f5;box-shadow:none}
#profileScreen .p-tile img,#profileScreen .p-tile video{display:block;width:100%;height:100%;object-fit:cover;object-position:center}
#profileScreen .p-tile>span:not(.view-count){display:-webkit-box;width:100%;height:100%;padding:10px;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:4;background:#f5f5f5;color:#000;font-size:14px;line-height:1.35;white-space:normal;overflow-wrap:anywhere}
#profileScreen .p-tile .view-count{position:absolute;left:5px;bottom:5px;color:#fff;font-size:13px;font-weight:700;text-shadow:0 1px 3px #000}
#profileScreen .p-tile button{position:absolute;bottom:5px;z-index:2;padding:5px 8px;border:0;background:#000b;color:#fff;font-size:12px}
#profileScreen .p-empty{grid-column:1/-1;padding:32px 12px;text-align:center;color:#000;font-size:16px}
#profileScreen #pStatus{margin:12px 0;color:#000;font-size:14px}
#profileScreen .p-sub{position:absolute;inset:0;z-index:10;overflow:auto;padding:0 16px 25px;background:#fff;color:#000}
#profileScreen .p-sub[hidden]{display:none}
#profileScreen .p-sub header{display:flex;align-items:center;gap:12px;min-height:48px;background:#fff}
#profileScreen .p-sub #pQrImage{display:block;width:230px;height:230px;margin:40px auto}
#profileScreen .p-member{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #eee}
#profileScreen .p-member img{width:40px;height:40px;border-radius:50%;object-fit:cover}
#profileScreen .p-member button{margin-left:auto;padding:7px 12px;border:0;background:#f4f4f4;color:#000}
#profileScreen #pAvatarChange,#profileScreen #pStoryAdd{display:none!important}
@media(max-width:380px){
 #profileScreen .p-main{padding-left:.5cm!important;padding-right:.5cm!important}
 #profileScreen .p-avatar-wrap{flex-basis:100px;width:100px;height:100px;margin-right:1.5cm}
 #profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:100px;height:100px}
 #profileScreen .p-stats{gap:16px}
}
`;
document.head.appendChild(st);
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
 posts=pr.data||[];$("pPosts")&&($("pPosts").textContent=posts.length);$("pFollowersN").textContent=fr.count||0;$("pFollowingN").textContent=fg.count||0;
 $("pShare").hidden=false;
 if(own){const ids=posts.map(x=>x.id);const l=ids.length?await c.db.from("community_likes").select("post_id",{count:"exact",head:true}).in("post_id",ids):{count:0};$("pLikesStatValue").textContent=l.count||0;await loadTab("grid");}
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

/* Final professional profile presentation: restrained, editorial, responsive, and page-scrolling. */
st.textContent += `
#profileScreen{background:#fff!important;color:#000!important;font-family:"Times New Roman",Times,serif!important}
#profileScreen>.p-main{width:100%!important;max-width:680px!important;min-height:100vh!important;margin:0 auto!important;padding:1cm 18px 110px!important;overflow:visible!important}
#profileScreen .p-identity{position:relative!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;min-height:0!important;margin:0!important;padding:0!important}
#profileScreen .p-avatar-wrap{position:relative!important;display:block!important;order:0!important;left:calc(50% - 0.5cm)!important;top:auto!important;right:auto!important;inset:auto!important;transform:translateX(-50%)!important;width:156px!important;height:156px!important;margin:0 0 22px!important;z-index:1!important}
#profileScreen .p-avatar{position:absolute!important;inset:0!important;width:156px!important;height:156px!important;border-radius:50%!important;overflow:hidden!important;background:#f4f1e9!important}
#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{display:block!important;width:156px!important;height:156px!important;border-radius:50%!important;object-fit:cover!important;object-position:center!important}
#profileScreen .p-identity-info{position:relative!important;order:1!important;display:block!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;text-align:left!important}
#profileScreen .p-identity h2{margin:0!important;padding:0!important;color:#000!important;font:700 25px/1.2 "Times New Roman",Times,serif!important;letter-spacing:0!important}
#profileScreen .p-identity-info>p{margin:4px 0 0!important;color:#333!important;font:16px/1.3 "Times New Roman",Times,serif!important}
#profileScreen .p-stats{display:flex!important;justify-content:flex-start!important;gap:30px!important;flex-wrap:wrap!important;margin:18px 0 0!important;padding:0!important}
#profileScreen .p-stats button{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:3px!important;min-width:56px!important;padding:0!important;border:0!important;background:transparent!important;color:#000!important;text-align:left!important}
#profileScreen .p-stats b{font:700 20px/1.1 "Times New Roman",Times,serif!important;color:#000!important}
#profileScreen .p-stats span{font:14px/1.2 "Times New Roman",Times,serif!important;color:#333!important}
#profileScreen .p-more-menu{position:absolute!important;top:0!important;right:0!important;left:auto!important;bottom:auto!important;width:38px!important;height:38px!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;color:#000!important;font:28px/1 "Times New Roman",Times,serif!important;z-index:3!important}
#profileScreen .p-bio{margin:20px 0 8px!important;padding:0!important;color:#000!important;font:16px/1.5 "Times New Roman",Times,serif!important;white-space:pre-line!important}
#profileScreen #pSocials{display:flex!important;gap:16px!important;flex-wrap:wrap!important;margin:8px 0 14px!important}
#profileScreen #pSocials a{color:#000!important;font:15px/1.3 "Times New Roman",Times,serif!important;text-decoration:underline!important;text-underline-offset:3px!important}
#profileScreen .p-actions{display:flex!important;justify-content:flex-start!important;gap:24px!important;margin:12px 0 16px!important}
#profileScreen .p-actions button{flex:0 0 auto!important;min-width:0!important;padding:8px 0!important;border:0!important;border-bottom:1px solid #777!important;border-radius:0!important;background:transparent!important;color:#000!important;font:16px "Times New Roman",Times,serif!important}
#profileScreen .p-tabs{display:flex!important;justify-content:space-between!important;gap:8px!important;margin:14px 0 0!important;padding:0!important;border-bottom:1px solid #d8d8d8!important}
#profileScreen .p-tabs button{flex:1 1 0!important;min-height:46px!important;padding:10px 4px!important;border:0!important;background:transparent!important;color:#111!important;font:23px/1 "Times New Roman",Times,serif!important}
#profileScreen .p-tabs button.active:after{left:18%!important;right:18%!important;height:2px!important;background:#000!important}
#profileScreen .p-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:2px!important;width:100%!important;margin:2px 0 0!important;padding:0!important}
#profileScreen .p-tile{border:0!important;border-radius:0!important;box-shadow:none!important;background:#f5f2eb!important}
#profileScreen .p-empty{padding:34px 12px!important;color:#222!important;font:16px/1.4 "Times New Roman",Times,serif!important;text-align:center!important}
#profileScreen #pStatus{margin:12px 0!important;color:#111!important;font:14px "Times New Roman",Times,serif!important}
@media(max-width:380px){#profileScreen>.p-main{padding:1cm 14px 100px!important}#profileScreen .p-avatar-wrap,#profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:140px!important;height:140px!important}}
`;
