(function(){
var slides=[].slice.call(document.querySelectorAll('.slide')),stage=document.getElementById('stage'),bar=document.getElementById('bar');
var i=0;stage.classList.add('js');
function fit(){var portrait=window.innerHeight>window.innerWidth&&window.innerWidth<=900;if(portrait){stage.style.width='';stage.style.height='';stage.style.transform='';return;}
 var s=Math.min(window.innerWidth/1280,window.innerHeight/720);stage.style.width='1280px';stage.style.height='720px';stage.style.transform='translate(-50%,-50%) scale('+s+')';}
function show(n){i=Math.max(0,Math.min(slides.length-1,n));slides.forEach(function(s,k){s.classList.toggle('active',k===i);s.querySelector('.notes').hidden=(k!==i);});
 bar.style.width=((i+1)/slides.length*100)+'%';try{history.replaceState(null,'','#'+(i+1));}catch(e){}}
function next(){show(i+1)}function prev(){show(i-1)}
document.addEventListener('keydown',function(e){
 if(['ArrowRight','ArrowDown',' ','PageDown','Enter'].indexOf(e.key)>=0){e.preventDefault();next();}
 else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].indexOf(e.key)>=0){e.preventDefault();prev();}
 else if(e.key==='Home'){show(0)}else if(e.key==='End'){show(slides.length-1)}
 else if(e.key==='n'||e.key==='N'){document.body.classList.toggle('shownotes')}
 else if(e.key==='f'||e.key==='F'){if(document.documentElement.requestFullscreen){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();}}
});
var sx=0,sy=0,st=0,moved=false;
document.addEventListener('touchstart',function(e){var t=e.changedTouches[0];sx=t.clientX;sy=t.clientY;st=Date.now();moved=false;},{passive:true});
document.addEventListener('touchmove',function(e){var t=e.changedTouches[0];if(Math.abs(t.clientX-sx)>12||Math.abs(t.clientY-sy)>12)moved=true;},{passive:true});
document.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){dx<0?next():prev();return;}
 if(!moved&&Date.now()-st<400){(t.clientX<window.innerWidth*0.28)?prev():next();}
},{passive:true});
document.addEventListener('click',function(e){ if(window.matchMedia('(pointer:coarse)').matches)return; (e.clientX<window.innerWidth*0.28)?prev():next();});
window.addEventListener('resize',fit);window.addEventListener('orientationchange',fit);
var h=parseInt((location.hash||'').replace('#',''),10);fit();show(isNaN(h)?0:h-1);
window.slideShow=show;
})();
