'use strict';
document.addEventListener('DOMContentLoaded', () => {
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(pointer: fine)');
  const scrollToSection = id => document.getElementById(id)?.scrollIntoView({behavior: motion.matches ? 'auto' : 'smooth'});
  const go = id => { if(location.hash !== '#' + id){try{history.pushState(null,'','#'+id);}catch{location.hash=id;}} scrollToSection(id); };
  $('#year').textContent = new Date().getFullYear();
  document.documentElement.classList.add('js');

  // Responsive navigation and scroll position.
  const menu = $('#mainNav'), menuToggle = $('.navbar-toggler');
  const closeMenu = () => {
    menu.classList.remove('show');
    menuToggle.setAttribute('aria-expanded','false');
    menuToggle.setAttribute('aria-label','Open navigation');
  };
  menuToggle.addEventListener('click', () => {
    const open = menu.classList.toggle('show');
    menuToggle.setAttribute('aria-expanded',String(open));
    menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  });
  $$('.nav-link').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e=>{if(e.key==='Escape')closeMenu();});
  document.addEventListener('click', e=>{if(!e.target.closest('.site-nav'))closeMenu();});
  window.addEventListener('resize',()=>{if(innerWidth>1160)closeMenu();});
  const sections = $$('main > section[id]');
  let activeSection = 'home', scrollPending = false;
  const refreshScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#scrollProgress').style.width = (max ? Math.max(0,Math.min(100,scrollY/max*100)) : 0)+'%';
    activeSection = sections.reduce((current,s)=>s.getBoundingClientRect().top <= Math.min(280,innerHeight*.42) ? s.id : current,'home');
    $$('.nav-link').forEach(a => {
      const active = a.hash === '#' + activeSection;
      a.classList.toggle('active',active);
      if(active)a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current');
    });
    scrollPending = false;
  };
  addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(refreshScroll);}}, {passive:true});
  refreshScroll();

  // Motion respects system settings, touch devices and keyboard navigation.
  let revealObserver;
  if ('IntersectionObserver' in window && !motion.matches){
    revealObserver = new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}
    }),{threshold:.08,rootMargin:'0px 0px 30px 0px'});
    $$('.reveal').forEach(e=>revealObserver.observe(e));
  } else $$('.reveal').forEach(e=>e.classList.add('visible'));
  document.addEventListener('focusin',e=>e.target.closest('.reveal')?.classList.add('visible'));
  const words = ['digital experiences','full-stack applications','responsive websites','creative 3D projects'];
  const typed = $('#typed-role');
  let wi=0,ci=words[0].length,removed=false,timer;
  function typeLoop(){
    if(motion.matches || document.hidden){timer=setTimeout(typeLoop,500);return;}
    const word=words[wi];
    typed.textContent=word.slice(0,ci);
    if(!removed&&ci<word.length){ci++;timer=setTimeout(typeLoop,70);}
    else if(!removed){removed=true;timer=setTimeout(typeLoop,1450);}
    else if(ci>0){ci--;timer=setTimeout(typeLoop,36);}
    else {removed=false;wi=(wi+1)%words.length;timer=setTimeout(typeLoop,230);}
  }
  if(!motion.matches)timer=setTimeout(typeLoop,2000);
  motion.addEventListener?.('change',()=>{
    clearTimeout(timer);
    if(motion.matches){typed.textContent=words[0];$$('.reveal').forEach(e=>e.classList.add('visible'));}
    else typeLoop();
  });
  $$('.tilt-card').forEach(card=>{
    card.addEventListener('pointermove',e=>{
      if(!fine.matches||motion.matches)return;
      const r=card.getBoundingClientRect();
      card.style.setProperty('--card-x',((.5-(e.clientY-r.top)/r.height)*6).toFixed(2)+'deg');
      card.style.setProperty('--card-y',(((e.clientX-r.left)/r.width-.5)*7).toFixed(2)+'deg');
    });
    card.addEventListener('pointerleave',()=>{card.style.removeProperty('--card-x');card.style.removeProperty('--card-y');});
  });
  const stage=$('#orbitStage'), laptop=$('.laptop-scene');
  function parallax(el,xVar,yVar,amount){
    el?.addEventListener('pointermove',e=>{
      if(!fine.matches||motion.matches)return;
      const r=el.getBoundingClientRect();
      el.style.setProperty(xVar,((.5-(e.clientY-r.top)/r.height)*amount)+'deg');
      el.style.setProperty(yVar,(((e.clientX-r.left)/r.width-.5)*amount)+'deg');
    });
    el?.addEventListener('pointerleave',()=>{el.style.removeProperty(xVar);el.style.removeProperty(yVar);});
  }
  parallax(laptop,'--tilt-x','--tilt-y',8);

  // A single lanyard badge with gentle, damped physical swing.
  const badge=$('#developerBadge'), rig=$('#lanyardRig');
  let badgeAngle=-2,badgeVelocity=0,badgeTarget=-2,badgeFrame=0,badgeLast=0,badgeVisible=true,dragging=false,dragX=0,dragAngle=0,dragPointer=null;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const swingLimit=()=>stage.clientWidth<420?8.5:13;
  function badgeDraw(){rig.style.setProperty('--badge-angle',badgeAngle.toFixed(3)+'deg');}
  function badgeStop(){if(badgeFrame)cancelAnimationFrame(badgeFrame);badgeFrame=0;}
  function badgeTick(now){
    badgeFrame=0;
    if(motion.matches||document.hidden||!badgeVisible)return;
    const dt=Math.min(Math.max((now-badgeLast)/1000,.001),.05);badgeLast=now;
    const resting=-1.2+Math.sin(now*.0012)*2.4;
    const aim=dragging?badgeTarget:resting;
    const force=(aim-badgeAngle)*(dragging?65:20)-badgeVelocity*(dragging?14:6.1);
    badgeVelocity+=force*dt;
    badgeAngle=clamp(badgeAngle+badgeVelocity*dt,-swingLimit(),swingLimit());
    badgeDraw();badgeFrame=requestAnimationFrame(badgeTick);
  }
  function badgeRun(){
    badgeStop();
    if(motion.matches){badgeAngle=0;badgeVelocity=0;badgeDraw();return;}
    if(!document.hidden&&badgeVisible){badgeLast=performance.now();badgeFrame=requestAnimationFrame(badgeTick);}
  }
  badge.addEventListener('pointerdown',e=>{
    if(motion.matches || (e.pointerType==='mouse'&&e.button!==0))return;
    dragging=true;dragPointer=e.pointerId;dragX=e.clientX;dragAngle=badgeAngle;badgeTarget=badgeAngle;
    try{badge.setPointerCapture(e.pointerId);}catch{}
  });
  badge.addEventListener('pointermove',e=>{
    if(!dragging||e.pointerId!==dragPointer)return;
    badgeTarget=clamp(dragAngle-(e.clientX-dragX)*.085,-swingLimit(),swingLimit());
  });
  function releaseBadge(e){
    if(e.pointerId!==dragPointer)return;
    dragging=false;dragPointer=null;
    try{if(badge.hasPointerCapture(e.pointerId))badge.releasePointerCapture(e.pointerId);}catch{}
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(event=>badge.addEventListener(event,releaseBadge));
  badge.addEventListener('keydown',e=>{
    if(motion.matches || !['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
    e.preventDefault();badgeVelocity=clamp(badgeVelocity+(e.key==='ArrowLeft'?35:-35),-50,50);
  });
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{badgeVisible=entry.isIntersecting;badgeRun();},{threshold:0}).observe(stage);
  document.addEventListener('visibilitychange',badgeRun);
  motion.addEventListener?.('change',badgeRun);badgeRun();

  // The uploaded video is the only audio source. It never auto-plays:
  // the visitor must use the native player controls.
  const video=$('#avatarVideo'),videoStatus=$('#videoStatus');
  video.addEventListener('error',()=>{videoStatus.textContent='The video could not load. Use the Open full video link.';});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!video.paused)video.pause();});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&!video.paused)video.pause();
  },{threshold:0}).observe(video);

  // Technology explorer: independent skill filters, text search, and native
  // disclosure cards. Individual skill links always reveal the relevant card.
  const skillCards=$$('.tech-card'),skillGroups=$$('.tech-group'),skillBtns=$$('.skill-filter');
  const skillSearch=$('#skillSearch'),skillResults=$('#skillResults');
  let skillCategory='all';
  function updateSkills(){
    const q=skillSearch.value.trim().toLowerCase();let shown=0;
    skillCards.forEach(card=>{
      const match=(skillCategory==='all'||card.dataset.skillCat===skillCategory)&&card.textContent.toLowerCase().includes(q);
      card.hidden=!match;if(match)shown++;
    });
    skillGroups.forEach(group=>{group.hidden=!$$('.tech-card',group).some(card=>!card.hidden);});
    skillResults.textContent=shown?shown+' '+(shown===1?'skill / tool':'skills & tools'):'No matching skills. Try another search or filter.';
    refreshScroll();
  }
  function setSkillFilter(value){
    skillCategory=value;
    skillBtns.forEach(btn=>{const active=btn.dataset.skillFilter===value;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active));});
    updateSkills();
  }
  skillBtns.forEach(btn=>btn.addEventListener('click',()=>setSkillFilter(btn.dataset.skillFilter)));
  skillSearch.addEventListener('input',updateSkills);
  function openSkill(id,focus){
    const card=document.getElementById(id);
    if(!card?.classList.contains('tech-card'))return;
    skillSearch.value='';setSkillFilter('all');card.open=true;
    if(focus){requestAnimationFrame(()=>{go(id);card.querySelector('summary').focus({preventScroll:true});});}
  }
  $$('.skill-jump').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openSkill(a.hash.slice(1),true);}));
  addEventListener('hashchange',()=>{if(location.hash.startsWith('#skill-'))openSkill(location.hash.slice(1),false);});
  if(location.hash.startsWith('#skill-'))openSkill(location.hash.slice(1),false);

  // Searchable category gallery and accessible native project dialog.
  const items=$$('.project-item'),filters=$$('.filter-btn'),search=$('#projectSearch'),results=$('#projectResults');
  let category='all';
  function updateGallery(){
    const query=search.value.trim().toLowerCase();let visible=0;
    items.forEach(item=>{
      const match=(category==='all'||item.dataset.category===category)&&item.textContent.toLowerCase().includes(query);
      item.hidden=!match;if(match){visible++;item.classList.add('visible');}
    });
    results.textContent=visible?visible+' '+(visible===1?'project':'projects'):'No projects found. Try another search or filter.';
    refreshScroll();
  }
  filters.forEach(btn=>btn.addEventListener('click',()=>{
    category=btn.dataset.filter;
    filters.forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    updateGallery();
  }));
  search.addEventListener('input',updateGallery);
  const dialog=$('#projectDialog');let lastProject=null;
  $$('[data-project-open]').forEach(button=>button.addEventListener('click',()=>{
    const card=button.closest('.project-card');
    const cover=document.createElement('div');cover.className='dialog-visual';
    cover.append(...[...button.children].filter(c=>!c.classList.contains('cover-open')).map(c=>c.cloneNode(true)));
    $('#dialogCover').replaceChildren(cover);
    $('#dialogTitle').textContent=$('h3',card).textContent;
    $('#dialogCategory').textContent=$('.project-meta',card).textContent;
    $('#dialogDescription').textContent=$('.project-info p',card).textContent;
    $('#dialogTags').replaceChildren(...$$('.tag-row span',card).map(t=>t.cloneNode(true)));
    $('#dialogLinks').replaceChildren(...$$('.project-links a',card).map(a=>a.cloneNode(true)));
    lastProject=button;
    dialog.showModal();$('.dialog-close',dialog).focus();
  }));
  $('.dialog-close',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>lastProject?.focus({preventScroll:true}));

  // Interactive terminal, with local commands only.
  const terminalForm=$('#terminalForm'), terminalInput=$('#terminalInput'), terminalOutput=$('#terminalOutput');
  const commands={
    help:()=> 'Commands: about, skills, creative, projects, experience, contact, intro, github, dog, clear',
    about:()=> 'I am Tanisha Banik, a web developer who enjoys building thoughtful digital experiences.',
    skills:()=> '24 skills & tools. Opening the interactive technology explorer.',
    creative:()=> 'Gemini, AI video generation and AI banner creation. Opening Creative AI.',
    projects:()=> '16 projects, including LegalConnect, LocalServe and AuraDrive Atelier.',
    experience:()=> 'Web Developer, Travarsa Private Limited. B.Sc. Data Science at IAER.',
    contact:()=> 'Email: tanishabanik.03@gmail.com · Kolkata, India.',
    intro:()=> 'Opening the introduction video section.',
    github:()=> 'GitHub: https://github.com/tanishabanik03',
    dog:()=> 'Pixel says hello! Click the puppy to interact.'
  };
  const appendTerminal=(text,prompt=false)=>{
    const line=document.createElement('p');
    if(prompt){const label=document.createElement('span');label.className='prompt';label.textContent='visitor@tanisha:~$ ';line.append(label);}
    line.append(document.createTextNode(text));terminalOutput.append(line);terminalOutput.scrollTop=terminalOutput.scrollHeight;
  };
  let commandHistory=[],historyIndex=0;
  function runCommand(raw){
    const command=raw.trim().toLowerCase();if(!command)return;
    commandHistory.push(raw.trim());historyIndex=commandHistory.length;
    if(command==='clear'){terminalOutput.replaceChildren();return;}
    appendTerminal(command,true);
    appendTerminal(Object.hasOwn(commands,command)?commands[command](): 'Command not found: '+command+'. Type help.');
    const routes={about:'about',skills:'skills',creative:'creative-ai',projects:'projects',experience:'experience',contact:'contact',intro:'avatar'};
    if(Object.hasOwn(routes,command))setTimeout(()=>go(routes[command]),500);
    if(command==='github'){const p=document.createElement('p'),a=document.createElement('a');a.href='https://github.com/tanishabanik03';a.target='_blank';a.rel='noopener';a.textContent='Open GitHub ↗';a.style.color='var(--mint)';p.append(a);terminalOutput.append(p);terminalOutput.scrollTop=terminalOutput.scrollHeight;}
    if(command==='dog')openDog(true);
  }
  terminalForm.addEventListener('submit',e=>{e.preventDefault();runCommand(terminalInput.value);terminalInput.value='';});
  $$('[data-command]').forEach(btn=>btn.addEventListener('click',()=>runCommand(btn.dataset.command)));
  terminalInput.addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();historyIndex=Math.max(0,Math.min(commandHistory.length,historyIndex+(e.key==='ArrowUp'?-1:1)));terminalInput.value=commandHistory[historyIndex]||'';}
  });

  // Pixel stays in the corner and offers a helpful, opt-in guided tour.
  const dock=$('#dogDock'), panel=$('#dogPanel'), toggle=$('#dogToggle'), message=$('#dogMessage'), petCount=$('#dogPets');
  let pets=0;try{pets=Number(sessionStorage.getItem('pixelPets'))||0;}catch{}
  const petMessages=['That feels lovely! Ready for more projects?','Woof! Thanks for the love.','You made my day!','Pixel approves your excellent clicking skills.'];
  function countPets(){petCount.textContent=pets+' '+(pets===1?'pet received':'pets received');}
  function openDog(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open){message.textContent='Hi! I’m Pixel. Want to explore Tanisha’s work?';countPets();}}
  toggle.addEventListener('click',()=>openDog(panel.hidden));
  $('#dogClose').addEventListener('click',()=>{openDog(false);toggle.focus();});
  $('#dogPet').addEventListener('click',()=>{
    pets++;try{sessionStorage.setItem('pixelPets',String(pets));}catch{}
    countPets();message.textContent=petMessages[(pets-1)%petMessages.length];
    dock.classList.remove('pet');void dock.offsetWidth;dock.classList.add('pet');
    setTimeout(()=>dock.classList.remove('pet'),650);
  });
  const tour=['home','avatar','about','projects','skills','creative-ai','code-lab','playground','experience','resume','contact'];
  const guide={home:'Back to the beginning! Meet Tanisha.',avatar:'Here is Tanisha’s introduction video.',projects:'Explore the projects. Search or click a cover for details!',about:'Get to know the developer behind the work.',skills:'Open a skill to explore practical topics and project context.', 'creative-ai':'Explore Tanisha’s Gemini, AI video and AI banner creation skills.', 'code-lab':'See how ideas become code.',playground:'Try the interactive terminal! Type help to begin.',experience:'Explore Tanisha’s studies and professional experience.',resume:'View or download Tanisha’s resume.',contact:'Ready to collaborate? Here is how to get in touch.'};
  $('#dogNext').addEventListener('click',()=>{
    const idx=tour.indexOf(activeSection),next=tour[(idx+1+tour.length)%tour.length];
    message.textContent=guide[next];go(next);
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){openDog(false);toggle.focus();}});
  countPets();

  // Static contact form: the visitor sees this limitation before submitting.
  $('#contactForm').addEventListener('submit',e=>{
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const subject=encodeURIComponent(data.get('subject'));
    const body=encodeURIComponent('Name: '+data.get('name')+'\nEmail: '+data.get('email')+'\n\n'+data.get('message'));
    $('#formNote').textContent='Opening your email app. Send the message there.';
    location.href='mailto:tanishabanik.03@gmail.com?subject='+subject+'&body='+body;
  });

  // Dependency-free 3D canvas: a depth-projected rolling torus and small wireframes.
  // Rendering is capped to ~30 FPS, suspended off-screen, and static with reduced motion.
  const canvas=$('#sceneCanvas'),ctx=canvas.getContext('2d'),hero=$('#home');
  if(!ctx)return;
  let width=0,height=0,dpr=1,heroVisible=true,frame=0,last=0,angle=0;
  let pointerX=0,pointerY=0;
  const particles=Array.from({length:55},(_,i)=>({x:((i*67.13)%100)/100,y:((i*37.91)%100)/100,phase:i*.83,r:i%6===0?1.5:.65}));
  function resize(){
    const r=hero.getBoundingClientRect();
    dpr=Math.min(devicePixelRatio||1,1.65);width=r.width;height=r.height;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function project(x,y,z,cx,cy,scale,ax,ay){
    let c=Math.cos(ax),s=Math.sin(ax),y1=y*c-z*s,z1=y*s+z*c;
    c=Math.cos(ay);s=Math.sin(ay);let x2=x*c+z1*s,z2=-x*s+z1*c;
    const f=4/(4-z2);
    return [cx+x2*scale*f,cy+y1*scale*f,z2];
  }
  function draw(){
    if(!width||!height)return;ctx.clearRect(0,0,width,height);
    const cx=width*(width>760?.75:.50),cy=height*(width>760?.50:.75),sc=Math.min(width,height)*.30;
    for(const p of particles){
      const alpha=.18+.16*(1+Math.sin(angle*1.5+p.phase))/2;
      ctx.fillStyle='rgba(184,244,184,'+alpha+')';ctx.beginPath();ctx.arc(p.x*width,p.y*height,p.r,0,Math.PI*2);ctx.fill();
    }
    const major=34,minor=9;
    const ax=.90+pointerY*.15,ay=angle*.37+pointerX*.2;
    for(let j=0;j<minor;j++){
      const v=j*Math.PI*2/minor;ctx.beginPath();
      for(let i=0;i<=major;i++){
        const u=i*Math.PI*2/major,r=1.12+.23*Math.cos(v);
        const p=project(r*Math.cos(u),r*Math.sin(u),.23*Math.sin(v),cx,cy,sc,ax,ay);
        if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);
      }ctx.strokeStyle='rgba(156,224,190,.085)';ctx.lineWidth=1;ctx.stroke();
    }
    for(let i=0;i<major;i+=2){
      const u=i*Math.PI*2/major;ctx.beginPath();
      for(let j=0;j<=minor;j++){let v=j*Math.PI*2/minor,r=1.12+.23*Math.cos(v);const p=project(r*Math.cos(u),r*Math.sin(u),.23*Math.sin(v),cx,cy,sc,ax,ay);if(j===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}
      ctx.strokeStyle='rgba(156,224,190,.065)';ctx.stroke();
    }
    const corners=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    [[.46,.14,24],[.94,.82,35],[.09,.81,19]].forEach(([x,y,s],i)=>{
      const pts=corners.map(v=>project(...v,x*width,y*height,s,angle*.45+i,angle*.56+i));
      ctx.beginPath();edges.forEach(([a,b])=>{ctx.moveTo(pts[a][0],pts[a][1]);ctx.lineTo(pts[b][0],pts[b][1]);});
      ctx.strokeStyle='rgba(255,204,134,.18)';ctx.lineWidth=1;ctx.stroke();
    });
  }
  function animate(now){
    frame=0;
    if(!heroVisible||document.hidden||motion.matches)return;
    if(now-last>32){angle+=Math.min((now-last)/1000,.07);last=now;draw();}
    frame=requestAnimationFrame(animate);
  }
  function updateRender(){
    if(frame){cancelAnimationFrame(frame);frame=0;}
    if(heroVisible&&!document.hidden&&!motion.matches){last=performance.now();frame=requestAnimationFrame(animate);}else draw();
  }
  window.addEventListener('resize',resize,{passive:true});
  hero.addEventListener('pointermove',e=>{if(!fine.matches||motion.matches)return;pointerX=(e.clientX/Math.max(innerWidth,1)-.5);pointerY=(e.clientY/Math.max(innerHeight,1)-.5);});
  if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;updateRender();}).observe(hero);
  document.addEventListener('visibilitychange',updateRender);
  motion.addEventListener?.('change',updateRender);
  resize();updateRender();
});
