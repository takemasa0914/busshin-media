'use strict'
const $=selector=>document.querySelector(selector), $$=selector=>Array.from(document.querySelectorAll(selector))
const panel=$('dialog'),menu=$('#menu-toggle'),topics=$('#topics')
function toggleMenu(show){menu.setAttribute('aria-expanded',String(show));$('#menu').classList.toggle('open',show);if(!show)topics.open=false}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggleMenu(false);if(!topics.contains(e.target))topics.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(topics.open){topics.open=false;topics.querySelector('summary').focus()}else if($('#menu').classList.contains('open')){toggleMenu(false);menu.focus()}}})
$('#open-search').onclick=()=>{toggleMenu(false);panel.showModal();panel.querySelector('input').focus()}
$('#close-search').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel)panel.close()}
let timer
const notify=s=>{clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',2400)}
let key='busshin-saved-v1',saved=new Set()
function restore(){try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}update()}
function update(){
 $$('[data-save]').forEach(el=>{
 const yes=saved.has(el.dataset.save)
 el.setAttribute('aria-pressed',yes)
 const t=yes?'保存を解除':'記事を保存'
 el.title=t
 if(el.querySelector('span'))el.querySelector('span').textContent=yes?'保存済み':'記事を保存'
 el.setAttribute('aria-label',t+'　'+(el.closest('.card')?.querySelector('h3')?.textContent||''))
 })
 if($('#saved')){
 let n=0
 $$('.listing .card').forEach(el=>{el.hidden=!saved.has(el.dataset.slug);if(!el.hidden)n++})
 $('.listing').hidden=false;$('#none').hidden=!!n
 $('#count').textContent=n?n+'件の記事':''
 }
}
restore()
window.addEventListener('pageshow',restore)
window.addEventListener('storage',restore)
$$('[data-save]').forEach(el=>el.onclick=()=>{
 let id=el.dataset.save,old=saved.has(id)
 if(old)saved.delete(id);else saved.add(id)
 try{localStorage.setItem(key,JSON.stringify([...saved]));notify(old?'保存を解除しました':'記事を保存しました');update()}
 catch{restore();notify('ブラウザの保存設定をご確認ください')}
})
if($('#share'))$('#share').onclick=async()=>{let url=location.origin+location.pathname;try{await navigator.clipboard.writeText(url);notify('記事のリンクをコピーしました')}catch{prompt('記事のリンク',url)}}
if($('#library')){
 const box=$('#library input'),buttons=$$('[data-filter]'),cards=$$('.listing .card')
 let index=new Map(),params=new URLSearchParams(location.search),filter='all'
 function setParams(){
 const u=new URL(location.href)
 u.search='';if(box.value.trim())u.searchParams.set('q',box.value.trim())
 if(filter!=='all')u.searchParams.set('theme',filter)
 history.replaceState(null,'',u)
 }
 const kana=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
 function run(){
 const parts=kana(box.value.trim()).split(/\s+/).filter(Boolean)
 let n=0
 buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter))
 cards.forEach(el=>{const text=index.get(el.dataset.slug)||kana(el.textContent)
 el.hidden=!(filter==='all'||filter===el.dataset.category)||!parts.every(p=>text.includes(p));if(!el.hidden)n++
 })
 $('#count').textContent=(box.value.trim()?'「'+box.value.trim()+'」の検索結果　':'')+n+'件の記事'
 $('#none').hidden=n!==0
 }
 function load(){params=new URLSearchParams(location.search);box.value=(params.get('q')||'').slice(0,90);filter=buttons.some(b=>b.dataset.filter===params.get('theme'))?params.get('theme'):'all';run()}
 load()
 box.form.onsubmit=e=>{e.preventDefault();setParams();run()}
 box.addEventListener('input',()=>{setParams();run()})
 buttons.forEach(b=>b.onclick=()=>{filter=b.dataset.filter;setParams();run()})
 window.addEventListener('popstate',load)
 fetch('/search.json').then(r=>r.json()).then(ds=>{index=new Map(ds.map(a=>[a.id,kana(a.title+' '+a.word)]));run()}).catch(()=>{notify('記事名とテーマから検索します')})
}
