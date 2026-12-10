import {imageLimit,imagePath,imageTypes,isCodeFence,parseImageLine} from './image-markdown.js';

const $=selector=>document.querySelector(selector);
const staticSite=document.documentElement.dataset.mode==='static';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let publicPosts=[],allPosts=[],editing=null,cleanup=()=>{},dirty=false;
let userMotion=true;
try{userMotion=localStorage.getItem('starlit-motion')!=='off';}catch{}
const media=matchMedia('(prefers-reduced-motion: reduce)');
function setMotion(){const on=userMotion&&!media.matches;document.documentElement.dataset.motion=on?'on':'off';$('#motion-toggle').textContent=`动态效果：${on?'开':'关'}`;$('#motion-toggle').setAttribute('aria-pressed',String(on));}
setMotion();media.addEventListener('change',setMotion);
$('#motion-toggle').onclick=()=>{userMotion=!userMotion;try{localStorage.setItem('starlit-motion',userMotion?'on':'off');}catch{}setMotion();};
$('#year').textContent=new Date().getFullYear();
let toastTimer;
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),4000);}
async function api(path='/api/posts',options={}){if(staticSite){if(path!=='/api/posts'||options.method)throw Error('公开站点不提供编辑功能');path='./posts.json';options={...options,cache:'no-store'};}const response=await fetch(path,options);const data=await response.json();if(!response.ok)throw Error(data.error||'操作失败');return data;}
const date=p=>new Date(p.createdAt).toLocaleDateString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit'}).replaceAll('/','.');
const summary=p=>p.body.split('\n').map(line=>{const image=parseImageLine(line);return image?`[图片${image.alt?`：${image.alt}`:''}]`:line;}).join(' ').replace(/[#`>*]/g,'').slice(0,100);
function inline(text){return escape(text).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');}
function markdown(text){
  let code=false,list=false,html='';
  for(const line of text.split('\n')){
    if(isCodeFence(line)){if(list){html+='</ul>';list=false;}html+=code?'</code></pre>':'<pre><code>';code=!code;continue;}
    if(code){html+=escape(line)+'\n';continue;}
    const bullet=/^- (.+)/.exec(line);
    if(bullet){if(!list){html+='<ul>';list=true;}html+='<li>'+inline(bullet[1])+'</li>';continue;}
    if(list){html+='</ul>';list=false;}
    const image=parseImageLine(line);
    if(image){html+=`<figure class="article-image"><img src="./${image.path}" alt="${escape(image.alt)}" loading="lazy" decoding="async"></figure>`;continue;}
    const heading=/^(#{1,3}) (.+)/.exec(line);
    if(heading)html+=`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;
    else if(line.startsWith('> '))html+='<blockquote>'+inline(line.slice(2))+'</blockquote>';
    else if(line.trim())html+='<p>'+inline(line)+'</p>';
  }
  if(list)html+='</ul>';if(code)html+='</code></pre>';return html;
}
function postRows(posts){return posts.map(p=>`<a class="post-link" href="#/post/${encodeURIComponent(p.id)}"><span class="post-date">${date(p)}</span><div><h3>${escape(p.title)}</h3><p>${escape(summary(p))}</p><div class="post-meta"><span>${escape(p.category)}</span></div></div><span class="post-arrow" aria-hidden="true">↗</span></a>`).join('');}
function stardustRecord(){return `<article class="project-record"><div class="project-record-top"><span class="small-tag">个人项目 · AI 协作开发</span><span class="record-date">2026.11 · v1.0.0 已发布</span></div><h2>星尘工作台 · Stardust Atelier</h2><p class="project-lead">从一张会动的星空，做到能保存、能撤回、解压就能用的 Windows 动态壁纸工具。</p><ul><li><strong>我的参与：</strong>确定 Three.js / WebGL 方案与功能范围，提出画面提亮、星语轻量落款、自由构图等反馈，借助 Hermes Agent 协作推进实现、验证与发布。</li><li><strong>交付内容：</strong>五种程序化宇宙场景、最高 4K PNG、自定义星语与构图、收藏备份，以及 Lively 一键应用／撤回、性能档位和工作台服务管理。</li><li><strong>实际验证：</strong>29 项单元测试与构建通过，完成新目录解压启动、真实桌面应用与恢复、离线零网络请求和退出释放端口检查。</li></ul><p class="scope-note">边界：本机 Windows x64 未签名便携版；桌面集成仅实测 Microsoft Store 版 Lively、主屏及逐显示器模式。AI 辅助完成实现，不把协作成果表述为独立掌握全部图形学技术。公开仓库暂未另授开源许可。</p><div class="tags"><span>Three.js</span><span>WebGL / GLSL</span><span>Node.js</span><span>Lively</span></div><div class="record-links"><a href="https://github.com/mantianxingdou10086/stardust-atelier" target="_blank" rel="noopener noreferrer">项目源码 ↗</a><a href="https://github.com/mantianxingdou10086/stardust-atelier/releases/tag/v1.0.0" target="_blank" rel="noopener noreferrer">下载 v1.0.0 ↗</a><a href="#/post/stardust-atelier-1-0-0">阅读开发手记 ↗</a></div></article>`;}
function projectExperiences(){return `${heading('让想法落地，也留下过程','项目不只是一份结果，也是学习、验证与不断修改的记录。')}${stardustRecord()}<article class="project-record"><div class="project-record-top"><span class="small-tag">团队项目 · 自然语言模块</span><span class="record-date">ETH Shenzhen 2026</span></div><h2>Aegis Agent · AI 智能体钱包</h2><p class="project-lead">让自然语言请求变成可校验的转账草稿，而不是让大模型直接获得付款权限。</p><ul><li><strong>我的工作：</strong>负责自然语言模块，接入 OpenAI-compatible 大模型接口，打通网页输入、后端解析与草稿预览链路。</li><li><strong>评测与安全：</strong>建立 40 条固定期望的意图用例，覆盖中英文请求、缺失字段、歧义与冲突、提示注入、多轮字段更新；区分规则、离线替身与真实模型的结果。</li><li><strong>交付：</strong>完成评测脚本、脱敏报告与注入防护相关工作，贡献已通过 PR 合入团队主仓库。</li></ul><p class="scope-note">职责边界：LLM 负责理解与生成草稿，不直接授权或执行付款；不把团队合约与钱包系统的全部成果算作个人实现。</p><div class="tags"><span>TypeScript</span><span>LLM API</span><span>意图评测</span><span>提示注入防护</span></div><div class="record-links"><a href="https://github.com/0xChainAegis/aegis-agent" target="_blank" rel="noopener noreferrer">团队仓库 ↗</a><a href="https://github.com/0xChainAegis/aegis-agent/pull/7" target="_blank" rel="noopener noreferrer">查看已合并贡献 ↗</a></div></article><article class="project-record"><div class="project-record-top"><span class="small-tag">个人学习记录</span><span class="record-date">学习计划 · 2026.10–12</span></div><h2>C 语言学习记录</h2><p class="project-lead">把每个知识点写成能编译、能运行的小程序，而不是只看书记概念。</p><ul><li><strong>为什么做：</strong>学校的《计算思维与人工智能》其实是 C 语言课，但老师基本不讲语法，得靠自学补。我给自己定了两个月学完 C 的计划（2026.10–12），把每个知识点都做成能编译、能运行的小程序，而不是只看书记概念。</li><li><strong>完成了什么：</strong>大整数相加、大小写不敏感的单词统计器、凯撒密码等一系列练习，全部实际编译运行验证过；同时从零学会用 Git 管理代码，逐步留下自己的 C 语言成长记录。</li></ul><div class="tags"><span>C 语言</span><span>编程练习</span><span>编译运行验证</span><span>Git</span></div><div class="record-links"><a href="https://github.com/mantianxingdou10086/c-exercises" target="_blank" rel="noopener noreferrer">GitHub 练习代码 ↗</a></div><p class="scope-note">这是 C 语言学习与练习记录，与下方的在线自习室网站分开展示。</p></article><article class="project-record"><div class="project-record-top"><span class="small-tag">个人网站项目</span></div><h2>C 语言自习室网站</h2><p class="project-lead">把读讲义、写代码和跑测试放进同一个浏览器页面，让学习后能立刻动手。</p><ul><li><strong>做了什么：</strong>搭建包含讲义、练习判题、学习进度与问答社区的 C 语言自学网站。</li><li><strong>技术实践：</strong>使用 Next.js 与 TypeScript 构建网站，通过 clang → WebAssembly 在浏览器中编译运行 C 代码。</li><li><strong>留下的成果：</strong>公开源代码与可访问的网站，整理工具链自托管、数据库接入及部署中的问题，方便后续维护。</li></ul><div class="tags"><span>Next.js</span><span>TypeScript</span><span>WebAssembly</span><span>Supabase / Prisma</span></div><div class="record-links"><a href="https://c-study-room.netlify.app" target="_blank" rel="noopener noreferrer">访问网站 ↗</a><a href="https://github.com/mantianxingdou10086/c-study-room" target="_blank" rel="noopener noreferrer">GitHub 源码 ↗</a></div></article><article class="project-record"><div class="project-record-top"><span class="small-tag">计算机视觉学习实践</span></div><h2>YOLO 五类物体识别</h2><p class="project-lead">从收集图片、自动标注到训练与摄像头实测，走一遍目标检测的完整流程。</p><ul><li><strong>做了什么：</strong>围绕水瓶、杯子、手机、键盘和鼠标五类目标，整理爬图、清洗划分、教师模型伪标注、微调训练与推理脚本。</li><li><strong>验证方式：</strong>训练两个版本，在同一外部测试集上比较结果，并使用 OpenCV 接入摄像头，展示中文类别与置信度。</li><li><strong>留下的成果：</strong>公开训练权重、评估曲线与实测预览，记录水瓶场景域差异、键盘重复框等仍需改进的问题。</li></ul><p class="scope-note">评估边界：外部测试集标签同样来自教师模型，不能视作人工标注的独立基准；伪标注能降低起步成本，也会继承教师模型的误差。</p><div class="tags"><span>Python</span><span>YOLO</span><span>OpenCV</span><span>伪标注</span></div><div class="record-links"><a href="https://github.com/mantianxingdou10086/yolo-5class-camera" target="_blank" rel="noopener noreferrer">GitHub 源码与权重 ↗</a></div></article><article class="project-record"><div class="project-record-top"><span class="small-tag">个人效率工具</span></div><h2>公式截图转 LaTeX</h2><p class="project-lead">把学习时遇到的公式截图，变成可以直接粘贴的 LaTeX 源码。</p><ul><li><strong>使用流程：</strong>通过 Windows 自带截图工具取图，按快捷键调用多模态 API，识别结果写回剪贴板并弹窗确认。</li><li><strong>实现重点：</strong>以 Python 连接热键、Windows 托盘、剪贴板与 Tk 窗口，处理请求失败、空结果和等待期间剪贴板被更新等情况。</li><li><strong>边界与取舍：</strong>不保存截图历史，不提供离线 OCR；识别效果依赖所选模型，公式仍需人工核对。</li></ul><div class="tags"><span>Python</span><span>多模态 API</span><span>Windows API</span><span>LaTeX</span></div><div class="record-links"><a href="https://github.com/mantianxingdou10086/formula-screenshot-to-latex" target="_blank" rel="noopener noreferrer">GitHub 源码 ↗</a></div></article><p class="project-source-note">项目说明据公开仓库文档与已合并贡献整理；具体代码、评测口径与限制可通过各项目链接查看。</p>`;}

const project=()=>`<ul class="home-projects">
  <li><div><h3>星尘工作台</h3><p>做星空壁纸的小工具，可以导出图片，也能用 Lively 把它设成 Windows 动态壁纸。</p></div><a href="https://github.com/mantianxingdou10086/stardust-atelier" target="_blank" rel="noopener noreferrer" aria-label="查看星尘工作台仓库">查看仓库 ↗</a></li>
  <li><div><h3>C 语言自习室网站</h3><p>把自学 C 时整理的讲义和练习放在一起，打开网页就能写代码、编译运行。</p></div><a href="https://c-study-room.netlify.app" target="_blank" rel="noopener noreferrer" aria-label="打开 C 语言自习室">打开自习室 ↗</a></li>
</ul>`;
const heading=(title,desc)=>`<div class="page-heading"><h1>${title}</h1><p>${desc}</p></div>`;
const currentStudy='STM32、数据结构与电控基础';
const mathCompetition='全国大学生数学竞赛';
const mathAward='省级二等奖';
const homeLabels={hero:'星空欢迎区',intro:'学校与身份',highlights:'学习与获奖',posts:'最近的记录',projects:'正在做的事'};
const defaultHome=()=>Object.keys(homeLabels).map(id=>({id,visible:true}));
async function getHomeLayout(){
  if(!staticSite)return api('/api/layout');
  const ids=document.documentElement.dataset.homeLayout;
  return ids?ids.split(' ').map(id=>({id,visible:true})):defaultHome();
}
function home(layout=defaultHome()){const blocks={hero:`
  <section class="hero"><canvas id="stars" aria-hidden="true"></canvas><div class="hero-kicker">你好，我是满天星斗烟火繁</div><h1>把走过的路，写成自己的星图。</h1><p>这里收藏技术探索、项目实践，<br>还有那些不想匆匆忘掉的想法与日常。</p><div class="hero-links"><a href="#/posts">读我的记录</a><a href="#/about">多认识我一点</a></div><span class="hero-caption">每一次探索，都留下一点光</span></section>
  `,intro:`<div class="intro-strip"><span><strong>哈尔滨工业大学（深圳）</strong> · 自主智能大类 2026 级</span></div>`,
  highlights:`<div class="profile-highlights">
    <section class="profile-highlight"><h2>最近在学</h2><p>${currentStudy}</p><a href="#/about">了解我的学习方向</a></section>
    <section class="profile-highlight profile-highlight--award"><h2>竞赛获奖</h2><p>${mathCompetition} <strong>${mathAward}</strong></p><a href="#/journey">查看经历</a></section>
  </div>`,
  posts:`<section class="section"><div class="section-heading"><h2>最近的记录</h2><a href="#/posts" class="text-link">全部文章 ↗</a></div>${postRows(publicPosts.slice(0,3)) || '<p class="empty">还没有发布的文章。</p>'}</section>`,
  projects:`<section class="section"><div class="section-heading"><h2>正在做的事</h2><a href="#/projects" class="text-link">项目档案 ↗</a></div>${project()}</section>`};
  return layout.filter(r=>r.visible&&Object.hasOwn(blocks,r.id)).map(r=>blocks[r.id].trim().replace(/^<(section|div) /,`<$1 data-home-block="${r.id}" `)).join('');
}
function stars(){const canvas=$('#stars');if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;let w=0,h=0,frame=0,last=0,pointer=null,points=[];const size=()=>{const box=canvas.getBoundingClientRect();w=box.width;h=box.height;const dpr=Math.min(devicePixelRatio,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);points=Array.from({length:w<500?36:74},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.2+.25,phase:Math.random()*6.28,speed:Math.random()*.12+.025}));};const resize=new ResizeObserver(size);resize.observe(canvas);const move=event=>{const rect=canvas.getBoundingClientRect();pointer={x:event.clientX-rect.left,y:event.clientY-rect.top};};const leave=()=>pointer=null;canvas.parentElement.addEventListener('pointermove',move);canvas.parentElement.addEventListener('pointerleave',leave);function draw(t){frame=requestAnimationFrame(draw);if(t-last<40)return;last=t;const motion=document.documentElement.dataset.motion!=='off'&&!document.hidden;ctx.clearRect(0,0,w,h);for(const p of points){if(motion){p.x+=p.speed;if(p.x>w)p.x=0;}const alpha=motion?.25+.45*(1+Math.sin(t*.0006+p.phase))/2:.55;ctx.fillStyle=`rgba(201,223,248,${alpha})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();if(motion&&pointer&&Math.hypot(p.x-pointer.x,p.y-pointer.y)<100){ctx.strokeStyle='rgba(174,207,248,.15)';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(pointer.x,pointer.y);ctx.stroke();}}}size();frame=requestAnimationFrame(draw);cleanup=()=>{cancelAnimationFrame(frame);resize.disconnect();canvas.parentElement.removeEventListener('pointermove',move);canvas.parentElement.removeEventListener('pointerleave',leave);};}
function about(){return `
  <div class="page-heading about-title"><div class="avatar-mark" aria-hidden="true">✦</div><div><h1>满天星斗烟火繁</h1><p>把 AI 用起来，把成长记录下来。</p></div></div>
  <div class="prose">
    <h2>你好，很高兴认识你</h2><p>你好，我是满天星斗烟火繁，哈尔滨工业大学（深圳）自主智能大类 2026 级本科生。</p>
    <p>我最感兴趣的是“让 AI 真正干活”——在 ETH Shenzhen 2026 黑客松中，我负责一个 AI 智能体钱包项目的自然语言模块，独立完成了大模型意图解析的接入、40 条用例评测，以及提示词注入的防护策略，相关代码已合入团队主仓库。</p>
    <p>这个网站用来放我的项目、学习笔记和折腾记录——比起简历，我更想让它像一份持续更新的成长档案。</p>
    <h2>最近在学</h2><p>目前在学${currentStudy}，也继续巩固以下基础：</p>
    <ul class="interest-list"><li>C 语言</li><li>高等数学</li><li>机器人视觉（YOLO / OpenCV）</li></ul>
    <h2>竞赛获奖</h2><p>${mathCompetition}，<strong>${mathAward}</strong>。</p>
    <h2>用项目留下记录</h2><p>从智能体钱包的意图解析，到浏览器里的 C 语言自习室，再到摄像头目标检测与公式识别工具，我希望把每一次探索变成能运行、能回看、也能继续改进的东西。</p>
    <div class="about-links"><a href="https://github.com/mantianxingdou10086" target="_blank" rel="noopener noreferrer">GitHub：mantianxingdou10086 ↗</a><a href="#/projects">查看项目经历</a></div>
  </div>`;}
function journey(){return `${heading('一路走来','把阶段性的尝试，连成一份持续更新的成长档案。')}
  <div class="timeline">
    <section class="timeline-item"><small>竞赛获奖</small><h2>${mathCompetition}</h2><p class="timeline-award">${mathAward}</p></section>
    <section class="timeline-item"><small>2026 级 · 本科学习</small><h2>哈尔滨工业大学（深圳）</h2><p>自主智能大类。近期学习${currentStudy}，也继续巩固 C 语言、高等数学与机器人视觉基础。</p></section>
    <section class="timeline-item"><small>ETH Shenzhen 2026 · 黑客松</small><h2>让自然语言进入智能体钱包</h2><p>负责 AI 智能体钱包项目的自然语言模块，完成大模型接入、40 条意图用例评测及提示词注入防护相关工作。贡献已合入团队主仓库。</p><a href="https://github.com/0xChainAegis/aegis-agent/pull/7" target="_blank" rel="noopener noreferrer">查看我的贡献 ↗</a></section>
    <section class="timeline-item"><small>个人创作 · 持续探索</small><h2>把学习里的问题做成工具</h2><p>搭建 C 语言自习室，实践 YOLO 摄像头目标检测，制作公式截图转 LaTeX 工具。把尝试、问题和改进过程逐步整理到这里。</p><a href="#/projects">查看项目经历 ↗</a></section>
  </div>`;}
function studio(){return `${heading('写作台','先把想法写下来。这里仅在本机运行，保存到项目文件夹，不会自动公开到互联网。')}<div class="editor-layout"><aside class="editor-sidebar"><button id="new-post" type="button">＋ 新建文章</button><div id="saved-posts"></div></aside><form class="editor-form" id="editor-form"><label for="post-title">文章标题<input id="post-title" placeholder="给这篇记录起个名字" maxlength="150" required></label><div class="form-row"><label for="post-category">分类<select id="post-category"><option>生活随想</option><option>技术笔记</option><option>项目手记</option></select></label><p id="edit-status">未保存</p></div><label for="post-body">正文<textarea id="post-body" placeholder="今天有什么值得记录？支持 # 标题、- 列表、引用和代码块。" required></textarea></label><div class="editor-hint">支持基础 Markdown，下面会实时预览。内容不会被当作 HTML 执行。</div><div class="editor-actions"><button type="submit" class="primary" id="publish">发布文章</button><button type="button" id="save-draft">保存草稿</button><button type="button" id="delete-post" class="danger" hidden>删除文章</button></div><div class="editor-hint">“发布”会显示在此本地网站；草稿只在写作台显示。每次修改前自动保留旧版本，最多保留 50 份；也可下载文章备份到其他设备。</div><section class="editor-preview"><h2>阅读预览</h2><div class="article-body" id="preview"></div></section></form></div>`;}
// 首次设置仅在本机页面提供；公网部署前必须关闭此入口并配置 HTTPS。
async function editHome(ticket){
  const state=await api('/api/auth');
  if(ticket!==rendering)return;
  if(!state.authenticated){$('#view').innerHTML=heading('首页编排','仅管理员可编排首页。')+'<a class="back-link" href="#/studio">前往写作台登录</a>';return;}
  let layout=await getHomeLayout();
  if(ticket!==rendering)return;
  let saved=JSON.stringify(layout);
  const view=$('#view');
  view.innerHTML='<a class="back-link" href="#/studio">‹ 返回写作台</a>'+heading('首页编排','调整区块顺序或隐藏不想展示的内容。保存后仅更新本地首页。')+`<div class="layout-workbench"><section class="layout-controls" aria-label="区块设置"><h2>首页区块</h2><ol id="layout-list"></ol><div class="layout-actions"><button type="button" class="primary" id="save-layout">保存编排</button><button type="button" id="reset-layout">恢复默认</button></div><p id="layout-status" role="status">当前为已保存的编排</p></section><section class="layout-preview" aria-labelledby="layout-preview-title"><h2 id="layout-preview-title">首页预览</h2><p>按实际顺序展示，不播放星空动画。</p><div id="layout-preview" inert></div></section></div>`;
  const list=$('#layout-list'),preview=$('#layout-preview'),status=$('#layout-status'),save=$('#save-layout'),reset=$('#reset-layout');
  let saving=false;
  function draw(focusId,action){
    dirty=JSON.stringify(layout)!==saved;
    save.disabled=saving||!dirty;reset.disabled=saving;
    list.innerHTML=layout.map(({id,visible},i)=>`<li data-block="${id}"><strong>${homeLabels[id]}</strong><div><label><input type="checkbox" data-action="visible" ${visible?'checked':''} ${saving||(visible&&layout.filter(r=>r.visible).length===1)?'disabled':''}> 显示</label><button type="button" data-action="up" aria-label="上移${homeLabels[id]}" ${saving||i===0?'disabled':''}>↑</button><button type="button" data-action="down" aria-label="下移${homeLabels[id]}" ${saving||i===layout.length-1?'disabled':''}>↓</button></div></li>`).join('');
    preview.innerHTML=home(layout);
    if(focusId){const row=list.querySelector(`[data-block="${focusId}"]`);(row.querySelector(`[data-action="${action}"]:enabled`)||row.querySelector('button:enabled'))?.focus();}
  }
  function changed(id,action){draw(id,action);status.textContent=dirty?'有未保存的更改':'当前为已保存的编排';}
  list.onchange=event=>{const input=event.target;if(input.dataset.action!=='visible'||saving)return;const {block}=input.closest('li').dataset;layout.find(r=>r.id===block).visible=input.checked;changed(block,'visible');};
  list.onclick=event=>{const button=event.target.closest('button');if(!button||saving)return;const {block}=button.closest('li').dataset;const i=layout.findIndex(r=>r.id===block),j=i+(button.dataset.action==='up'?-1:1);if(j<0||j>=layout.length)return;[layout[i],layout[j]]=[layout[j],layout[i]];changed(block,button.dataset.action);};
  reset.onclick=()=>{layout=defaultHome();changed();};
  save.onclick=async()=>{
    saving=true;draw();status.textContent='正在保存…';
    try{layout=await api('/api/layout',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(layout)});saved=JSON.stringify(layout);status.textContent='已保存到本地；如需上线，请回写作台同步。';}
    catch(error){status.textContent=error.message;}
    finally{saving=false;if(ticket===rendering)draw();}
  };
  draw();
}

async function enterStudio(){
  if(staticSite){$('#view').innerHTML=heading('这里是公开阅读站点','写作与发布请在你自己电脑上的本地写作台完成。');return;}
  const state=await api('/api/auth');
  if(state.authenticated){
    $('#view').innerHTML=studio();
    $('#view .page-heading').insertAdjacentHTML('afterend','<div class="studio-toolbar"><a href="#/layout">首页编排</a><button type="button" id="sync-pages">同步到 GitHub Pages</button><a href="/api/backup" download>下载文章备份</a><button type="button" id="logout">退出登录</button></div><p id="sync-result" role="status"></p>');
    $('#sync-pages').onclick=async()=>{
      if(dirty){toast('请先保存当前文章，再同步');return;}
      if(!confirm('将页面、所有已发布文章及其正文图片同步到公开网站？草稿、仅草稿使用的图片、密码与备份不会上传。'))return;
      const button=$('#sync-pages');button.disabled=true;button.textContent='正在同步…';
      try{const result=await api('/api/publish',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});$('#sync-result').textContent=result.message+' '+result.url;toast('同步已提交，线上更新需等待 Pages 构建');}catch(error){$('#sync-result').textContent=error.message;toast('同步失败：'+error.message);}finally{button.disabled=false;button.textContent='同步到 GitHub Pages';}
    };
    $('#logout').onclick=async()=>{
      if(dirty&&!confirm('有未保存的修改，确定退出登录？'))return;
      try{await api('/api/auth/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});dirty=false;await enterStudio();toast('已退出登录');}catch(error){toast(error.message);}
    };
    await initStudio();if($('#post-body'))bindStudioImages();return;
  }
  const setup=!state.configured;
  $('#view').innerHTML=heading(setup?'设置管理员密码':'管理员登录',setup?'先为写作台设置一个只属于你的密码。无需把密码发送给任何人。':'登录后可以管理文章、查看草稿与下载备份。')+`<form id="auth-form" class="auth-form"><label for="admin-password">管理员密码<input type="password" id="admin-password" autocomplete="${setup?'new-password':'current-password'}" ${setup?'minlength="12"':''} maxlength="128" required></label>${setup?'<label for="confirm-password">确认密码<input type="password" id="confirm-password" autocomplete="new-password" minlength="12" maxlength="128" required></label>':''}<p class="editor-hint">${setup?'使用 12–128 位密码，建议使用独立的长密码或口令。':'会话有效期为 8 小时；服务重启后需要重新登录。'}</p><button type="submit" class="primary">${setup?'设置密码并进入':'登录写作台'}</button><p class="auth-warning">当前仅为本机版本。尚未启用公网访问与找回密码功能。</p></form>`;
  $('#auth-form').onsubmit=async event=>{
    event.preventDefault();const password=$('#admin-password').value;
    if(setup&&password!==$('#confirm-password').value){toast('两次密码不一致');return;}
    const button=$('#auth-form button');button.disabled=true;
    try{await api(setup?'/api/auth/setup':'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});await enterStudio();toast(setup?'管理员密码已设置':'登录成功');}catch(error){toast(error.message);button.disabled=false;}
  };
}

async function initStudio(){editing=null;allPosts=await api('/api/posts?all=1',{headers:{'X-Local-Editor':'1'}});const list=()=>{$('#saved-posts').innerHTML=allPosts.map(p=>`<button type="button" class="saved-post ${editing===p.id?'selected':''}" data-edit="${escape(p.id)}" aria-label="${escape(p.title)}"><strong>${escape(p.title)}</strong><small>${p.status==='draft'?'草稿':'已发布'} · ${date(p)}</small></button>`).join('')||'<p class="empty">还没有文章。<br>从第一篇开始吧。</p>';document.querySelectorAll('[data-edit]').forEach(button=>button.onclick=()=>{if(dirty&&!confirm('当前有未保存的修改，确定切换文章？'))return;load(allPosts.find(p=>p.id===button.dataset.edit));});};const preview=()=>{$('#preview').innerHTML=markdown($('#post-body').value);};const load=p=>{editing=p?.id||null;$('#post-title').value=p?.title||'';$('#post-body').value=p?.body||'';$('#post-category').value=p?.category||'生活随想';$('#edit-status').textContent=p?(p.status==='draft'?'草稿':'已发布'):'未保存';$('#delete-post').hidden=!p;dirty=false;preview();list();};$('#editor-form').addEventListener('input',()=>{dirty=true;$('#edit-status').textContent='有未保存的修改';preview();});$('#new-post').onclick=()=>{if(!dirty||confirm('放弃未保存的修改，新建文章？'))load(null);};async function save(status){if(!$('#editor-form').reportValidity())return;const buttons=[...document.querySelectorAll('.editor-actions button')];buttons.forEach(b=>b.disabled=true);try{const p=await api('/api/posts'+(editing?'/'+editing:''),{method:editing?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:$('#post-title').value,body:$('#post-body').value,category:$('#post-category').value,status})});allPosts=await api('/api/posts?all=1',{headers:{'X-Local-Editor':'1'}});publicPosts=await api();load(p);toast(status==='draft'?'草稿已保存':'文章已发布');}catch(error){toast(error.message);}finally{buttons.forEach(b=>b.disabled=false);}}$('#editor-form').onsubmit=event=>{event.preventDefault();save('published');};$('#save-draft').onclick=()=>save('draft');$('#delete-post').onclick=async()=>{if(!editing||!confirm('确定删除这篇文章？此操作无法撤销。'))return;try{await api('/api/posts/'+editing,{method:'DELETE'});allPosts=allPosts.filter(p=>p.id!==editing);publicPosts=await api();load(null);toast('文章已删除');}catch(error){toast(error.message);}};load(null);}
function bindStudioImages(){
  const body=$('#post-body');const form=body.form;
  body.setAttribute('aria-describedby','image-help');
  body.closest('label').insertAdjacentHTML('beforebegin',`<div class="image-tools">
    <button type="button" id="insert-image" aria-describedby="image-help">＋ 插入图片</button>
    <input type="file" id="image-file" hidden accept="${Object.values(imageTypes).join(',')}">
    <p id="image-help" class="editor-hint">也可在正文里粘贴截图。支持 PNG、JPG、WebP、GIF，单张最多 8 MB。</p>
  </div>`);
  const fileInput=$('#image-file'),button=$('#insert-image');
  let busy=false;
  const actions=()=>[...form.querySelectorAll('.editor-actions button')];
  async function insert(file){
    if(!file||busy)return;
    if(actions().some(b=>b.disabled)){toast('请等当前文章保存完成，再插入图片');return;}
    if(file.size>imageLimit){toast('单张图片不能超过 8 MB');return;}
    if(file.type&&!Object.values(imageTypes).includes(file.type)){toast('请选择 PNG、JPG、WebP 或 GIF 图片');return;}
    const start=body.selectionStart,end=body.selectionEnd;
    const before=body.value.slice(0,start),after=body.value.slice(end);
    const lineStart=before.lastIndexOf('\n')+1;
    let insideCode=false;
    for(const line of body.value.slice(0,lineStart).split('\n'))if(isCodeFence(line))insideCode=!insideCode;
    if(insideCode||isCodeFence(body.value.slice(lineStart))||body.value.slice(start,end).split('\n').some(isCodeFence)){
      toast('请把光标移到代码块外，再插入图片');return;
    }
    const controls=[button,...actions(),$('#new-post'),...document.querySelectorAll('[data-edit]')].filter(b=>b&&!b.disabled);
    busy=true;body.readOnly=true;controls.forEach(b=>b.disabled=true);button.textContent='正在插入…';
    try{
      const {src}=await api('/api/images',{method:'POST',body:file,signal:AbortSignal.timeout(30000)});
      if(!body.isConnected)return;
      if(typeof src!=='string'||!src.startsWith('./')||!imagePath.test(src.slice(2)))throw Error('无法读取图片地址');
      const name=file.name.replace(/\.[^.]+$/,'').replace(/[\[\]\\\r\n]/g,' ').trim().slice(0,120);
      const alt=!name||name==='image'?'截图':name;
      const leading=before&&!before.endsWith('\n')?'\n':'';
      const trailing=after.startsWith('\n')?'':'\n';
      body.setRangeText(`${leading}![${alt}](${src})${trailing}`,start,end,'end');
      body.dispatchEvent(new Event('input',{bubbles:true}));
      body.focus({preventScroll:true});
      toast('图片已插入，保存文章后保留');
    }catch(error){if(body.isConnected)toast('插图失败：'+error.message);}
    finally{busy=false;body.readOnly=false;controls.forEach(b=>b.disabled=false);button.textContent='＋ 插入图片';}
  }
  form.addEventListener('submit',event=>{if(busy){event.preventDefault();event.stopImmediatePropagation();}},true);
  button.onclick=()=>fileInput.click();
  fileInput.onchange=()=>{const file=fileInput.files?.[0];fileInput.value='';insert(file);};
  body.addEventListener('paste',event=>{
    const file=[...(event.clipboardData?.items??[])].find(item=>item.kind==='file'&&item.type.startsWith('image/'))?.getAsFile();
    if(file){event.preventDefault();insert(file);}
  });
}
let previousHash=location.hash||'#/';let rendering=0;
async function render(){const ticket=++rendering;cleanup();cleanup=()=>{};dirty=false;const path=(location.hash||'#/').slice(1).split('/');const route=path[1]||'home';const labels={home:'个人空间',posts:'文字与想法',projects:'项目档案',journey:'经历与足迹',about:'关于我',studio:'本地写作台',layout:'首页编排',post:'阅读记录'};$('#section-label').textContent=labels[route]||'个人空间';document.querySelectorAll('[data-nav]').forEach(a=>{const active=a.dataset.nav===(route==='post'?'posts':route);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});try{publicPosts=await api();if(ticket!==rendering)return;const all=publicPosts;if(route==='home'){const layout=await getHomeLayout();if(ticket!==rendering)return;$('#view').innerHTML=home(layout);stars();}else if(route==='posts'){$('#view').innerHTML=heading('文字与想法','技术笔记、项目手记，以及生活里一闪而过的念头。')+'<input class="search" id="search" placeholder="搜索标题或正文" aria-label="搜索标题或正文"><div class="filters" aria-label="文章分类">'+['全部','技术笔记','项目手记','生活随想'].map((c,i)=>`<button class="${i===0?'active':''}" data-category="${c}" type="button">${c}</button>`).join('')+'</div><div id="post-results"></div>';let category='全部';const filter=()=>{const text=$('#search').value.trim().toLowerCase();const filtered=all.filter(p=>(category==='全部'||p.category===category)&&(p.title+' '+p.body).toLowerCase().includes(text));$('#post-results').innerHTML=postRows(filtered)||'<p class="empty">没有找到相关文章，试试其他关键词。</p>';};$('#search').oninput=filter;document.querySelectorAll('[data-category]').forEach(button=>button.onclick=()=>{category=button.dataset.category;document.querySelectorAll('[data-category]').forEach(b=>b.classList.toggle('active',b===button));filter();});filter();}else if(route==='post'){const post=all.find(p=>p.id===decodeURIComponent(path[2]||''));$('#view').innerHTML=post?`<article><a class="back-link" href="#/posts">‹ 返回文章列表</a><header class="article-header"><h1>${escape(post.title)}</h1><div class="post-meta"><span>${date(post)}</span><span>${escape(post.category)}</span><span>满天星斗烟火繁</span></div></header><div class="article-body">${markdown(post.body)}</div></article>`:heading('文章不在这里','这篇文章可能还在草稿中，或已经被删除。');}else if(route==='projects')$('#view').innerHTML=projectExperiences();else if(route==='journey')$('#view').innerHTML=journey();else if(route==='about')$('#view').innerHTML=about();else if(route==='studio'){await enterStudio();}else if(route==='layout'&&!staticSite){await editHome(ticket);}else $('#view').innerHTML=heading('这里还没有内容','可以从左侧导航回到首页。');$('#view').getAnimations().forEach(a=>a.cancel());if(document.documentElement.dataset.motion!=='off')$('#view').animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});document.title=`${labels[route]||'个人空间'} · 满天星斗烟火繁`;window.scrollTo({top:0,behavior:'instant'});}catch(error){if(ticket!==rendering)return;$('#view').innerHTML=heading('暂时无法加载','本地服务可能已停止，请重新启动网站后刷新。');toast(error.message);}}
document.addEventListener('click',event=>{const link=event.target.closest('a[href^="#/"]');if(link&&dirty&&!confirm('当前文章有未保存的修改，确定离开？'))event.preventDefault();});
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
window.addEventListener('hashchange',()=>{previousHash=location.hash;render();});
render();
