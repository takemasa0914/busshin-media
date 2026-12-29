const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {categories:C, videos:V, sources:S}=require('./catalog.cjs')
const origin='https://busshin.club', live=process.argv.includes('--publish')&&(!process.env.VERCEL_ENV||process.env.VERCEL_ENV==='production'), base='public'
const Y='https://www.youtube.com/@shinbuddhism',R='https://voicy.jp/channel/3719',E=R+'/543286',name='武田正文の仏心チャンネル'
const external=' target="_blank" rel="noopener noreferrer"', title='仏教と心理学で、こころをひもとく。', desc='浄土真宗の僧侶・臨床心理士の武田正文と、日々の悩みや生き方を考える読みもの。仏教と心理学の基礎から、人間関係、法事、家族との別れまで。YouTubeとVoicyでもお届けします。'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), words=s=>s.trim().split(/\s+/), day=s=>s.replaceAll('-','.')
function write(file,s){let p=path.join(base,file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)}
fs.mkdirSync(base,{recursive:true})
fs.cpSync('assets',base+'/assets',{recursive:true})
// スライドは発表用。サイトマップ・記事一覧・検索には登録しない。
fs.rmSync(base+'/slides',{recursive:true,force:true})
if(fs.existsSync('slides'))fs.cpSync('slides',base+'/slides',{recursive:true})
const A={},slugs=Object.values(C).flatMap(c=>words(c[2])),data=[]
for(const f of fs.readdirSync('content').filter(f=>f.endsWith('.md'))){
 const id=f.slice(0,-3)
 const [,header,body]=fs.readFileSync(`content/${f}`,'utf8').replace(/\r/g,'').split(/^---\n/m)
 const a=Object.fromEntries(header.trim().split('\n').map(l=>[l.split(': ')[0],l.slice(l.indexOf(': ')+2)]))
 assert(C[a.category]&&V[a.video]&&words(C[a.category][2]).includes(id),id)
 assert(words(a.sources).every(k=>S[k])&&fs.existsSync('assets/'+a.image+'.webp'),id)
 A[id]={...a,id,path:'/articles/'+id+'/',lead:body.trim().split('\n')[0],len:body.replace(/\s|#/g,'').length,body:body.trim().split(/\n+/),cat:C[a.category][0]}
}
assert.equal(slugs.length,Object.keys(A).length);assert.equal(new Set(slugs).size,slugs.length)
for(const k of slugs){
 const a=A[k];assert(words(a.related).every(id=>A[id]&&id!==k),k);assert.equal(new Set(words(a.related)).size,3,k);assert(/^[\w-]{11}$/.test(V[a.video][0]),k)
 data.push({id:k,c:a.category,word:a.cat+' '+a.keywords+' '+a.body.join(' '),title:a.title})
}
write('search.json',JSON.stringify(data))
const lotus=`<svg aria-hidden="true" viewBox="0 0 66 52" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M33 42C21 32 18 20 33 3c15 17 12 29 0 39ZM33 42C16 40 9 27 9 12c6 1 10 3 14 6M33 42C50 40 57 27 57 12c-6 1-10 3-14 6M12 27 2 24c4 15 14 25 31 18 17 7 27-3 31-18l-10 3M22 47q11 5 22 0"/><path stroke-width="1.35" d="M33 42Q25 34 19 25m14 17q8-8 14-17M33 17v25"/></svg>`
write('favicon.svg',lotus.replace('aria-hidden="true"','xmlns="http://www.w3.org/2000/svg"').replace('currentColor','#136454'))
const icon=(x,sz=20)=>`<svg aria-hidden="true" width="${sz}" height="${sz}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${x}</svg>`
const arrow=icon('<path d="M3 12h17m-6-6 6 6-6 6"/>'),up=icon('<path d="M5 19 19 5M6 5h13v13"/>',15),search=icon('<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5.2 5.2"/>',23),book=icon('<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5Z"/>',22),chev=icon('<path d="m6 9 6 6 6-6"/>',15),bars=icon('<path d="M2 6h20M2 12h20M2 18h20"/>',24),close=icon('<path d="m5 5 14 14M19 5 5 19"/>',23)
const yt='<svg class="yt" width="25" height="19" viewBox="0 0 28 20" aria-hidden="true"><rect x="0" y="0" width="28" height="20" rx="6" fill="#E63428"/><path d="M11 5.4 19.5 10 11 14.6Z" fill="white"/></svg>',vo=icon('<g stroke="#ef751e" stroke-width="2.7"><path d="M2 10v4m5-8v12m5-15v18m5-14v10m5-8v6"/></g>',24)
const logo=`<a class="logo" href="/" aria-label="${name} ホーム">${lotus}<span><small>武田正文の</small>仏心チャンネル</span></a>`
const mediaLinks=`<a class="media-link" href="${Y}" ${external}>${yt}YouTube</a><a class="media-link" href="${R}" ${external}>${vo}Voicy</a>`
const catLinks=Object.entries(C).map(([k,v])=>`<a href="/topics/${k}/">${v[0]}</a>`).join('')
const nav=`<a href="/articles/">記事一覧</a><details id="topics"><summary>テーマから探す ${chev}</summary><div>${catLinks}</div></details><a href="/watch/">動画・音声</a><a href="/about/">武田正文について</a>`
const header=`<a class="skip" href="#main">本文へ</a><header><div class="headwrap">${logo}<nav id="menu" aria-label="メイン">${nav}<div class="mobile-links">${mediaLinks}<a href="/saved/">保存した記事</a></div></nav><div class="tools">${mediaLinks}<a class="ic" title="保存した記事" aria-label="保存した記事" href="/saved/">${book}</a><button class="ic" aria-label="記事を検索" id="open-search">${search}</button><button class="ic" aria-label="メニュー" aria-expanded="false" aria-controls="menu" id="menu-toggle">${bars}${close}</button></div></div></header>`
const footer=`<footer><div class="wrap"><div>${logo}<div class="footlinks">${mediaLinks}</div></div><div>${catLinks}</div><div><a href="/articles/">記事一覧</a><a href="/watch/">動画・音声</a><a href="/saved/">保存した記事</a><a href="/about/">武田正文について</a><a href="/about/#policy">編集方針・プライバシー</a><a href="https://kozen.or.jp/" ${external}>高善寺 ${up}</a></div><small>© ${name}</small></div></footer>`
function input(q=''){return `<form role="search" class="find" action="/articles/"><input aria-label="キーワードを入力" type="search" name="q" placeholder="キーワードで記事を探す" maxlength="90" value="${q}"><button aria-label="検索する" type="submit">${search}</button></form>`}
const hot=['不安','執着','人間関係','浄土真宗']
const tags=`<div class="tags">${hot.map(x=>`<a href="/articles/?q=${encodeURIComponent(x)}"><i>#</i>${x}</a>`).join('')}</div>`
const dialog=`<dialog aria-label="記事を検索"><button aria-label="閉じる" id="close-search">${close}</button><h2>記事を探す</h2>${input()}${tags}</dialog><div role="status" id="toast"></div>`
const media=`<div class="channels"><a href="${Y}" ${external}>${yt}<span><small>YouTubeで見る</small>武田正文の仏心チャンネル</span>${up}</a><a href="${R}" ${external}>${vo}<span><small>Voicyで聴く</small>仏心ラジオ【仏教×心理学】</span>${up}</a></div>`
const pages=[]
function page(url,t,d,body,options={}){
 const {a,crumbs=[],skip=false}=options,h=t+(url==='/'?'':' ｜ ')+name,canon=origin+url,img=origin+'/assets/share.jpg'
 const schema=[{'@type':'WebSite',name,url:origin+'/',inLanguage:'ja'}]
 if(crumbs.length)schema.push({'@type':'BreadcrumbList',itemListElement:[['ホーム','/'],...crumbs].map(([item,u],i)=>({'@type':'ListItem',position:i+1,name:item,item:origin+u}))})
 if(a)schema.push({'@type':'Article',headline:a.title,description:d,image:[origin+'/assets/'+a.image+'.webp',img],inLanguage:'ja',datePublished:a.published,dateModified:a.updated,mainEntityOfPage:canon,author:{'@type':'Organization',name:'仏心チャンネル',url:origin+'/about/'},articleSection:a.cat,citation:words(a.sources).map(x=>S[x][1]).filter(Boolean)})
 const html=`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(h)}</title><meta name="description" content="${escape(d)}"><meta name="robots" content="${live&&!skip?'index,follow,max-image-preview:large':'noindex,follow'}"><link rel="canonical" href="${canon}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/site.css"><meta name="theme-color" content="#fbfaf5"><meta property="og:title" content="${escape(h)}"><meta property="og:type" content="${a?'article':'website'}"><meta property="og:description" content="${escape(d)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="ja_JP"><meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':schema}).replaceAll('<','\\u003c')}</script><script defer src="/assets/site.js"></script></head><body>${header}<main id="main">${body}</main>${footer}${dialog}</body></html>`
 write(url==='/'?'index.html':url==='/404.html'?'404.html':url.slice(1)+'index.html',html)
 if(!skip)pages.push([canon,a?.updated])
}
function mark(a){return `<button type="button" class="mark" data-save="${a.id}" aria-label="記事を保存　${escape(a.title)}" aria-pressed="false">${book}</button>`}
function card(id,lazy=true){
 const a=A[id];return `<article class="card" data-slug="${id}" data-category="${a.category}"><a href="${a.path}"><div class="picture"><img src="/assets/${a.image}.webp" width="508" height="337" alt="" ${lazy?'loading="lazy"':''}></div><div class="meta"><span>${a.cat}</span><time datetime="${a.published}">${day(a.published)}</time></div><h3>${escape(a.title)}</h3></a>${mark(a)}</article>`
}
const section=(label,href='',action='')=>`<div class="section-head"><h2>${lotus}${label}</h2>${href?`<a class="more" href="${href}">${action} ${arrow}</a>`:''}</div>`
const crumb=(...l)=>`<nav class="crumb" aria-label="パンくず"><a href="/">ホーム</a>${l.map(([t,u])=>`<span>›</span>${u?`<a href="${u}">${t}</a>`:`<b>${t}</b>`}`).join('')}</nav>`
const feature=['buddhism-and-psychology','positive','old-stories','mindfulness']
page('/','仏教と心理学を日々の暮らしに ｜ ',desc,`<section class="hero"><img alt="" src="/assets/lotus.webp" width="2172" height="724" fetchpriority="high"><div class="wrap"><div class="hero-inner"><h1>仏教と心理学で、<br>こころをひもとく。</h1><p>僧侶・臨床心理士の武田正文と考える、<br class="narrow">日々の悩みと生き方。</p>${input()}${tags}</div></div></section><div class="wrap"><section class="feature">${section('おすすめの記事','/articles/','記事一覧へ')}<div class="grid front">${feature.map(k=>card(k,false)).join('')}</div></section><section class="home-topics" id="themes">${section('テーマから探す')}<div class="tiles">${Object.entries(C).map(([id,[t,d,order,i]])=>`<a href="/topics/${id}/"><img src="/assets/${i}.webp" alt="" width="82" height="82" loading="lazy"><span><b>${t}</b><small>${words(order).length}本の記事</small></span>${arrow}</a>`).join('')}</div></section><section class="strip">${section('動画で見る、声で聴く','/watch/','配信一覧へ')}${media}</section><section class="profile"><div>${lotus}</div><div><small>高善寺住職・臨床心理士・公認心理師</small><h2>武田 正文</h2><p>島根県邑南町のお寺から、仏教と心理学を手がかりに、暮らしのなかで出会う問いをお届けしています。</p><a class="more" href="/about/">プロフィールを読む ${arrow}</a></div></section></div>`)
const picks=words('mindfulness pet-loss old-stories rumination eight-sufferings incense buddhism-and-psychology positive empathy hoonko difficult buddha')
const byTheme=Object.values(C).map(c=>words(c[2]).filter(k=>!picks.includes(k)))
const all=[...picks.filter(k=>A[k]),...Array.from({length:Math.max(...byTheme.map(g=>g.length))},(_,i)=>byTheme.map(g=>g[i]).filter(Boolean)).flat()]
assert.equal(new Set(all).size,slugs.length)
for(const saved of [false,true]){
 const t=saved?'保存した記事':'記事一覧',url=saved?'/saved/':'/articles/',d=saved?'このブラウザで保存した記事を読めます。':'仏教と心理学、心の悩み、人間関係、浄土真宗などの読みものを、テーマや気になる言葉から探せます。'
 page(url,t,d,`<div class="wrap inner" id="${saved?'saved':'library'}">${crumb([t])}<h1>${t}</h1>${saved?`<p>${d}</p>`:input()+`<div class="filters"><button data-filter="all" aria-pressed="true">すべて</button>${Object.entries(C).map(([id,c])=>`<button data-filter="${id}" aria-pressed="false">${c[0]}</button>`).join('')}</div>`}<p id="count" aria-live="polite">${saved?'':all.length+'件の記事'}</p><div class="grid listing" ${saved?'hidden':''}>${all.map(k=>card(k)).join('')}</div><div id="none" hidden><p>${saved?'保存した記事はまだありません。記事のしおりマークから保存できます。':'該当する記事が見つかりません。短い言葉でもう一度お試しください。'}</p><a class="cta" href="/articles/">すべての記事を見る ${arrow}</a></div></div>`,{skip:saved,crumbs:[[t,url]]})
}
for(const [id,[t,d,list,i]] of Object.entries(C)){
 let url='/topics/'+id+'/'
 page(url,t+'の記事',d,`<div class="wrap inner">${crumb(['記事一覧','/articles/'],[t])}<div class="topic-title"><h1>${t}</h1><p>${d}</p></div><div class="grid three">${words(list).map(k=>card(k)).join('')}</div><div class="neighbours">${catLinks}</div></div>`,{crumbs:[['記事一覧','/articles/'],[t,url]]})
}
function ytCard(key,related=false){
 let [id,t]=V[key]
 return `<a class="episode" href="https://www.youtube.com/watch?v=${id}" ${external}>${yt}<span><small>${related?'関連動画をYouTubeで見る':'YouTubeで見る'}</small>${escape(t)}</span>${up}</a>`
}
function radio(key){
 const pick=['cross','leave','suffering'].includes(key)
 return `<a class="episode" href="${pick?E:R}" ${external}>${vo}<span><small>Voicyで聴く</small>${pick?'ブッダは偉大なカウンセラー':'仏心ラジオの放送一覧'}</span>${up}</a>`
}
for(const id of slugs){
 let a=A[id],caturl='/topics/'+a.category+'/',heads=a.body.filter(x=>x.startsWith('## ')).map(x=>escape(x.slice(3))),nu=0
 const blocks=a.body.slice(1).map(p=>p.startsWith('## ')?`<h2 id="s${++nu}">${escape(p.slice(3))}</h2>`:`<p>${escape(p)}</p>`).join('')
 page(a.path,a.title,a.lead,`<div class="wrap inner read">${crumb(['記事一覧','/articles/'],[a.cat,caturl],['記事'])}<article class="essay"><div class="eyebrow"><a href="${caturl}">${a.cat}</a><time datetime="${a.updated}">${day(a.updated)}</time>${mark(a)}</div><h1>${escape(a.title)}</h1><div class="by">仏心チャンネル　<a href="/about/#policy">編集方針</a></div><p class="lead">${escape(a.lead)}</p><img class="cover" width="508" height="337" src="/assets/${a.image}.webp" alt=""><details class="toc" open><summary>この記事の目次 ${chev}</summary>${heads.map((s,i)=>`<a href="#s${i+1}">${s}</a>`).join('')}</details><div class="prose">${blocks}</div><aside class="after"><h2>武田正文の話を聴く</h2>${ytCard(a.video,true)}${radio(a.video)}</aside><aside class="refs"><h2>参考資料・関連する読みもの</h2><ul>${words(a.sources).map(k=>{const [label,url]=S[k];return `<li>${url?`<a href="${escape(url)}" ${external}>${label} ${up}</a>`:label}</li>`}).join('')}</ul><small>資料確認日　${day(a.checked||"2026-12-12")}</small></aside><div class="end"><button data-save="${id}" class="saveText" aria-pressed="false">${book}<span>記事を保存</span></button><button id="share">リンクをコピー ${up}</button></div></article><section class="related">${section('あわせて読みたい')}<div class="grid three">${words(a.related).map(k=>card(k)).join('')}</div></section></div>`,{a,crumbs:[['記事一覧','/articles/'],[a.cat,caturl],[a.title,a.path]]})
}
const videoThemes=Object.fromEntries(Object.keys(C).map(k=>[k,[]]))
const themeOverrides={letting:'buddhism',memorial:'shin',self:'worries',thinking:'psychology',leave:'worries',suffering:'worries',YxQagDYkaeE:'bridge',EzuuUw3sw6M:'worries',owNg7oAFYI8:'worries',JLXNipMp_LA:'relations','Egg-4A3Zm7k':'buddhism',CueZXcHqEXM:'relations',xPjqt1j5tVQ:'bridge',P6c5KkAdG6E:'shin',sgmJhz6ZqDs:'worries'}
for(const key of Object.keys(V)){const theme=themeOverrides[key]||A[slugs.find(id=>A[id].video===key)]?.category||'bridge';videoThemes[theme].push(key)}
const videoNav=`<nav class="neighbours" aria-label="動画・音声のテーマ">${Object.keys(C).map(k=>`<a href="#video-${k}">${C[k][0]}</a>`).join('')}<a href="#voicy">仏心ラジオ</a></nav>`
const videoGroups=Object.entries(videoThemes).map(([k,keys])=>`<section id="video-${k}" class="broadcast">${section(C[k][0],'/topics/'+k+'/','記事を読む')}<div>${keys.map(key=>ytCard(key)).join('')}</div></section>`).join('')
page('/watch/','動画・音声','武田正文の仏心チャンネルと仏心ラジオ。仏教の話や、日々の悩みを考える配信を集めました。',`<div class="wrap inner">${crumb(['動画・音声'])}<h1>動画・音声</h1>${media}${videoNav}${videoGroups}<section id="voicy" class="broadcast">${section('仏心ラジオ')}<div>${radio('cross')}${radio('ai')}</div></section></div>`,{crumbs:[['動画・音声','/watch/']]})
page('/about/','武田正文について','島根県邑南町の浄土真宗本願寺派・高善寺住職、臨床心理士・公認心理師の武田正文と、仏心チャンネルの編集方針を紹介します。',`<div class="wrap inner">${crumb(['武田正文について'])}<article class="essay about"><h1>武田 正文<small>たけだ まさふみ</small></h1><p class="lead">浄土真宗本願寺派 高善寺住職<br>臨床心理士・公認心理師</p><div class="prose"><p>島根県邑南町のお寺で住職を務めながら、学校や企業で心理支援に携わる。2019年の大晦日にYouTube「武田正文の仏心チャンネル」を開設。Voicy「仏心ラジオ」でも、仏教と心理学から日々の問いを考える。著書に『しなやかな自分をつくる』（金風舎）。</p><p><a href="https://kozen.or.jp/greeting/" ${external}>高善寺の住職あいさつ ${up}</a>　<a href="${S.ritual[1]}" ${external}>日本心理学会への寄稿 ${up}</a></p></div>${media}<div class="prose"><h2>仏心チャンネルの勉強部屋</h2><p>お寺に行く機会が少ない方も、初めて心理学の本を開く方も、気になる一言から学べる場所を。以前のブログで始まった「勉強部屋」を、読む・見る・聴くの三つの入口に広げました。</p><p><a href="/articles/buddhism-and-psychology/">仏教と心理学の共通点と違い</a>から、学びを始めてみませんか。</p><h2 id="policy">編集方針</h2><p>本サイトの解説記事は、公開資料と武田正文の発信を手がかりに、生成AIを用いて構成・執筆したものです。武田正文本人の書き下ろしや、個別に監修を終えた原稿とは区別しています。本人の語りは、各記事からご案内する動画・音声や署名のある寄稿でお楽しみください。</p><p>仏教一般の解説と、浄土真宗本願寺派での受けとめ方を区別します。会話や生活場面は理解のための例で、実際の相談記録ではありません。参考資料には各記事の背景を学べる文献も含みます。</p><p>心理学の記事は一般的な学びを目的としています。個別の診断や治療に代わるものではありません。生活に支障がある場合は、医療機関や相談窓口をご利用ください。<a href="https://kokoro.mhlw.go.jp/" ${external}>厚生労働省「こころの耳」${up}</a></p><h2>プライバシーとお問い合わせ</h2><p>しおりはお使いのブラウザの中に保存されます。検索語は検索結果のURLに含まれ、ブラウザの履歴やサーバーのアクセス記録に残る場合があります。個人情報は入力しないでください。外部サービスはリンクを開いた後に各社の規約が適用されます。</p><p>記事に関するご連絡は、記事名を添えて<a href="https://kozen.or.jp/" ${external}>高善寺の公式サイト ${up}</a>からお願いします。</p></div></article></div>`,{crumbs:[['武田正文について','/about/']]})
page('/404.html','ページが見つかりません','記事一覧からお探しください。',`<div class="wrap inner"><h1>ページが見つかりません</h1><a class="cta" href="/articles/">記事一覧へ ${arrow}</a></div>`,{skip:true})
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(([u,d])=>`<url><loc>${u}</loc>${d?`<lastmod>${d}</lastmod>`:''}</url>`).join('\n')+'</urlset>')
write('robots.txt','User-agent: *\nAllow: /\n'+(live?'Sitemap: '+origin+'/sitemap.xml\n':''))
console.log(`${slugs.length} articles / ${slugs.reduce((n,k)=>n+A[k].len,0)} chars / ${pages.length} URLs, index: ${live}`)
