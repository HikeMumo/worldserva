(()=>{"use strict";
const c=window.WORLDSERVA_PROFILE_CONTEXT,root=document.getElementById("profileScreen");if(!root)return;if(!c){const nav=document.getElementById("profileNav");if(nav){nav.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();root.classList.add("open");root.innerHTML='<div style="padding:1cm .5cm;font:16px Times New Roman,serif;color:#000;background:#fff;min-height:100%"><button type="button" id="profileUnavailableClose" style="border:0;background:transparent;font:24px Times New Roman,serif">×</button><p>Profile services are temporarily unavailable. Please refresh and try again.</p></div>';root.querySelector("#profileUnavailableClose")?.addEventListener("click",()=>root.classList.remove("open"));},true);nav.setAttribute("aria-disabled","false");nav.removeAttribute("tabindex");}return;}
const $=id=>root.querySelector("#"+id),esc=c.esc;let target=null,activeUser=null,profile={},posts=[],tab="grid",drafts=[];
root.innerHTML='<header class="p-head"><div class="p-head-left"></div><div class="p-head-center"><button id="pHistory" aria-label="Profile view history">◷</button></div><div class="p-head-right"><button id="pFollowers" aria-label="Add friend / followers">♙+</button><button id="pBack" aria-label="Close profile">×</button></div></header><main class="p-main"><div class="p-identity"><div class="p-identity-info"><h2 id="pName"></h2><p id="pHandle"></p><div class="p-stats"><button id="pFollowing"><b id="pFollowingN">0</b><span>Following</span></button><button id="pFollowersCount"><b id="pFollowersN">0</b><span>Followers</span></button><button id="pLikesStat"><b id="pLikesStatValue">0</b><span>Likes</span></button></div></div><div class="p-avatar-wrap"><div class="p-avatar" id="pAvatar"></div><button id="pMoreMenu" class="p-more-menu" type="button" aria-label="More profile options" title="More options">⋮</button></div></div><p id="pBio" class="p-bio"></p><div id="pSocials"></div><div class="p-actions"><button id="pShare">Share profile</button><button id="pQr">QR code</button></div><div class="p-tabs"><button data-tab="grid" aria-label="Posts">▥</button><button data-tab="private" aria-label="Private">♙</button><button data-tab="reposts" aria-label="Reposts">⇄</button><button data-tab="drafts" aria-label="Saved">♧</button><button data-tab="liked" aria-label="Liked">♡</button></div><div class="p-grid" id="pGrid"></div><p id="pStatus"></p></main><section class="p-sub" id="pListPage" hidden><header><button data-back>← Back</button><b id="pListTitle">Members</b></header><div id="pList"></div></section><section class="p-sub" id="pHistoryPage" hidden><header><button data-back>← Back</button><b>Profile view history</b></header><div id="pHistoryList"></div></section><section class="p-sub" id="pQrPage" hidden><header><button data-back>← Back</button><b>Profile QR code</b></header><img id="pQrImage" alt="Profile QR code"><p>Scan to open this profile.</p></section>';
const st=document.createElement("style");st.textContent=`
#profileScreen{position:fixed!important;inset:0 0 calc(62px + env(safe-area-inset-bottom)) 0!important;z-index:90!important;padding:0!important;background:#fff!important;color:#111!important;font-family:Inter,Roboto,Arial,sans-serif!important;overflow-y:auto!important;overscroll-behavior:contain}
#profileScreen,#profileScreen *{font-family:Inter,Roboto,Arial,sans-serif!important;box-sizing:border-box}
#profileScreen.open{display:block!important}
.p-head,.p-sub header{height:54px;min-height:54px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 15px;border:0;position:sticky;top:0;background:#fff;z-index:10;box-shadow:0 1px 5px #0000000d}
.p-head-left,.p-head-center,.p-head-right{display:flex;align-items:center;gap:14px;min-width:40px}
.p-head-center{position:absolute;left:50%;transform:translateX(-50%)}
.p-head-right{margin-left:auto}
.p-head button,.p-sub header button{width:30px;height:34px;display:grid;place-items:center;border:0;background:transparent;color:#080808;border-radius:8px;padding:3px;font-size:24px;line-height:1;cursor:pointer}
.p-main{max-width:760px;margin:0 auto;padding:4px 15px 70px}
.p-identity{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;min-height:0;margin:4px 0 0}
.p-identity-info{min-width:0;flex:1;padding-top:5px}
.p-identity h2{margin:0;font-size:22px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
.p-identity-info>p{margin:4px 0 0;font-size:15px;color:#777;line-height:1.3}
.p-avatar-wrap{position:relative;flex:0 0 112px;width:112px;height:112px;margin:0 12px 0 0;transform:translateX(-12px)}\n.p-more-menu{position:absolute!important;right:-27px!important;top:29px!important;width:28px!important;height:32px!important;display:grid!important;place-items:center!important;border:0!important;background:transparent!important;color:#111!important;border-radius:50%!important;padding:0!important;font-size:27px!important;line-height:1!important;cursor:pointer!important}
.p-story-bubble{position:absolute;z-index:2;top:-17px;right:-3px;left:auto;width:auto;min-height:0;padding:5px 8px;border-radius:14px;background:#fff;box-shadow:0 1px 8px #00000018;color:#555;text-align:center;font-size:10px;line-height:1.2;white-space:nowrap}
.p-avatar{position:absolute;inset:0;width:112px;height:112px;border-radius:50%;overflow:visible}
.p-avatar img,.p-avatar video,.p-avatar span{display:block;width:112px;height:112px;border-radius:50%;object-fit:cover}
.p-avatar span{display:grid;place-items:center;background:#eee;font-size:32px}
.p-avatar #pStoryAdd{width:25px!important;height:25px!important;right:-12px!important;bottom:-12px!important;transform:translate(-50%,-50%)!important;border:2px solid #fff!important;border-radius:50%!important;background:#12b9d6!important;color:#fff!important;font-size:17px!important;line-height:19px!important;padding:0!important;display:grid!important;place-items:center!important}
.p-stats{display:flex;justify-content:flex-start;gap:15px;text-align:left;margin:14px 0 0;padding:0}
.p-stats button{border:0;background:transparent;color:#111;display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:0;min-width:0;cursor:pointer}
.p-stats b{font-size:20px;font-weight:700}
.p-stats span{font-size:14px;color:#888}
.p-bio{white-space:pre-line;overflow-wrap:anywhere;text-align:left;padding:0;margin:12px 0 6px;font-size:14px;line-height:1.4}
#pSocials{display:flex;gap:9px;flex-wrap:wrap;font-size:13px;margin:5px 0 9px}
#pSocials a{color:#111;text-decoration:underline}
.p-actions{display:flex;gap:9px;margin:4px 0 8px}
.p-actions button,#pInsights button,#pSettingsPage button{flex:1;min-width:0;background:#f7f7f7;border:1px solid #e4e4e4;border-radius:10px;padding:9px 12px;color:#111;font-size:14px;line-height:1.2;cursor:pointer}
.p-tabs{display:flex;justify-content:space-between;border-bottom:1px solid #e0e0e0;margin:8px -15px 0;padding:0 15px}
.p-tabs button{position:relative;flex:1;background:transparent;border:0;border-bottom:0;color:#888;padding:11px 5px 10px;font-size:26px;line-height:1.1;cursor:pointer}
.p-tabs button.active{color:#111;font-weight:700}.p-tabs button.active:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:#111}
.p-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;width:calc(100% + 30px);margin:0 -15px;padding:0;align-items:stretch;background:#eee}
.p-tile{position:relative;display:block;width:100%;min-width:0;aspect-ratio:3/4;overflow:hidden;border:0!important;border-radius:0;background:#fff;padding:0;margin:0}
.p-tile img,.p-tile video{display:block;width:100%;height:100%;object-fit:cover;object-position:center;background:#f3f3f3;border:0!important}
.p-tile .view-count{position:absolute;left:5px;bottom:5px;z-index:3;display:flex;align-items:center;gap:3px;color:#fff;font-size:12px;font-weight:650;text-shadow:0 1px 3px #000}
.p-tile>span:not(.view-count){display:-webkit-box;width:100%;height:100%;padding:10px;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:6;line-clamp:6;white-space:normal;overflow-wrap:anywhere;background:#fff;color:#111;font-family:Inter,Roboto,Arial,sans-serif;font-size:13px;line-height:1.35;text-align:left}
.p-tile button{position:absolute;bottom:6px;z-index:2;border:1px solid #ffffffa8;border-radius:8px;background:#111c;color:#fff;padding:5px 9px;font-size:12px;line-height:1.2;opacity:0;transition:opacity .15s}
.p-tile:hover button,.p-tile:focus-within button{opacity:1}
.p-empty{grid-column:1/-1;text-align:center;padding:30px 12px;color:#111}
.p-main #pInsights{margin-top:14px;border-top:1px solid #eee;padding-top:12px}
#profileScreen .bottom{font-family:Inter,Roboto,Arial,sans-serif!important}
.p-sub{position:absolute;inset:0;background:#fff;z-index:20;overflow:auto;padding:0 16px 25px}
.p-sub[hidden]{display:none}
.p-sub label{display:block;margin:18px 0}
.p-sub input:not([type=checkbox]),.p-sub textarea{display:block;width:100%;box-sizing:border-box;padding:10px;margin-top:6px;border:1px solid #e2e2e2;border-radius:9px;background:#fafafa;color:#111;font:16px Inter,Roboto,Arial,sans-serif}
.p-sub #pQrImage{display:block;width:230px;height:230px;margin:40px auto}
.p-member{display:flex;align-items:center;gap:12px;padding:12px;border-bottom:1px solid #eee}
.p-member img{width:40px;height:40px;border-radius:50%;object-fit:cover}
.p-member button{margin-left:auto;border:1px solid #e2e2e2;border-radius:8px;background:#f7f7f7;padding:7px 11px;color:#111}
@media(max-width:380px){.p-main{padding-left:1cm;padding-right:1cm}.p-avatar-wrap{flex-basis:104px;width:104px;height:104px}.p-avatar{width:104px;height:104px}.p-avatar img,.p-avatar video,.p-avatar span{width:104px;height:104px}.p-stats{gap:15px}.p-grid{width:calc(100% + 30px);margin-left:-15px;margin-right:-15px}.p-tabs{margin-left:-15px;margin-right:-15px}}
`;
st.textContent += "\n/* Profile grid, avatar, tab and bottom-navigation polish */\n#profileScreen .p-tile{aspect-ratio:3/4!important;border:0!important;outline:0!important;box-shadow:none!important}\n#profileScreen .p-tile>img,#profileScreen .p-tile>video{width:100%!important;height:100%!important;object-fit:cover!important}\n#profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video{border-radius:50%!important}\n#profileScreen .p-avatar{overflow:visible!important}\n#profileScreen .p-avatar img,#profileScreen .p-avatar video{overflow:hidden!important}\n#profileScreen .p-story-bubble{top:-17px!important;right:-3px!important;left:auto!important}\n.bottom a.active,.bottom button.active,.bottom a[aria-current=\"page\"],.bottom button[aria-current=\"page\"]{background:transparent!important;box-shadow:none!important;border-radius:0!important}\n.bottom a.active .symbol,.bottom button.active .symbol,.bottom a[aria-current=\"page\"] .symbol,.bottom button[aria-current=\"page\"] .symbol{font-weight:900!important}\n.bottom a.active span,.bottom button.active span,.bottom a[aria-current=\"page\"] span,.bottom button[aria-current=\"page\"] span{font-weight:800!important}\n";st.textContent += "\n/* Production profile polish: square media tiles, clean text tiles and tighter header spacing */\n#profileScreen{font-family:Inter,Roboto,Arial,system-ui,sans-serif!important}\n#profileScreen .p-main{padding-bottom:90px!important}\n#profileScreen .p-identity h2,\n#profileScreen .p-identity-info>p,\n#profileScreen .p-bio,\n#profileScreen .p-grid,\n#profileScreen .p-tile{font-family:Inter,Roboto,Arial,system-ui,sans-serif!important}\n#profileScreen .p-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:2px!important;background:transparent!important}\n#profileScreen .p-tile{aspect-ratio:1/1!important;background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important}\n#profileScreen .p-tile>img,\n#profileScreen .p-tile>video{display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;border:0!important;border-radius:0!important}\n#profileScreen .p-tile>span:not(.view-count){display:-webkit-box!important;width:100%!important;height:100%!important;box-sizing:border-box!important;padding:10px!important;overflow:hidden!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:4!important;line-clamp:4!important;white-space:normal!important;overflow-wrap:anywhere!important;background:#f4f4f4!important;color:#111!important;font:14px/1.35 Inter,Roboto,Arial,system-ui,sans-serif!important;text-align:left!important}\n#profileScreen .p-story-bubble{display:none!important}\n#profileScreen .p-avatar #pStoryAdd{right:0!important;bottom:0!important;left:auto!important;transform:none!important;width:26px!important;height:26px!important;border:2px solid #fff!important;border-radius:50%!important;box-shadow:0 1px 3px #0003!important}\n#profileScreen .p-stats{margin-top:8px!important;gap:15px!important}\n#profileScreen .p-actions{margin-top:2px!important}\n#profileScreen .p-tabs{justify-content:space-around!important}\n#profileScreen .p-tabs button{flex:1 1 0!important;text-align:center!important}\n#profileScreen .p-tabs button.active:after{left:0!important;right:0!important;bottom:-1px!important;height:2px!important}\n#profileScreen .p-tile .view-count{font-size:14px!important;font-weight:700!important;text-shadow:1px 1px 2px rgba(0,0,0,.85)!important}\n";/* Keep the profile page full-screen: remove the unwanted dark top strip and its rounded drag-handle appearance. */
st.textContent += "\nbody:has(#profileScreen.open) .top,body:has(#profileScreen.open) .header-main,body:has(#profileScreen.open) .category-title,body:has(#profileScreen.open) .top .tabs{display:none!important}\n#profileScreen{position:fixed!important;inset:0!important;top:0!important;right:0!important;bottom:calc(62px + env(safe-area-inset-bottom))!important;left:0!important;margin:0!important;padding:0!important;transform:none!important;border-radius:0!important;background:#fff!important;z-index:999!important}\n#profileScreen::before,#profileScreen::after{content:none!important;display:none!important}\n#profileScreen>.p-head{display:none!important}\n";
/* Apply the requested profile layout: Times New Roman, enlarged avatar centered slightly left, and name positioned with breathing room above. */
st.textContent += "\n#profileScreen,#profileScreen *{font-family:'Times New Roman',Times,serif!important}\n#profileScreen{background:#fff!important;color:#000!important}\n#profileScreen .p-main{padding:0 15px 90px!important}\n#profileScreen .p-identity{position:relative!important;display:block!important;min-height:190px!important;margin:0!important}\n#profileScreen .p-identity-info{position:absolute!important;left:0!important;right:0!important;top:0!important;padding-top:1cm!important;text-align:left!important}\n#profileScreen .p-identity h2{font-size:22px!important;color:#000!important}\n#profileScreen .p-identity-info>p{color:#000!important}\n#profileScreen .p-stats{margin-top:8px!important}\n#profileScreen .p-avatar-wrap{position:absolute!important;left:50%!important;top:0!important;transform:translateX(calc(-50% - 12px))!important;flex:none!important;width:140px!important;height:140px!important;margin:0!important}\n#profileScreen .p-avatar{width:140px!important;height:140px!important}\n#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:140px!important;height:140px!important}\n#profileScreen .p-more-menu{right:-24px!important;top:34px!important}\n#profileScreen .p-bio{color:#000!important}\n";
st.textContent += "\n#profileScreen #pAvatarChange{position:absolute!important;left:50%!important;bottom:-8px!important;transform:translateX(-50%)!important;z-index:5!important;width:30px!important;height:30px!important;border:2px solid #fff!important;border-radius:50%!important;background:#111!important;color:#fff!important;font:16px/1 'Times New Roman',serif!important;padding:0!important;display:grid!important;place-items:center!important;cursor:pointer!important}\n";
st.textContent += "\n/* Keep profile identity elements in normal document flow so they scroll with the page and never cover content. */\n#profileScreen .p-main{padding:1cm 15px 90px!important}\n#profileScreen .p-identity{position:relative!important;display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:12px!important;min-height:140px!important;margin:0!important}\n#profileScreen .p-identity-info{position:static!important;flex:1 1 auto!important;min-width:0!important;padding:0!important;margin:0!important;text-align:left!important}\n#profileScreen .p-identity h2{margin:0!important;padding:0!important;line-height:1.25!important}\n#profileScreen .p-avatar-wrap{position:relative!important;inset:auto!important;flex:0 0 140px!important;width:140px!important;height:140px!important;margin:0 12px 0 0!important;transform:none!important}\n#profileScreen .p-avatar{position:absolute!important;inset:0!important;width:140px!important;height:140px!important}\n#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:140px!important;height:140px!important}\n#profileScreen .p-more-menu{position:absolute!important;right:-24px!important;top:0!important;z-index:2!important}\n";
/* Final authoritative layout: avatar and menu remain in normal flow and scroll with profile content. */
st.textContent += `
#profileScreen>.p-main{
 box-sizing:border-box!important;
 padding:1cm .5cm calc(5cm + 90px + env(safe-area-inset-bottom))!important;
}
#profileScreen .p-identity{
 position:relative!important;
 display:flex!important;
 align-items:flex-start!important;
 justify-content:space-between!important;
 gap:12px!important;
 min-height:160px!important;
 margin:0!important;
}
#profileScreen .p-identity-info{
 position:static!important;
 flex:1 1 auto!important;
 min-width:0!important;
 padding:0!important;
 margin:0!important;
}
#profileScreen .p-identity h2{margin:0!important;padding:0!important}
#profileScreen .p-avatar-wrap{
 position:relative!important;
 display:flex!important;
 align-items:flex-start!important;
 justify-content:flex-end!important;
 flex:0 0 140px!important;
 width:140px!important;height:140px!important;
 margin:0 1cm 0 0!important;
 transform:none!important;
 inset:auto!important;
 z-index:1!important;
}
#profileScreen .p-avatar{
 position:absolute!important;inset:0!important;
 width:140px!important;height:140px!important;
}
#profileScreen .p-avatar img,
#profileScreen .p-avatar video,
#profileScreen .p-avatar span{
 width:140px!important;height:140px!important;object-fit:cover!important;
}
#profileScreen .p-more-menu{
 position:static!important;
 display:grid!important;
 flex:0 0 32px!important;
 width:32px!important;height:36px!important;
 margin:0!important;
 transform:none!important;
 z-index:3!important;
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
 activeUser=c.getUser();if(!activeUser){const auth=await c.db.auth.getUser();activeUser=auth.data?.user||null;}target=id||activeUser?.id;if(!target){location.href="../auth/";return;}root.classList.add("open");page("");status("");
 const own=target===activeUser?.id;const title=root.querySelector(".p-head-center");if(title)title.setAttribute("aria-label",own?"Your profile":"Member profile");$("pQr").hidden=!own;root.querySelector(".p-tabs").hidden=!own;
 const {data,error}=await c.db.from("profiles").select("*").eq("id",target).maybeSingle();if(error){status(error.message);return;}profile=data||{};if(!profile.avatar_url){const cachedProfile=c.getProfiles?.()?.[target];profile.avatar_url=cachedProfile?.avatar_url||(target===activeUser?.id?(c.getAvatar?.()||activeUser.user_metadata?.avatar_url||activeUser.user_metadata?.picture):null)||null;}$("pAvatar").innerHTML=avatar(profile);$("pName").textContent=profile.display_name||"WORLDSERVA member";$("pHandle").textContent=profile.username?"@"+profile.username:"";$("pBio").textContent=profile.bio||"";$("pSocials").innerHTML=[["Instagram",profile.instagram_url],["YouTube",profile.youtube_url],["TikTok",profile.tiktok_url]].filter(x=>x[1]).map(x=>'<a href="'+esc(x[1])+'" target="_blank" rel="noopener noreferrer">'+x[0]+'</a>').join("");
 const [pr,fr,fg]=await Promise.all([c.db.from("community_posts").select("*").eq("author_id",target).order("created_at",{ascending:false}).limit(100),c.db.from("community_follows").select("follower_id",{count:"exact",head:true}).eq("followed_id",target),c.db.from("community_follows").select("followed_id",{count:"exact",head:true}).eq("follower_id",target)]);
 posts=pr.data||[];$("pPosts")&&($("pPosts").textContent=posts.length);$("pFollowersN").textContent=fr.count||0;$("pFollowingN").textContent=fg.count||0;
 $("pShare").hidden=false;
 if(own){const ids=posts.map(x=>x.id);const l=ids.length?await c.db.from("community_likes").select("post_id",{count:"exact",head:true}).in("post_id",ids):{count:0};$("pLikesStatValue").textContent=l.count||0;await loadTab("grid");}
 else {if(activeUser&&profile.profile_views_enabled!==false)await c.db.from("community_profile_views").insert({profile_id:target,viewer_id:activeUser?.id});$("pGrid").innerHTML=posts.filter(x=>x.visibility==="public"||!x.visibility).map(p=>'<div class="p-tile">'+(p.media_url?(p.media_type==="video"?'<video src="'+esc(p.media_url)+'" muted playsinline></video>':'<img src="'+esc(p.media_url)+'" loading="lazy">'):'<span>'+esc((p.body||"").slice(0,100))+'</span>')+(p.media_url?'<span class="view-count">▶ '+esc(String(p.view_count??p.views??0))+'</span>':'')+'</div>').join("")||'<div class="p-empty">No public posts yet.</div>';}
}
async function memberList(kind){const col=kind==="followers"?"follower_id":"followed_id",where=kind==="followers"?"followed_id":"follower_id";const {data}=await c.db.from("community_follows").select(col).eq(where,target);const ids=(data||[]).map(x=>x[col]);const {data:ps}=ids.length?await c.db.from("profiles").select("id,display_name,username,avatar_url").in("id",ids):{data:[]};$("pList").innerHTML=(ps||[]).map(p=>'<div class="p-member">'+(p.avatar_url?'<img src="'+esc(p.avatar_url)+'">':'◉')+'<span>'+esc(p.display_name||p.username||"Member")+'</span><button data-member="'+esc(p.id)+'">View</button></div>').join("")||"<p>No members yet.</p>";$("pListTitle").textContent=kind==="followers"?"Followers":"Following";page("pListPage");}
root.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="pMoreMenu"){status("Profile menu is ready for your instructions.");return;}if(b.id==="pAvatarChange"){const input=document.createElement("input");input.type="file";input.accept="image/jpeg,image/png,image/webp";input.onchange=async()=>{const f=input.files?.[0];if(!f)return;try{status("Uploading profile picture…");const url=await c.upload(f,"avatars");const result=await c.db.from("profiles").upsert({id:activeUser.id,avatar_url:url,avatar_type:"image"},{onConflict:"id"});if(result.error)throw result.error;profile.avatar_url=url;profile.avatar_type="image";c.setAvatar?.(url);$("pAvatar").innerHTML=avatar(profile);status("Profile picture updated.");}catch(x){status("Profile picture upload failed: "+x.message);}};input.click();return;}if(b.id==="pStoryAdd"){const input=document.createElement("input");input.type="file";input.accept="image/*,video/*";input.onchange=async()=>{const f=input.files?.[0];if(!f)return;try{const url=await c.upload(f,"posts");const {error}=await c.db.from("community_posts").insert({author_id:activeUser?.id,body:"\u200B",visibility:"public",media_url:url,media_type:f.type.startsWith("video/")?"video":"image",post_kind:"story",category_slug:"tech",category_tags:["story"]});if(error)throw error;status("Story published.");await openProfile(activeUser?.id);}catch(x){status("Story upload failed: "+x.message);}};input.click();return;}if(b.id==="pBack"){if(root.querySelector(".p-sub:not([hidden])"))page("");else root.classList.remove("open");return;}if(b.hasAttribute("data-back")){page("");return;}if(b.id==="pShare"){const url=location.origin+"/community/#profile-"+target;if(navigator.share)navigator.share({title:"WORLDSERVA profile",url}).catch(()=>{});else navigator.clipboard?.writeText(url).then(()=>status("Profile link copied."));return;}if(b.id==="pQr"){const url=location.origin+"/community/#profile-"+target;$("pQrImage").src="https://api.qrserver.com/v1/create-qr-code/?size=260x260&data="+encodeURIComponent(url);page("pQrPage");return;}if(b.id==="pFollowers"||b.id==="pFollowersCount"){await memberList("followers");return;}if(b.id==="pFollowing"){await memberList("following");return;}if(b.id==="pHistory"||b.id==="pHistoryInline"){const {data}=await c.db.from("community_profile_views").select("viewer_id,viewed_at").eq("profile_id",activeUser?.id).order("viewed_at",{ascending:false}).limit(100);const ids=[...new Set((data||[]).map(x=>x.viewer_id))];const {data:ps}=ids.length?await c.db.from("profiles").select("id,display_name,username").in("id",ids):{data:[]};const map=Object.fromEntries((ps||[]).map(x=>[x.id,x]));$("pHistoryList").innerHTML=(data||[]).map(x=>'<p>'+esc(map[x.viewer_id]?.display_name||"WORLDSERVA member")+' · '+esc(new Date(x.viewed_at).toLocaleString())+'</p>').join("")||"No profile visits yet.";page("pHistoryPage");return;}if(b.dataset.tab){await loadTab(b.dataset.tab);return;}if(b.dataset.draft!==undefined){const d=drafts[Number(b.dataset.draft)];if(d){document.getElementById("postBody").value=d.body||"";document.getElementById("composer").classList.add("open");root.classList.remove("open");}return;}if(b.dataset.member){await openProfile(b.dataset.member);return;}if(b.dataset.pinPost){const ids=profile.pinned_post_ids||[];const next=ids.includes(b.dataset.pinPost)?ids.filter(x=>x!==b.dataset.pinPost):[b.dataset.pinPost,...ids].slice(0,3);const {error}=await c.db.from("profiles").update({pinned_post_ids:next}).eq("id",target);if(error)status(error.message);else{profile.pinned_post_ids=next;await loadTab(tab);}return;}if(b.dataset.openPost){location.hash=b.dataset.openPost;root.classList.remove("open");return;}});

window.WORLDSERVA_OPEN_PROFILE=openProfile;
document.addEventListener("click",e=>{const nav=e.target.closest?.("#profileNav");if(!nav)return;e.preventDefault();e.stopImmediatePropagation();const current=c.getUser?.();openProfile(current?.id).catch(err=>{root.classList.add("open");page("");status("Profile could not open: "+(err?.message||"Please try again."));});},true);const profileNav=document.getElementById("profileNav");if(profileNav){profileNav.removeAttribute("aria-disabled");profileNav.removeAttribute("tabindex");profileNav.style.pointerEvents="auto";profileNav.style.touchAction="manipulation";}
const route=location.hash.match(/^#profile-([0-9a-f-]{36})$/i);if(route)setTimeout(()=>openProfile(route[1]),300);
st.textContent += "\n/* 1 cm clear space above profile contents */\n#profileScreen>.p-main{padding-top:1cm!important}\n";

st.textContent += "\n/* Profile page edge spacing: 1 cm at top, 0.5 cm on remaining sides. */\n#profileScreen>.p-main{padding:1cm 0.5cm 90px!important}\n#profileScreen .p-grid{width:100%!important;margin:0!important}\n#profileScreen .p-tabs{margin:8px 0 0!important;padding:0!important}\n";

st.textContent += "\n/* Updated profile spacing: 3 cm top, 1 cm sides, 5 cm bottom plus nav clearance; larger profile photo. */\n#profileScreen>.p-main{padding:3cm 1cm calc(5cm + 90px + env(safe-area-inset-bottom))!important}\n#profileScreen .p-avatar-wrap{flex:0 0 112px!important;width:112px!important;height:112px!important;margin-right:12px!important;transform:translateX(-12px)!important}\n#profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:112px!important;height:112px!important}\n#profileScreen .p-story-bubble{display:none!important}\n#profileScreen .p-grid{width:100%!important;margin:0!important}\n#profileScreen .p-tabs{margin:8px 0 0!important;padding:0!important}\n";
/* Final profile layout rules — one authoritative override after legacy styles. */
st.textContent += `
#profileScreen{font-family:"Times New Roman",serif!important;background:#fff!important;color:#000!important}
#profileScreen>.p-main{box-sizing:border-box!important;padding:3cm .5cm calc(5cm + 90px + env(safe-area-inset-bottom))!important}
#profileScreen .p-identity{position:relative!important;display:block!important;min-height:170px!important}
#profileScreen .p-identity-info{width:100%!important;max-width:100%!important}
#profileScreen .p-avatar-wrap{position:absolute!important;left:calc(50% - .35cm)!important;right:auto!important;top:95px!important;flex:none!important;width:160px!important;height:160px!important;margin:0!important;transform:translate(-50%,-50%)!important;z-index:2!important}
#profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{display:block!important;width:160px!important;height:160px!important;max-width:none!important;object-fit:cover!important;object-position:center!important}
#profileScreen .p-more-menu{position:fixed!important;top:1cm!important;right:.5cm!important;left:auto!important;bottom:auto!important;z-index:1001!important;width:32px!important;height:36px!important;margin:0!important;transform:none!important}
#profileScreen .p-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:2px!important;width:100%!important;margin:0!important;background:transparent!important}
#profileScreen .p-tile{aspect-ratio:1/1!important;border:0!important;border-radius:0!important;box-shadow:none!important}
#profileScreen .p-tile>img,#profileScreen .p-tile>video{width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important}
#profileScreen .p-tabs{margin:8px 0 0!important;padding:0!important}
#profileScreen .p-identity h2,#profileScreen .p-identity-info>p,#profileScreen .p-bio,#profileScreen .p-grid,#profileScreen .p-tile{font-family:"Times New Roman",serif!important}
@media(max-width:380px){#profileScreen>.p-main{padding-left:.5cm!important;padding-right:.5cm!important}#profileScreen .p-avatar-wrap{width:140px!important;height:140px!important;left:calc(50% - .35cm)!important;top:88px!important}#profileScreen .p-avatar,#profileScreen .p-avatar img,#profileScreen .p-avatar video,#profileScreen .p-avatar span{width:140px!important;height:140px!important}}
`;
st.textContent += `
/* Exact requested avatar and three-dot positions */
#profileScreen .p-avatar-wrap{
 position:fixed!important;top:1cm!important;right:2cm!important;left:auto!important;
 width:140px!important;height:140px!important;margin:0!important;transform:none!important;
 z-index:1000!important;
}
#profileScreen .p-avatar,
#profileScreen .p-avatar img,
#profileScreen .p-avatar video,
#profileScreen .p-avatar span{
 width:140px!important;height:140px!important;object-fit:cover!important;
}
#profileScreen .p-more-menu{
 position:fixed!important;top:.5cm!important;right:.5cm!important;left:auto!important;
 bottom:auto!important;width:32px!important;height:36px!important;margin:0!important;
 transform:none!important;z-index:1002!important;
}
`;

st.textContent += `
/* Keep the profile navigation button reachable and tappable. */
.bottom{pointer-events:auto!important;z-index:1005!important}
.bottom #profileNav{pointer-events:auto!important;position:relative!important;z-index:1006!important;touch-action:manipulation!important}
#profileScreen:not(.open){display:none!important;pointer-events:none!important}
#profileScreen.open{pointer-events:auto!important}
`;

/* Final profile corrections are injected as CSS, not parsed as JavaScript. */
const finalProfileFix=document.createElement("style");
finalProfileFix.textContent=`
#profileScreen #pAvatarChange,#profileScreen #pStoryAdd{display:none!important;visibility:hidden!important;pointer-events:none!important}
#profileScreen .p-identity{position:relative!important;display:flex!important;align-items:flex-start!important;justify-content:space-between!important}
#profileScreen .p-avatar-wrap{position:relative!important;inset:auto!important;transform:none!important;flex:0 0 140px!important;width:140px!important;height:140px!important;margin:0 1cm 0 0!important}
#profileScreen .p-avatar{position:absolute!important;inset:0!important}
#profileScreen .p-more-menu{position:static!important;inset:auto!important;transform:none!important;margin:0!important}
`;
document.head.appendChild(finalProfileFix);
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
