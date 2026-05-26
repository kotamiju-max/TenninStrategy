const SCHEMA = [
  {title:'人格・メンタル', items:[
    ['愛想','良い','悪い'],['性格','良さげ','感じ悪い'],['声出し','あり','なし'],['ガッツポーズ','あり','なし'],['礼儀','正しい','無礼'],['態度変化','リードで強気','劣勢で荒れる','淡々としている'],['評価モード誘発','してくる','してこない']
  ]},
  {title:'プレー全般', items:[
    ['プレースタイル','オールラウンダー','ベースライナー','ネットプレーヤー','前に入る速攻型','カウンター型'],['プレー強度','バコラー','シコラー','ミックス型'],['攻撃パターン','自分から攻める','前に入って攻める','反撃が得意'],['守りパターン','しっかり守る','守らず攻めてくる','ロブで逃げる'],['スピン量','多い','少ない'],['スライス','使う','使わない'],['テンポ','速い','遅い','緩急がある'],['フットワーク（脚力）','速い','遅い'],['パッシングショット','上手い','下手']
  ]},
  {title:'フォア', items:[
    ['フォアハンド','ミス多い','ミスらない'],['フォアハンドの得意コース','ストレート','クロス','逆クロス'],['フォアハンドの苦手コース','ストレート','クロス','逆クロス','高い球','低い球'],['フォアハンドの弾道','高い','低い'],['フォアを狙われた時','強い','浅くなる','ミスる']
  ]},
  {title:'バック', items:[
    ['バックハンド','ミス多い','ミスらない'],['バックハンドの得意コース','ストレート','クロス','逆クロス'],['バックハンドの苦手コース','ストレート','クロス','逆クロス','高い球','低い球'],['バックハンドの弾道','高い','低い'],['バックを狙われた時','強い','浅くなる','ミスる']
  ]},
  {title:'ネット際', items:[
    ['ボレーの強度','決めるボレー','タッチボレー','不安定'],['スマッシュの強度','強い','弱い'],['ドロップショット','使う','少ない'],['前に出された時','強い','弱い','迷う']
  ]},
  {title:'サービス', items:[
    ['ファーストサービス','フラット系','スピン系','スライス系'],['セカンドサービス','フラット系','スピン系','スライス系','弱い'],['デュースコート1stのコース','ワイド','センター','ボディ'],['デュースコート2ndのコース','ワイド','センター','ボディ'],['アドコート1stのコース','ワイド','センター','ボディ'],['アドコート2ndのコース','ワイド','センター','ボディ'],['2ndを叩かれた時','強い','弱い','ダブルフォルト増える']
  ]},
  {title:'こちらが効いた攻め', items:[
    ['効いた配球','バック深め','フォア深め','左右振り','前後振り','高い弾道','低いスライス'],['浅くなりやすい場面','走らせた後','高い球の後','低い球の後','2ndサーブ後','長いラリー後'],['嫌がった展開','長いラリー','早いテンポ','ネットプレー','ロブ','ドロップ']
  ]}
];
const $=id=>document.getElementById(id);
const key='tennis-opponent-analyzer-v2';
const oldKey='tennis-opponent-analyzer-v1';
let profiles=JSON.parse(localStorage.getItem(key)||localStorage.getItem(oldKey)||'[]');
let currentId=null;
const defaultProfile=()=>({id:crypto.randomUUID(),playerName:'',matchDate:new Date().toISOString().slice(0,10),eventName:'',answers:{},notes:'',plan:'',updatedAt:Date.now()});
function saveStore(){localStorage.setItem(key,JSON.stringify(profiles));renderList();}
function renderSections(){const root=$('sections');root.innerHTML='';SCHEMA.forEach(sec=>{const box=document.createElement('section');box.className='section';box.innerHTML=`<h2>${sec.title}</h2><div class="grid"></div>`;const grid=box.querySelector('.grid');sec.items.forEach(item=>{const q=document.createElement('div');q.className='question';q.innerHTML=`<div class="question-title">${item[0]}</div><div class="chips"></div>`;const chips=q.querySelector('.chips');item.slice(1).forEach(opt=>{const c=document.createElement('button');c.type='button';c.className='chip';c.textContent=opt;c.onclick=()=>selectChip(item[0],opt);chips.appendChild(c)});grid.appendChild(q)});root.appendChild(box)});}
function current(){return profiles.find(p=>p.id===currentId)}
function loadProfile(id){currentId=id;const p=current();$('playerName').value=p.playerName||'';$('matchDate').value=p.matchDate||'';$('eventName').value=p.eventName||'';$('notes').value=p.notes||'';$('plan').value=p.plan||'';syncChips();analyze();renderList();}
function newProfile(){profiles.unshift(defaultProfile());currentId=profiles[0].id;saveStore();loadProfile(currentId);$('playerName').focus();}
function selectChip(q,opt){const p=current();p.answers[q]=p.answers[q]===opt?'':opt;p.updatedAt=Date.now();syncChips();analyze();saveStore();}
function syncChips(){const p=current();document.querySelectorAll('.question').forEach(q=>{const title=q.querySelector('.question-title').textContent;q.querySelectorAll('.chip').forEach(c=>c.classList.toggle('selected',p.answers[title]===c.textContent));});}
function collect(){const p=current();p.playerName=$('playerName').value.trim();p.matchDate=$('matchDate').value;p.eventName=$('eventName').value.trim();p.notes=$('notes').value;p.plan=$('plan').value;p.updatedAt=Date.now();return p;}
function has(a,...vals){return vals.some(v=>Object.values(a).includes(v));}
function score(p){const a=p.answers;let attack=0,defense=0,mental=0,target=0;['バコラー','自分から攻める','前に入って攻める','守らず攻めてくる','フラット系','速い','ミスらない','決めるボレー','強い','前に入る速攻型'].forEach(v=>has(a,v)&&(attack+=1));['シコラー','しっかり守る','多い','使う','反撃が得意','ロブで逃げる','ミスらない','上手い','カウンター型'].forEach(v=>has(a,v)&&(defense+=1));['声出し','ガッツポーズ'].forEach(q=>{a[q]==='あり'&&(mental+=1)});['感じ悪い','無礼','してくる','劣勢で荒れる','リードで強気'].forEach(v=>has(a,v)&&(mental+=1));['ミス多い','遅い','下手','弱い','少ない','使わない','浅くなる','ミスる','不安定','迷う','ダブルフォルト増える'].forEach(v=>has(a,v)&&(target+=1));return{attack,defense,mental,target};}
function classify(p){const a=p.answers;const pts={'シコラー型':0,'前に入る速攻型':0,'カウンター型':0,'評価モード誘発型':0,'バコラー型':0,'オールラウンダー型':0};
  if(a['プレー強度']==='シコラー')pts['シコラー型']+=4;if(a['守りパターン']==='しっかり守る')pts['シコラー型']+=2;if(a['スピン量']==='多い')pts['シコラー型']++;if(a['守りパターン']==='ロブで逃げる')pts['シコラー型']+=2;if(a['テンポ']==='遅い')pts['シコラー型']++;
  if(a['プレースタイル']==='前に入る速攻型'||a['攻撃パターン']==='前に入って攻める')pts['前に入る速攻型']+=4;if(a['プレースタイル']==='ネットプレーヤー')pts['前に入る速攻型']+=2;if(a['テンポ']==='速い')pts['前に入る速攻型']++;if(a['ボレーの強度']==='決めるボレー')pts['前に入る速攻型']++;
  if(a['プレースタイル']==='カウンター型'||a['攻撃パターン']==='反撃が得意')pts['カウンター型']+=4;if(a['パッシングショット']==='上手い')pts['カウンター型']+=2;if(a['テンポ']==='緩急がある')pts['カウンター型']++;if(a['守りパターン']==='しっかり守る')pts['カウンター型']++;
  if(a['評価モード誘発']==='してくる')pts['評価モード誘発型']+=4;if(a['声出し']==='あり')pts['評価モード誘発型']++;if(a['ガッツポーズ']==='あり')pts['評価モード誘発型']++;if(a['性格']==='感じ悪い'||a['礼儀']==='無礼')pts['評価モード誘発型']+=2;if(a['態度変化']==='リードで強気'||a['態度変化']==='劣勢で荒れる')pts['評価モード誘発型']++;
  if(a['プレー強度']==='バコラー')pts['バコラー型']+=4;if(a['攻撃パターン']==='自分から攻める')pts['バコラー型']+=2;if(a['守りパターン']==='守らず攻めてくる')pts['バコラー型']+=2;if(a['スピン量']==='少ない')pts['バコラー型']++;
  if(a['プレースタイル']==='オールラウンダー'||a['プレー強度']==='ミックス型')pts['オールラウンダー型']+=3;if(a['スライス']==='使う'&&a['ドロップショット']==='使う')pts['オールラウンダー型']++;
  const ranked=Object.entries(pts).sort((a,b)=>b[1]-a[1]);return ranked[0][1]===0?'未分類':ranked[0][0];}
function weakCourses(a){const arr=[];if(a['フォアハンド']==='ミス多い'||a['フォアを狙われた時']==='浅くなる'||a['フォアを狙われた時']==='ミスる')arr.push('フォア深め');if(a['フォアハンドの苦手コース'])arr.push('フォア '+a['フォアハンドの苦手コース']);if(a['バックハンド']==='ミス多い'||a['バックを狙われた時']==='浅くなる'||a['バックを狙われた時']==='ミスる')arr.push('バック深め');if(a['バックハンドの苦手コース'])arr.push('バック '+a['バックハンドの苦手コース']);if(a['フットワーク（脚力）']==='遅い')arr.push('前後の揺さぶり');if(a['前に出された時']==='弱い'||a['前に出された時']==='迷う')arr.push('短く落として前へ出させる');if(a['スマッシュの強度']==='弱い')arr.push('ロブ');return [...new Set(arr)].slice(0,8);}
function winPath(p){const a=p.answers;const type=classify(p);const w=weakCourses(a);const lines=[];if(type==='シコラー型')lines.push('焦って決めに行かず、深さで下げる → 角度で走らせる → 浅くなった球だけ前で処理。');if(type==='前に入る速攻型')lines.push('先に前へ入らせない。深いセンター/足元/低いスライスで打点を低くし、ネット前では一発で抜かず沈める。');if(type==='カウンター型')lines.push('強打をぶつけすぎない。7割の深球と高低差で反撃のタイミングを消し、最後だけコースを広げる。');if(type==='評価モード誘発型')lines.push('相手の態度に反応しない。ポイント間は呼吸を整え、観察対象として処理する。勝負はボールだけ。');if(type==='バコラー型')lines.push('同じテンポの打ち合いを避ける。深い中ロブ、低い球、ボディ狙いで気持ちよく振らせない。');if(w.length)lines.push('主ターゲット：'+w.slice(0,4).join('、')+'。');if(a['セカンドサービス']==='弱い'||a['2ndを叩かれた時']==='弱い'||a['2ndを叩かれた時']==='ダブルフォルト増える')lines.push('リターンゲームは2ndで前に入り、まず深く返してプレッシャーを固定。');if(!lines.length)lines.push('。');return lines.join('\n');}
function danger(p){const a=p.answers;const lines=[];if(classify(p)==='評価モード誘発型')lines.push('相手の声・態度・ガッツポーズに反応して、こちらが「分からせたい」モードに入る危険。');if(a['プレー強度']==='シコラー')lines.push('長いラリーで先に焦り、浅い決め急ぎを打つ危険。');if(a['攻撃パターン']==='反撃が得意')lines.push('甘い攻撃球をカウンターされる危険。決め球の前にもう1球崩す。');if(a['ドロップショット']==='使う')lines.push('後ろに下げられた直後のドロップ警戒。');if(a['プレースタイル']==='ネットプレーヤー'||a['攻撃パターン']==='前に入って攻める')lines.push('浅く返すと一気に前を取られる。中途半端なスライスは注意。');if(a['ファーストサービス']==='スライス系'||a['デュースコート1stのコース']==='ワイド'||a['アドコート1stのコース']==='ワイド')lines.push('ワイドサーブで外に出される展開に注意。返球は無理に狭いクロスへ打たず、深くセンターでも可。');return lines.length?lines.join('\n'):'大きな危険パターンは未検出。情報追加で精度が上がります。';}
function serveMap(a){return [
 ['デュース1st',a['デュースコート1stのコース']||'未入力'],['デュース2nd',a['デュースコート2ndのコース']||'未入力'],['アド1st',a['アドコート1stのコース']||'未入力'],['アド2nd',a['アドコート2ndのコース']||'未入力']
];}
function advice(p){const a=p.answers;const s=score(p);const type=classify(p);const weak=weakCourses(a);const serve=serveMap(a).map(x=>`${x[0]}：${x[1]}`).join('／');const lines=[];lines.push(`■タイプ自動分類：${type}`);lines.push(`■全体像：攻撃圧${s.attack}／守備粘度${s.defense}／メンタル圧${s.mental}／狙い目${s.target}`);lines.push(`■苦手コース候補：${weak.length?weak.join('、'):'未検出'}`);lines.push(`■サーブ傾向：${serve}`);lines.push('\n■この相手への勝ち筋');lines.push(winPath(p));lines.push('\n■危険パターン警告');lines.push(danger(p));lines.push('\n■プレー方針：相手の特徴を観察し、効果のあるパターンを落ち着いて選択する。。');return lines.join('\n');}
function renderCoachCards(p){const s=score(p), a=p.answers; $('attackScore').textContent=s.attack;$('defenseScore').textContent=s.defense;$('mentalScore').textContent=s.mental;$('targetScore').textContent=s.target;const type=classify(p);const weak=weakCourses(a);$('autoType').textContent=type;$('weakCourses').textContent=weak.length?weak.join(' / '):'未検出';$('winPath').textContent=winPath(p);$('dangerAlert').textContent=danger(p);const map=$('serveHeatmap');map.innerHTML='';serveMap(a).forEach(([label,val])=>{const d=document.createElement('div');d.className='serve-cell '+(val==='未入力'?'empty':'hot');d.innerHTML=`<b>${label}</b><span>${val}</span>`;map.appendChild(d);});}
function analyze(){const p=collect();renderCoachCards(p);$('autoAdvice').textContent=advice(p);}
function renderList(){const q=$('searchInput').value.toLowerCase();$('profileCount').textContent=profiles.length;const list=$('profileList');list.innerHTML='';profiles.filter(p=>`${p.playerName} ${p.eventName}`.toLowerCase().includes(q)).forEach(p=>{const item=document.createElement('div');item.className='profile-item'+(p.id===currentId?' active':'');item.innerHTML=`<b>${p.playerName||'無名の選手'}</b><small>${p.matchDate||''} ${p.eventName||''}</small>`;item.onclick=()=>loadProfile(p.id);list.appendChild(item)});}
function exportJson(){analyze();const blob=new Blob([JSON.stringify(profiles,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='tennis-opponent-profiles-v2.json';a.click();URL.revokeObjectURL(url);}
$('newBtn').onclick=newProfile;$('saveBtn').onclick=()=>{analyze();saveStore();alert('保存しました');};$('deleteBtn').onclick=()=>{if(!current())return;if(confirm('この分析を削除しますか？')){profiles=profiles.filter(p=>p.id!==currentId);if(!profiles.length)profiles=[defaultProfile()];currentId=profiles[0].id;saveStore();loadProfile(currentId);}};$('exportBtn').onclick=exportJson;$('copySummaryBtn').onclick=()=>navigator.clipboard.writeText($('autoAdvice').textContent);$('searchInput').oninput=renderList;['playerName','matchDate','eventName','notes','plan'].forEach(id=>$(id).addEventListener('input',()=>{analyze();saveStore();}));$('importInput').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(Array.isArray(data)){profiles=data;currentId=profiles[0]?.id||null;if(!currentId)newProfile();else{saveStore();loadProfile(currentId)}}}catch(err){alert('JSONを読み込めませんでした')}});
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{});}renderSections();if(!profiles.length)profiles=[defaultProfile()];currentId=profiles[0].id;loadProfile(currentId);
