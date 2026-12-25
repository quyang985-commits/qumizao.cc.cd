(()=>{const $=id=>document.getElementById(id);
const letters=[['A','a','🍎','Apple','苹果'],['B','b','⚽','Ball','球'],['C','c','🐱','Cat','猫'],['D','d','🐶','Dog','狗'],['E','e','🥚','Egg','鸡蛋'],['F','f','🐟','Fish','鱼'],['G','g','🍇','Grape','葡萄'],['H','h','🎩','Hat','帽子'],['I','i','🍦','Ice cream','冰淇淋'],['J','j','🧃','Juice','果汁'],['K','k','🪁','Kite','风筝'],['L','l','🦁','Lion','狮子'],['M','m','🐵','Monkey','猴子'],['N','n','👃','Nose','鼻子'],['O','o','🍊','Orange','橙子'],['P','p','🐼','Panda','熊猫'],['Q','q','👑','Queen','女王'],['R','r','🐰','Rabbit','兔子'],['S','s','☀️','Sun','太阳'],['T','t','🐯','Tiger','老虎'],['U','u','☂️','Umbrella','雨伞'],['V','v','🎻','Violin','小提琴'],['W','w','🐳','Whale','鲸鱼'],['X','x','🩻','X-ray','X光'],['Y','y','🪀','Yo-yo','悠悠球'],['Z','z','🦓','Zebra','斑马']];
const animals=[['🐱','Cat','猫'],['🐶','Dog','狗'],['🦁','Lion','狮子'],['🐼','Panda','熊猫'],['🐘','Elephant','大象'],['🐰','Rabbit','兔子'],['🐵','Monkey','猴子'],['🐯','Tiger','老虎'],['🐸','Frog','青蛙']],fruits=[['🍎','Apple','苹果'],['🍌','Banana','香蕉'],['🍊','Orange','橙子'],['🍇','Grape','葡萄'],['🍓','Strawberry','草莓'],['🍉','Watermelon','西瓜'],['🍍','Pineapple','菠萝'],['🍐','Pear','梨'],['🥭','Mango','芒果']];
let stars=0,trophies=0,learned=new Set(),currentLetter=0,items=[],qi=0,locked=false,game='animals';
const storageKey='happy-english-progress';
let day=new Date().toDateString(), roundsToday=0;
try {
  const saved=JSON.parse(localStorage.getItem(storageKey));
  if(saved){
    stars=Number(saved.stars)||0;
    trophies=Number(saved.trophies)||0;
    if(saved.day===day){
      learned=new Set(saved.words);
      roundsToday=Number(saved.roundsToday)||0;
    }
  }
} catch {}
function checkDay(){
  const today=new Date().toDateString();
  if(day!==today){day=today; learned.clear(); roundsToday=0;}
}
function speak(t){if(!('speechSynthesis'in window)){toast('浏览器暂不支持语音，请使用 Safari 或 Chrome。');return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.78;u.pitch=1.08;speechSynthesis.speak(u)}
function toast(t){$('toast').textContent=t;$('toast').classList.remove('hidden');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.add('hidden'),2200)}
function stats(){
  checkDay();
  try {
    localStorage.setItem(storageKey,JSON.stringify({day,stars,trophies,roundsToday,words:[...learned]}));
  } catch {}
  document.querySelector('.daily p').textContent=learned.size>=3 && roundsToday
    ? '今天的任务完成啦！'
    : '练习单词 '+Math.min(3,learned.size)+'/3 · 完成闯关 '+Math.min(1,roundsToday)+'/1';
  $('stars').textContent=stars;$('learned').textContent=learned.size;$('trophies').textContent=trophies}
function learn(w){checkDay();learned.add(w);stats()}function show(id){stats();window.speechSynthesis?.cancel();document.querySelectorAll('.view').forEach(v=>v.classList.toggle('hidden',v.id!==id));document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===id));if(id==='games')$('quiz').classList.add('hidden')}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>show(b.dataset.view));document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>show(b.dataset.open));
function renderLetters(){$('letter-grid').innerHTML=letters.map((l,i)=>'<button class="letter '+(i===currentLetter?'selected':'')+'" data-i="'+i+'">'+l[0]+'<small>'+l[1]+'</small></button>').join('');$('letter-grid').querySelectorAll('button').forEach(b=>b.onclick=()=>{selectLetter(+b.dataset.i);$('say').click()})}
function selectLetter(i){currentLetter=i;let l=letters[i];$('letter-card').innerHTML='<div class="glyph">'+l[0]+' '+l[1]+'</div><div class="emoji">'+l[2]+'</div><h3>'+l[3]+'</h3><p>'+l[4]+'</p><button class="primary" id="say">🔊 听字母和单词</button>';$('say').onclick=()=>{learn(l[3]);speak(l[0]+'. '+l[3]+'.')};renderLetters()}
function renderWords(id,data){$(id).innerHTML=data.map((x,i)=>'<button class="word-card" data-i="'+i+'"><div class="emoji">'+x[0]+'</div><b>'+x[1]+'</b><small>'+x[2]+'</small><div class="listen">🔊 点击听发音</div></button>').join('');$(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{let x=data[+b.dataset.i];learn(x[1]);speak(x[1]);toast(x[1]+' · '+x[2]+'，真棒！')})}
function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
function startGame(type){game=type;items=shuffle(type==='animals'?animals:type==='fruits'?fruits:type==='letters'?letters:[...animals,...fruits]).slice(0,5);qi=0;$('quiz').classList.remove('hidden');question();$('quiz').scrollIntoView({behavior:'smooth',block:'start'})}
function question(){locked=false;if(qi>=items.length){checkDay();roundsToday++;trophies++;stars+=3;stats();$('quiz').innerHTML='<div style="font-size:55px">🏆</div><h2>闯关成功！</h2><p>完成5道挑战，获得3颗星星！</p><button class="primary" id="again">再玩一次</button>';$('again').onclick=()=>startGame(game);return}
let q=items[qi],isL=game==='letters',pool=game==='animals'?animals:game==='fruits'?fruits:game==='letters'?letters:[...animals,...fruits],opts=shuffle([q,...shuffle(pool.filter(x=>x[isL?0:1]!==q[isL?0:1])).slice(0,qi<2?1:3)]);
$('quiz').innerHTML='<div style="display:flex;justify-content:space-between;font-weight:900"><span>⭐ 闯关中</span><span>'+(qi+1)+' / 5</span></div><div class="progress"><i style="width:'+(qi/5*100)+'%"></i></div><p>听听老师说的是什么？</p><button class="listen-big" id="hear" aria-label="再听一次">🔊</button><p class="sub">点击喇叭，可以再听一次</p><div class="options">'+opts.map(o=>'<button class="option" data-answer="'+(isL?o[0]:o[1])+'"><span>'+(isL?o[2]:o[0])+'</span>'+(isL?o[0]+' '+o[1]:o[2])+'</button>').join('')+'</div><div class="feedback" id="feedback" aria-live="polite"></div><button class="primary hidden" id="next">继续冒险 →</button>';
const answer=isL?q[0]:q[1];
$('hear').onclick=()=>speak(answer);
$('hear').click();
$('quiz').querySelectorAll('.option').forEach(button=>{
  button.onclick=()=>{
    if(locked)return;
    if(button.dataset.answer!==answer){
      button.disabled=true;
      $('feedback').textContent='再听一听，试试另一张吧！';
      speak(answer);
      return;
    }
    locked=true;
    button.classList.add('correct');
    stars+=2;
    learn(isL?q[3]:q[1]);
    $('feedback').textContent='🎉 找到啦！'+answer+'  ⭐ +2';
    speak('Great job!');
    $('next').classList.remove('hidden');
  };
});
$('next').onclick=()=>{if(locked){qi++;question()}};
}
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>startGame(b.dataset.game));renderLetters();selectLetter(0);renderWords('animal-grid',animals);renderWords('fruit-grid',fruits);stats();
})();