(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NOMES={liso:'liso',ondulado:'ondulado',cacheado:'cacheado',crespo:'crespo',tranca:'com tranças'};
  var ped={serv:[],dia:'',periodo:'em qualquer horário',nome:'',tipo:''};

  var raiz=document.documentElement,anima=raiz.classList.contains('anima'),cena=raiz.classList.contains('cena'),topo=$('.topo');
  function medeTopo(){var f=$('.faixa');raiz.style.setProperty('--topo',topo.offsetHeight+'px');raiz.style.setProperty('--faixa',(f?f.offsetHeight:0)+'px');raiz.style.setProperty('--barra',$('.tipos').offsetHeight+'px')}medeTopo();addEventListener('resize',medeTopo);new ResizeObserver(medeTopo).observe($('.tipos'));

  /* cortina de mechas */
  var caixa=$('.cortina'),cv=$('canvas',caixa),hair=null,tela=innerWidth<768;
  try{hair=Cabelo(cv,{seg:tela?240:300,lados:6,passo:tela?.2:.165,maxdpr:tela?1.5:1.6,cresce:anima?0:1,zoomDe:function(a){return a<.8?.8:1},
    comprimento:function(u,r,a){return a<.8?.72+.42*u+r*.14:a<1.25?.4+u*.8+r*.18:.36+1.62*Math.pow(u,1.5)+r*.16}})}catch(e){}
  var alvoG=1,visivel=true,fixo=calmo;
  if(!hair){var im=$('.sobre-foto img');if(im){caixa.style.background='url('+im.src+') right top/cover';caixa.style.opacity=.75}}
  if(hair){
    var rodando=false,ult=0,tempo=2,lento=0,quadros=0;
    var nasce=0,passo=function(dt){tempo+=dt;if(fixo)hair.cresce=alvoG;else if(nasce<1){nasce=Math.min(1,nasce+dt/2.6);hair.cresce=nasce*alvoG}else hair.cresce+=(alvoG-hair.cresce)*Math.min(1,dt*2.2);hair.quadro(tempo,dt)};
    var laco=function(t){
      if(!rodando)return;requestAnimationFrame(laco);
      if(t-ult<30)return;var dt=Math.min(.05,(t-ult)/1000);ult=t;passo(dt);
      if(++quadros>10&&quadros<60&&dt>=.05&&++lento>25){rodando=false;fixo=true;passo(.016)}   // aparelho lento: fica parado
    };
    var liga=function(){var deve=visivel&&!document.hidden&&!fixo;if(deve&&!rodando){rodando=true;ult=performance.now();requestAnimationFrame(laco)}if(!deve)rodando=false};
    passo(.016);caixa.classList.add('pronta');
    new IntersectionObserver(function(e){visivel=e[0].isIntersecting;liga()}).observe(caixa);
    document.addEventListener('visibilitychange',liga);
    new ResizeObserver(function(){hair.tamanho();if(!rodando)passo(.016)}).observe(caixa);
    var px=null,pt=0;
    $('.abertura').addEventListener('pointermove',function(e){var x=e.clientX/innerWidth,n=performance.now();if(px!=null&&n>pt)hair.vento(x,(x-px)/Math.max(8,n-pt)*900);px=x;pt=n},{passive:true});
  }
  function textura(v,x){
    if(hair){hair.estilo(v,x,fixo);if(fixo)passo(.016)}
    var d=$('.tipos-dica'),ids=SITE.sugestoes[v]||[];d.textContent='';
    if(v!=='todos'&&ids.length){d.append('Comece por ');ids.forEach(function(id,i){if(i)d.append(i===ids.length-1?' ou ':', ');var b=document.createElement('button');b.type='button';b.textContent=SITE.servicos[id].toLowerCase();b.onclick=function(){if(ped.serv.indexOf(id)<0)ped.serv.push(id);mostra();$('#agendar').scrollIntoView()};d.append(b)})}
    mostra();
  }
  $$('.tipos input').forEach(function(i){i.checked=false;i.addEventListener('change',function(){ped.tipo=i.value;paraCiclo();$('.tipos-dica').setAttribute('aria-live','polite');if(cena){var n=TIPOS.indexOf(i.value)+1;scrollTo({top:palco.getBoundingClientRect().top+scrollY-topo.offsetHeight+n*innerHeight*.64+innerHeight*.06})}else textura(i.value,0);mostra()})});

  /* celular: a página rola normalmente e as mechas trocam de textura sozinhas, até a pessoa escolher */
  var ciclo=0;
  function marcaVez(v){$$('.tipos input').forEach(function(r){var l=r.parentNode,e=r.value===v;l.classList.toggle('vez',e);if(e){var t=$('.tipos-lista');t.scrollTo({left:l.offsetLeft-t.offsetLeft-(t.clientWidth-l.offsetWidth)/2,behavior:'smooth'})}})}
  function paraCiclo(){clearInterval(ciclo);ciclo=0;marcaVez('')}
  if(anima&&!cena&&hair){
    var ordem=['cacheado','crespo','tranca','ondulado','liso','todos'],vez=0;
    setTimeout(function(){if(ped.tipo)return;var troca=function(){if(!visivel||document.hidden||fixo)return;var v=ordem[vez++%ordem.length];hair.estilo(v,0);marcaVez(v)};troca();ciclo=setInterval(troca,3600)},3800);
  }

  /* cena: cada trecho da rolagem mostra uma textura */
  var palco=$('.palco'),abre=$('.abertura'),fases=$$('.fase'),TIPOS=fases.map(function(x){return x.dataset.fase}),fase=0;
  function anda(){
    if(!cena)return;
    var p=(topo.offsetHeight-palco.getBoundingClientRect().top)/(innerHeight*.64),n=Math.max(0,Math.min(TIPOS.length,Math.floor(p+.45)));
    if(n===fase)return;var desce=n>fase;fase=n;alvoG=n?1.16:1;
    abre.classList.toggle('em-fase',n>0);
    fases.forEach(function(x,i){var v=i===n-1;if(x.classList.contains('vale')&&!v)x.classList.toggle('sai',desce);if(v)x.classList.remove('sai');x.classList.toggle('vale',v)});
    $$('.tipos input').forEach(function(r,i){r.checked=n>0&&r.value===TIPOS[n-1];if(r.checked){var tl=$('.tipos-lista'),lb=r.parentNode;tl.scrollTo({left:lb.offsetLeft-tl.offsetLeft-(tl.clientWidth-lb.offsetWidth)/2,behavior:'smooth'})}});
    textura(n?TIPOS[n-1]:'todos',0);
  }
  /* quadros que descem, fotos com profundidade e mechas que balançam com a rolagem */
  if(anima){
    var cai=$$((cena?'h2':'h2:not(#t-servicos)')+',.mosaico figure,.vitrine-foto,.mapa,.pedido');cai.forEach(function(x){x.dataset.cai=''});
    $$('.mosaico figure,.vitrine-foto').forEach(function(x,i){x.style.setProperty('--espera',(i%3)*.12+'s')});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('veio');io.unobserve(e.target)}})},{threshold:0,rootMargin:'0px 0px -12% 0px'});
    cai.concat($$('.grupo')).forEach(function(x){io.observe(x)});
    var fundos=$$('.mosaico img,.sobre-foto img'),pend=false,sy=scrollY;
    addEventListener('scroll',function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;anda();
      var dy=scrollY-sy;sy=scrollY;if(hair&&!fixo&&visivel)hair.balanco(Math.max(-.5,Math.min(.5,dy*.004)));
      fundos.forEach(function(g){var r=g.parentNode.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)g.style.setProperty('--rola',((r.top+r.height/2)/innerHeight*2-1).toFixed(3))})})},{passive:true});
    anda();
  }

  /* agendador */
  var sel=$('#ag-servico'),lista=$('.escolhidos'),dias=$('.dias'),txt=$('.pedido-texto'),env=$('.pedido-enviar'),erro=$('.pedido-erro'),atalho=$('.atalho');
  var DS=['dom','seg','ter','qua','qui','sex','sáb'],DL=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  var MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  function dois(n){return (n<10?'0':'')+n}
  var agora=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Sao_Paulo'}));
  for(var k=0,n=0;k<40&&n<12;k++){
    var d=new Date(agora.getFullYear(),agora.getMonth(),agora.getDate()+k),h=SITE.aberto[d.getDay()],dm=dois(d.getDate())+'/'+dois(d.getMonth()+1);
    if(!h||dm==='25/12'||dm==='01/01'||(k===0&&agora.getHours()>=parseInt(h[1],10)-2))continue;n++;
    var l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span'),b=document.createElement('b');
    i.type='radio';i.name='dia';i.value=DL[d.getDay()]+', '+dm;i.setAttribute('aria-label',i.value);
    b.textContent=d.getDate();s.append(k===0?'hoje':DS[d.getDay()],b,MES[d.getMonth()]);
    i.addEventListener('change',function(){ped.dia=this.value;mostra()});l.append(i,s);dias.append(l);
  }
  function mensagem(){
    var L=['Olá! Vim pelo site e quero marcar um horário.',''];
    L.push('Serviço: '+(ped.serv.length?ped.serv.map(function(i){return SITE.servicos[i]}).join(', '):'a escolher'));
    L.push('Dia: '+(ped.dia?ped.dia+', '+ped.periodo:'a escolher'));
    if(ped.tipo)L.push('Meu cabelo: '+NOMES[ped.tipo]);
    if(ped.nome)L.push('Nome: '+ped.nome);
    return L.join('\n');
  }
  function mostra(){
    lista.textContent='';
    ped.serv.forEach(function(id){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=SITE.servicos[id];b.setAttribute('aria-label','Tirar '+SITE.servicos[id]);b.onclick=function(){alterna(id);sel.focus()};li.append(b);lista.append(li)});
    $$('.escolher').forEach(function(a){var on=ped.serv.indexOf(+a.dataset.servico)>=0;a.setAttribute('aria-pressed',on);a.textContent=on?'Escolhido':'Escolher'});
    var m=mensagem();txt.textContent=m;env.href='https://wa.me/'+SITE.zap+'?text='+encodeURIComponent(m);
    if(ped.serv.length&&ped.dia)erro.textContent='';
    atalho.textContent=ped.serv.length===1?'1 serviço escolhido. Marcar o dia':ped.serv.length+' serviços escolhidos. Marcar o dia';vejaAtalho();
  }
  function alterna(id){var p=ped.serv.indexOf(id);if(p<0)ped.serv.push(id);else ped.serv.splice(p,1);mostra()}
  $$('.escolher').forEach(function(a){a.setAttribute('role','button');a.removeAttribute('target');a.addEventListener('click',function(e){e.preventDefault();alterna(+a.dataset.servico)});a.addEventListener('keydown',function(e){if(e.key===' '){e.preventDefault();alterna(+a.dataset.servico)}})});
  sel.addEventListener('change',function(){if(sel.value!==''){var id=+sel.value;if(ped.serv.indexOf(id)<0)ped.serv.push(id);sel.value='';mostra()}});
  $$('[name=periodo]').forEach(function(i){i.addEventListener('change',function(){ped.periodo=i.value;mostra()})});
  $('#ag-nome').addEventListener('input',function(){ped.nome=this.value.trim().slice(0,60);mostra()});
  $('.agenda').addEventListener('submit',function(e){e.preventDefault()});
  env.addEventListener('click',function(e){
    var f=!ped.serv.length?'Escolha pelo menos um serviço para enviar.':!ped.dia?'Escolha o dia para enviar.':'';erro.textContent=f;
    if(f){e.preventDefault();(ped.serv.length?$('.dias input'):sel).focus()}
  });
  var noAgendar=false,noPalco=true;function vejaAtalho(){atalho.hidden=!ped.serv.length||noAgendar||noPalco}
  new IntersectionObserver(function(e){noPalco=e[0].isIntersecting;vejaAtalho()},{rootMargin:'0px 0px -60% 0px'}).observe($('.palco'));
  new IntersectionObserver(function(e){noAgendar=e[0].isIntersecting;vejaAtalho()}).observe($('#agendar'));
  mostra();

  /* aberto agora */
  var hj=SITE.aberto[agora.getDay()],ag=$('.agora'),min=agora.getHours()*60+agora.getMinutes(),mm=function(x){x=x.split(':');return x[0]*60+ +x[1]},hh=function(x){x=x.split(':');return +x[0]+'h'+(x[1]==='00'?'':x[1])};
  if(hj&&min>=mm(hj[0])&&min<mm(hj[1])){ag.textContent='Aberto agora, até as '+hh(hj[1]);ag.hidden=false}
  else{for(var q=0;q<8;q++){var w=(agora.getDay()+q)%7,a=SITE.aberto[w];if(a&&(q||min<mm(a[0]))){ag.textContent='Fechado agora. Abre '+(q===0?'hoje':q===1?'amanhã':DL[w])+' às '+hh(a[0]);ag.hidden=false;break}}}
})();
