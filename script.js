/* script.js — Interação FAA (Mural, Fórum, Chat) */
/* SPA + localStorage persistence */

(function(){
  // helpers
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const saveJSON = (k,v) => localStorage.setItem(k, JSON.stringify(v));
  const loadJSON = (k, fallback) => {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fallback;
  };

  // keys
  const KEY_MURAL = 'faa_mural_posts_v1';
  const KEY_TOPICS = 'faa_forum_topics_v1';
  const KEY_CHAT = 'faa_chat_msgs_v1';
  const KEY_PROFILE = 'faa_profile_v1';

  // initial load
  let muralPosts = loadJSON(KEY_MURAL, []);
  let forumTopics = loadJSON(KEY_TOPICS, []);
  let chatMsgs = loadJSON(KEY_CHAT, [
    {author:'Maria', text:'Olá pessoal! Alguém entendeu o exercício 3?', time: Date.now()-3600_000},
    {author:'Lucas', text:'Acho que é sobre modelagem ERD.', time: Date.now()-2500_000}
  ]);
  let profile = loadJSON(KEY_PROFILE, {name:'Aluno FAA', course:'Analista de Sistemas'});

  // elements
  const screens = $$('.screen');
  function showScreen(id){
    screens.forEach(s => {
      if (s.id === id) {
        s.classList.add('active');
        s.setAttribute('aria-hidden','false');
      } else {
        s.classList.remove('active');
        s.setAttribute('aria-hidden','true');
      }
    });
    // small scroll reset
    setTimeout(()=>{ const act = document.querySelector('.screen.active'); if(act) act.scrollTop = 0; }, 40);
  }

  const inputName = $('#inputName');
  const btnLogin = $('#btnLogin');
  const btnDemo = $('#btnDemo');
  const userNameDisplay = $('#userNameDisplay');
  const navDashboard = $('#navDashboard');
  const navMoodboard = $('#navMoodboard');
  const darkToggle = $('#darkToggle');
  const avatarBtn = $('#avatarBtn');

  const muralForm = $('#muralForm');
  const muralText = $('#muralText');
  const muralList = $('#muralList');
  const clearMuralBtn = $('#clearMural');
  const muralPreview = $('#muralPreview');

  const topicForm = $('#topicForm');
  const topicTitle = $('#topicTitle');
  const topicBody = $('#topicBody');
  const topicsList = $('#topicsList');
  const clearTopicsBtn = $('#clearTopics');
  const forumPreview = $('#forumPreview');

  const chatMessages = $('#chatMessages');
  const chatInput = $('#chatMsgInput');
  const chatSend = $('#chatSend');

  const profileName = $('#profileName');
  const profileCourse = $('#profileCourse');
  const saveProfile = $('#saveProfile');
  const profilePhoto = $('#profilePhoto');

  const openDiscButtons = $$('.openDisc');
  const openMuralBtn = $('#openMural');
  const openForumBtn = $('#openForum');
  const openChatFromDisc = $('#openChatFromDisc');
  const backToDashFromDisc = $('#backToDashFromDisc');
  const backFromMural = $('#backFromMural');
  const backFromForum = $('#backFromForum');
  const backFromChat = $('#backFromChat');
  const backFromProfile = $('#backFromProfile');
  const backFromMoodboard = $('#backFromMoodboard');

  // utilities
  function timeAgo(ts){
    const s = Math.floor((Date.now()-ts)/1000);
    if(s<60) return `${s}s`;
    if(s<3600) return `${Math.floor(s/60)}m`;
    if(s<86400) return `${Math.floor(s/3600)}h`;
    return `${Math.floor(s/86400)}d`;
  }
  function truncate(str,n){ if(!str) return ''; return str.length>n ? str.slice(0,n-1)+'…' : str; }
  function escapeHtml(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }
  function initials(name){
    if(!name) return 'AA';
    const parts = name.trim().split(' ');
    if(parts.length===1) return parts[0].slice(0,2).toUpperCase();
    return (parts[0][0]+parts[parts.length-1][0]).toUpperCase();
  }

  // renderers
  function renderMural(){
    muralList.innerHTML = '';
    if(muralPosts.length===0){ muralList.innerHTML = '<p class="muted">Nenhuma postagem no mural.</p>'; muralPreview.innerHTML = '<div class="muted small">Nenhuma postagem</div>'; return; }
    const copy = [...muralPosts].reverse();
    copy.forEach((p, i) => {
      const idx = muralPosts.length-1-i;
      const el = document.createElement('div'); el.className='post';
      el.innerHTML = `<div class="meta"><strong>${escapeHtml(p.author)}</strong> · <span class="muted">${timeAgo(p.time)}</span></div>
                      <div class="body">${escapeHtml(p.text)}</div>
                      <div class="row" style="margin-top:8px">
                        <button class="btn-ghost" data-idx="${idx}" data-action="reply">Responder</button>
                        <button class="btn-ghost" data-idx="${idx}" data-action="remove">Remover</button>
                      </div>`;
      muralList.appendChild(el);
    });
    muralPreview.innerHTML = copy.slice(0,2).map(p => `<div class="muted small"><strong>${escapeHtml(p.author)}</strong>: ${truncate(p.text,60)}</div>`).join('');
  }
  function renderTopics(){
    topicsList.innerHTML = '';
    if(forumTopics.length===0){ topicsList.innerHTML = '<p class="muted">Nenhum tópico ainda.</p>'; forumPreview.innerHTML = '<div class="muted small">Nenhum tópico</div>'; return; }
    const copy = [...forumTopics].reverse();
    copy.forEach((t,i) => {
      const idx = forumTopics.length-1-i;
      const el = document.createElement('div'); el.className='post';
      const repliesCount = t.replies ? t.replies.length : 0;
      el.innerHTML = `<div class="meta"><strong>${escapeHtml(t.title)}</strong> · <span class="muted">${timeAgo(t.time)}</span></div>
                      <div class="body">${escapeHtml(t.body)}</div>
                      <div class="muted small" style="margin-top:8px">${repliesCount} resposta(s)</div>
                      <div style="margin-top:8px"><button class="btn-ghost" data-idx="${idx}" data-action="open">Abrir</button>
                      <button class="btn-ghost" data-idx="${idx}" data-action="remove">Remover</button></div>`;
      topicsList.appendChild(el);
    });
    forumPreview.innerHTML = copy.slice(0,2).map(t => `<div class="muted small"><strong>${escapeHtml(t.title)}</strong> · ${truncate(t.body,60)}</div>`).join('');
  }
  function renderChat(){
    chatMessages.innerHTML = '';
    const copy = [...chatMsgs];
    copy.forEach(m => {
      const el = document.createElement('div'); el.className = 'chat-msg ' + (m.author === profile.name ? 'me' : 'them');
      el.innerHTML = `<div class="meta"><strong>${escapeHtml(m.author)}</strong> · <span class="muted">${timeAgo(m.time)}</span></div>
                      <div class="body">${escapeHtml(m.text)}</div>`;
      chatMessages.appendChild(el);
    });
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // mutations
  function addMuralPost(author, text){
    muralPosts.push({author, text, time: Date.now()});
    saveJSON(KEY_MURAL, muralPosts);
    renderMural();
  }
  function removeMural(idx){
    muralPosts.splice(idx,1);
    saveJSON(KEY_MURAL, muralPosts);
    renderMural();
  }
  function clearMural(){
    if(!confirm('Limpar todo o mural?')) return;
    muralPosts = [];
    saveJSON(KEY_MURAL, muralPosts);
    renderMural();
  }

  function addTopic(title, body, author){
    forumTopics.push({title, body, author, time: Date.now(), replies: []});
    saveJSON(KEY_TOPICS, forumTopics);
    renderTopics();
  }
  function removeTopic(idx){
    forumTopics.splice(idx,1);
    saveJSON(KEY_TOPICS, forumTopics);
    renderTopics();
  }
  function addReplyToTopic(idx, author, text){
    const t = forumTopics[idx];
    if(!t.replies) t.replies = [];
    t.replies.push({author, text, time: Date.now()});
    saveJSON(KEY_TOPICS, forumTopics);
    renderTopics();
  }

  function addChatMessage(author, text){
    chatMsgs.push({author, text, time: Date.now()});
    if(chatMsgs.length > 400) chatMsgs = chatMsgs.slice(chatMsgs.length-400);
    saveJSON(KEY_CHAT, chatMsgs);
    renderChat();
  }

  // profile
  function saveProfileData(){
    profile.name = (profileName.value || 'Aluno FAA').trim();
    profile.course = (profileCourse.value || 'Analista de Sistemas').trim();
    saveJSON(KEY_PROFILE, profile);
    updateProfileUI();
  }
  function updateProfileUI(){
    $('#profileName').value = profile.name;
    $('#profileCourse').value = profile.course;
    $('#profilePhoto').textContent = initials(profile.name);
    $('#userNameDisplay').textContent = profile.name;
  }

  // wiring events
  btnLogin.addEventListener('click', () => {
    const name = (inputName.value||'').trim();
    profile.name = name || profile.name || 'Aluno FAA';
    saveJSON(KEY_PROFILE, profile);
    updateProfileUI();
    showScreen('dashboard');
  });
  btnDemo.addEventListener('click', () => {
    profile.name = 'Convidado';
    saveJSON(KEY_PROFILE, profile);
    updateProfileUI();
    showScreen('dashboard');
  });

  navDashboard.addEventListener('click', () => showScreen('dashboard'));
  navMoodboard.addEventListener('click', () => showScreen('moodboard'));
  darkToggle.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark');
    darkToggle.setAttribute('aria-pressed', String(isDark));
    darkToggle.textContent = isDark ? '☀️' : '🌙';
  });
  avatarBtn.addEventListener('click', () => showScreen('profile'));

  openDiscButtons.forEach(b => b.addEventListener('click', () => showScreen('disciplina')));
  openMuralBtn.addEventListener('click', () => { showScreen('mural'); });
  openForumBtn.addEventListener('click', () => { showScreen('forum'); });
  openChatFromDisc.addEventListener('click', () => { showScreen('chat'); renderChat(); });

  backToDashFromDisc.addEventListener('click', () => showScreen('dashboard'));
  backFromMural.addEventListener('click', () => showScreen('disciplina'));
  backFromForum.addEventListener('click', () => showScreen('disciplina'));
  backFromChat.addEventListener('click', () => showScreen('disciplina'));
  backFromProfile.addEventListener('click', () => showScreen('dashboard'));
  backFromMoodboard.addEventListener('click', () => showScreen('dashboard'));

  muralForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const text = (muralText.value||'').trim();
    if(!text) return;
    addMuralPost(profile.name, text);
    muralText.value = '';
  });

  muralList.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if(!btn) return;
    const idx = Number(btn.dataset.idx);
    const action = btn.dataset.action;
    if(action === 'remove'){
      if(confirm('Remover esta postagem?')) removeMural(idx);
    } else if(action === 'reply'){
      const reply = prompt('Responder a esta postagem (mensagem pública):');
      if(reply) addMuralPost(profile.name, `Resposta: ${reply}`);
    }
  });

  clearMuralBtn.addEventListener('click', clearMural);

  topicForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const title = (topicTitle.value||'').trim();
    const body = (topicBody.value||'').trim();
    if(!title || !body) return alert('Título e descrição são obrigatórios.');
    addTopic(title, body, profile.name);
    topicTitle.value=''; topicBody.value='';
  });

  topicsList.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if(!btn) return;
    const idx = Number(btn.dataset.idx);
    const action = btn.dataset.action;
    if(action === 'open'){
      const topic = forumTopics[idx];
      const repliesText = (topic.replies || []).map(r => `${r.author} (${timeAgo(r.time)}): ${r.text}`).join('\n\n');
      const reply = prompt(`Tópico: ${topic.title}\n\n${topic.body}\n\nRespostas:\n${repliesText || 'Sem respostas ainda.'}\n\nDigite sua resposta:`);
      if(reply) addReplyToTopic(idx, profile.name, reply);
    } else if(action === 'remove'){
      if(confirm('Remover este tópico?')) removeTopic(idx);
    }
  });

  clearTopicsBtn.addEventListener('click', () => {
    if(confirm('Remover todos os tópicos do fórum?')) { forumTopics=[]; saveJSON(KEY_TOPICS, forumTopics); renderTopics(); }
  });

  chatSend.addEventListener('click', () => {
    const text = (chatInput.value||'').trim();
    if(!text) return;
    addChatMessage(profile.name, text);
    chatInput.value='';
    // simulate peer reply
    setTimeout(() => {
      const peers = ['Maria','Lucas','Fernanda','Rafael'];
      const p = peers[Math.floor(Math.random()*peers.length)];
      addChatMessage(p, ['Concordo!','Boa dica!','Você pode checar a documentação?','Interessante!'][Math.floor(Math.random()*4)]);
    }, 700);
  });

  saveProfile.addEventListener('click', () => {
    profile.name = (profileName.value||'Aluno FAA').trim();
    profile.course = (profileCourse.value||'Analista de Sistemas').trim();
    saveJSON(KEY_PROFILE, profile);
    updateProfileUI();
    alert('Perfil salvo localmente.');
  });

  // initial UI fill
  function initialRender(){
    updateProfileUI();
    renderMural();
    renderTopics();
    renderChat();
  }
  initialRender();

})();
