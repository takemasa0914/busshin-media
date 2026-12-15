const fs=require('fs'),{sources:S,categories:C,videos:V}=require('./catalog.cjs')
let priorities=['buddhism-and-psychology','shin-buddhism','truths','psychology','grief']
let rows=[['改稿順（案）','テーマ','記事名','本文字数（見出し含む）','公開URL','追加区分','検索語の例','YouTubeの関連回','YouTube URL','Voicy URL','参考資料','関連する記事','原稿ファイル','確認日','編集状態','追記の候補']]
for(const id of Object.values(C).flatMap(x=>x[2].split(' '))){
 const f='content/'+id+'.md'
 const [,front,body]=fs.readFileSync(f,'utf8').replace(/\r/g,'').split(/^---\n/m)
 const m=Object.fromEntries(front.trim().split('\n').map(s=>s.split(': ')))
 const url='/articles/'+id+'/'
 const p=priorities.indexOf(id)
 const note=({bridge:'仏教と心理学で問いの違いが見える、ご自身の配信での具体例',buddhism:'経典の該当箇所と、法話で使っているたとえ',shin:'本願寺派の典拠とお寺でよく聞かれる質問',worries:'読者の言葉に近い見出しと、支援が必要な場合の案内',relations:'その言葉が言いにくいときの別の例と、応答の続きを加える',psychology:'原著で確認できる範囲と、当てはまらない場面'})[m.category]
 rows.push([p<0?'順次':String(p+1),C[m.category][0],m.title,body.replace(/\s|#/g,'').length,'https://busshin.club'+url,m.edition==='2'?'第2弾・54本':m.edition?'第'+m.edition+'弾':'初回・36本',m.keywords,V[m.video][1],'https://www.youtube.com/watch?v='+V[m.video][0],'https://voicy.jp/channel/3719'+(['cross','leave','suffering'].includes(m.video)?'/543286':''),m.sources.split(' ').map(k=>S[k].filter(Boolean).join(' ')).join(' ／ '),m.related,f,m.checked||'2026-12-12','AI初稿・本人未確認',note])
}
fs.writeFileSync('記事台帳.csv','\uFEFF'+rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
