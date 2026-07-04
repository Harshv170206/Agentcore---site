(function () {
  'use strict';

  var BASE_URL = 'https://agentcore-backend-production-fad4.up.railway.app';
  var cfg = window.AgentCoreConfig || {};
  var AGENCY_ID = cfg.agencyId || '';
  var AGENT_NAME = cfg.agentName || 'Agent';
  var COLOR = cfg.primaryColor || '#6366F1';
  var GREETING = cfg.greeting || ('Hi! I\'m ' + AGENT_NAME + '. How can I help your business today?');

  /* ---- helpers ---- */
  function hex2rgb(hex) {
    var r = parseInt(hex.slice(1,3),16);
    var g = parseInt(hex.slice(3,5),16);
    var b = parseInt(hex.slice(5,7),16);
    return r+','+g+','+b;
  }
  var RGB = hex2rgb(COLOR);

  /* ---- inject CSS ---- */
  var style = document.createElement('style');
  style.textContent = [
    '#ac-root *{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}',
    '#ac-btn{position:fixed;bottom:24px;right:24px;z-index:99999;width:56px;height:56px;border-radius:50%;',
      'background:'+COLOR+';border:none;cursor:pointer;box-shadow:0 4px 20px rgba('+RGB+',.45);',
      'display:flex;align-items:center;justify-content:center;transition:transform .2s,box-shadow .2s;}',
    '#ac-btn:hover{transform:scale(1.08);box-shadow:0 6px 28px rgba('+RGB+',.55);}',
    '#ac-btn svg{width:24px;height:24px;fill:white;}',
    '#ac-badge{position:absolute;top:-4px;right:-4px;background:#EF4444;color:#fff;',
      'font-size:11px;font-weight:700;width:18px;height:18px;border-radius:50%;',
      'display:flex;align-items:center;justify-content:center;display:none;}',

    '#ac-win{position:fixed;bottom:92px;right:24px;z-index:99998;width:360px;max-width:calc(100vw - 32px);',
      'height:520px;max-height:calc(100vh - 120px);background:#fff;border-radius:16px;',
      'box-shadow:0 8px 48px rgba(0,0,0,.18);display:flex;flex-direction:column;',
      'opacity:0;transform:translateY(12px) scale(.96);transition:opacity .22s,transform .22s;pointer-events:none;}',
    '#ac-win.ac-open{opacity:1;transform:translateY(0) scale(1);pointer-events:all;}',

    '#ac-head{background:'+COLOR+';border-radius:16px 16px 0 0;padding:14px 16px;',
      'display:flex;align-items:center;justify-content:space-between;flex-shrink:0;}',
    '#ac-head-left{display:flex;align-items:center;gap:10px;}',
    '.ac-avatar{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.2);',
      'display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;}',
    '.ac-head-name{color:#fff;font-weight:700;font-size:14px;}',
    '.ac-head-sub{color:rgba(255,255,255,.75);font-size:11.5px;display:flex;align-items:center;gap:4px;}',
    '.ac-dot{width:6px;height:6px;border-radius:50%;background:#4ADE80;display:inline-block;}',
    '#ac-close{background:none;border:none;color:rgba(255,255,255,.8);font-size:20px;cursor:pointer;',
      'line-height:1;padding:2px 4px;}',
    '#ac-close:hover{color:#fff;}',

    '#ac-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;',
      'scroll-behavior:smooth;}',
    '#ac-body::-webkit-scrollbar{width:4px;}',
    '#ac-body::-webkit-scrollbar-thumb{background:#E5E7EB;border-radius:4px;}',

    '.ac-msg{display:flex;gap:8px;max-width:88%;}',
    '.ac-msg.ac-user{flex-direction:row-reverse;align-self:flex-end;}',
    '.ac-bubble{padding:9px 13px;border-radius:16px;font-size:13.5px;line-height:1.5;word-break:break-word;}',
    '.ac-msg.ac-agent .ac-bubble{background:#F3F4F6;color:#111827;border-radius:4px 16px 16px 16px;}',
    '.ac-msg.ac-user .ac-bubble{background:'+COLOR+';color:#fff;border-radius:16px 4px 16px 16px;}',
    '.ac-msg-time{font-size:10px;color:#9CA3AF;margin-top:3px;text-align:right;}',
    '.ac-msg.ac-agent .ac-msg-time{text-align:left;}',
    '.ac-typing-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#9CA3AF;',
      'animation:ac-bounce .9s infinite;}',
    '.ac-typing-dot:nth-child(2){animation-delay:.15s;}',
    '.ac-typing-dot:nth-child(3){animation-delay:.3s;}',
    '@keyframes ac-bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}',

    '#ac-lead-form{flex:1;display:flex;flex-direction:column;justify-content:center;',
      'padding:20px 16px;gap:12px;}',
    '.ac-lf-title{font-size:15px;font-weight:700;color:#111827;}',
    '.ac-lf-sub{font-size:13px;color:#6B7280;margin-top:2px;}',
    '.ac-lf-field label{display:block;font-size:11.5px;font-weight:600;color:#374151;',
      'text-transform:uppercase;letter-spacing:.05em;margin-bottom:5px;}',
    '.ac-lf-field input{width:100%;border:1.5px solid #E5E7EB;border-radius:8px;',
      'padding:10px 12px;font-size:14px;color:#111827;outline:none;transition:.15s;}',
    '.ac-lf-field input:focus{border-color:'+COLOR+';}',
    '#ac-start-btn{width:100%;border:none;border-radius:9px;padding:12px;',
      'background:'+COLOR+';color:#fff;font-size:14px;font-weight:700;cursor:pointer;',
      'transition:opacity .15s;}',
    '#ac-start-btn:hover{opacity:.9;}',
    '#ac-start-btn:disabled{opacity:.5;cursor:not-allowed;}',
    '.ac-start-err{color:#EF4444;font-size:12px;text-align:center;}',

    '#ac-footer{border-top:1px solid #F3F4F6;padding:10px 12px;display:flex;gap:8px;flex-shrink:0;}',
    '#ac-input{flex:1;border:1.5px solid #E5E7EB;border-radius:10px;padding:9px 12px;',
      'font-size:14px;color:#111827;outline:none;resize:none;max-height:100px;',
      'font-family:inherit;transition:.15s;line-height:1.4;}',
    '#ac-input:focus{border-color:'+COLOR+';}',
    '#ac-send{width:38px;height:38px;border-radius:9px;border:none;background:'+COLOR+';',
      'color:#fff;font-size:17px;cursor:pointer;display:flex;align-items:center;justify-content:center;',
      'flex-shrink:0;transition:opacity .15s;}',
    '#ac-send:hover{opacity:.9;}',
    '#ac-send:disabled{opacity:.4;cursor:not-allowed;}',
    '.ac-powered{text-align:center;padding:5px 0 2px;font-size:10px;color:#D1D5DB;}',
  ].join('');
  document.head.appendChild(style);

  /* ---- build DOM ---- */
  var root = document.createElement('div');
  root.id = 'ac-root';
  root.innerHTML = [
    '<button id="ac-btn" aria-label="Open chat">',
      '<span id="ac-badge">1</span>',
      '<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>',
    '</button>',
    '<div id="ac-win" role="dialog" aria-label="Chat with '+AGENT_NAME+'">',
      '<div id="ac-head">',
        '<div id="ac-head-left">',
          '<div class="ac-avatar">🤖</div>',
          '<div>',
            '<div class="ac-head-name">'+AGENT_NAME+'</div>',
            '<div class="ac-head-sub"><span class="ac-dot"></span> Online now</div>',
          '</div>',
        '</div>',
        '<button id="ac-close" aria-label="Close chat">✕</button>',
      '</div>',
      '<div id="ac-lead-form">',
        '<div>',
          '<div class="ac-lf-title">👋 Welcome!</div>',
          '<div class="ac-lf-sub">Share a few details to get started.</div>',
        '</div>',
        '<div class="ac-lf-field"><label>Your name</label><input id="ac-lf-name" placeholder="e.g. Rahul Sharma" autocomplete="name"></div>',
        '<div class="ac-lf-field"><label>Email address</label><input id="ac-lf-email" type="email" placeholder="rahul@company.com" autocomplete="email"></div>',
        '<div class="ac-lf-field"><label>Company <span style="font-weight:400;text-transform:none;letter-spacing:0">(optional)</span></label><input id="ac-lf-company" placeholder="Your company name"></div>',
        '<div id="ac-start-err" class="ac-start-err" style="display:none"></div>',
        '<button id="ac-start-btn">Start chatting →</button>',
      '</div>',
      '<div id="ac-body" style="display:none"></div>',
      '<div id="ac-footer" style="display:none">',
        '<textarea id="ac-input" placeholder="Type a message…" rows="1"></textarea>',
        '<button id="ac-send" aria-label="Send">→</button>',
      '</div>',
      '<div class="ac-powered" id="ac-pw" style="display:none">Powered by AgentCore</div>',
    '</div>',
  ].join('');
  document.body.appendChild(root);

  /* ---- state ---- */
  var conversationId = null;
  var isOpen = false;
  var isSending = false;
  var msgCount = 0;

  /* ---- elements ---- */
  var btn    = document.getElementById('ac-btn');
  var badge  = document.getElementById('ac-badge');
  var win    = document.getElementById('ac-win');
  var body   = document.getElementById('ac-body');
  var footer = document.getElementById('ac-footer');
  var pw     = document.getElementById('ac-pw');
  var lform  = document.getElementById('ac-lead-form');
  var input  = document.getElementById('ac-input');
  var send   = document.getElementById('ac-send');
  var startBtn = document.getElementById('ac-start-btn');
  var startErr = document.getElementById('ac-start-err');

  /* ---- open/close ---- */
  function open() {
    isOpen = true;
    win.classList.add('ac-open');
    badge.style.display = 'none';
    if (conversationId) setTimeout(function(){ input.focus(); }, 250);
  }
  function close() {
    isOpen = false;
    win.classList.remove('ac-open');
  }
  btn.addEventListener('click', function(){ isOpen ? close() : open(); });
  document.getElementById('ac-close').addEventListener('click', close);

  /* ---- show badge after 3s if not opened ---- */
  setTimeout(function(){
    if (!isOpen && !conversationId) {
      badge.style.display = 'flex';
    }
  }, 3000);

  /* ---- time helper ---- */
  function now() {
    var d = new Date();
    return d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  }

  /* ---- append message ---- */
  function addMsg(role, text) {
    var wrap = document.createElement('div');
    wrap.className = 'ac-msg ' + (role === 'user' ? 'ac-user' : 'ac-agent');
    wrap.innerHTML = '<div class="ac-bubble">' + escHtml(text) + '</div>';
    var time = document.createElement('div');
    time.className = 'ac-msg-time';
    time.textContent = now();
    wrap.appendChild(time);
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
    msgCount++;
    return wrap;
  }

  function addTyping() {
    var wrap = document.createElement('div');
    wrap.className = 'ac-msg ac-agent';
    wrap.id = 'ac-typing';
    wrap.innerHTML = '<div class="ac-bubble" style="padding:11px 14px"><span class="ac-typing-dot"></span><span class="ac-typing-dot"></span><span class="ac-typing-dot"></span></div>';
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
    return wrap;
  }
  function removeTyping() {
    var t = document.getElementById('ac-typing');
    if (t) t.remove();
  }

  function escHtml(s) {
    return String(s||'').replace(/[&<>"']/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  /* ---- API ---- */
  function apiPost(endpoint, data, cb) {
    var xhr = new XMLHttpRequest();
    xhr.open('POST', BASE_URL + endpoint, true);
    xhr.setRequestHeader('Content-Type','application/json');
    xhr.onload = function() {
      try { cb(null, JSON.parse(xhr.responseText)); }
      catch(e) { cb(e, null); }
    };
    xhr.onerror = function() { cb(new Error('Network error'), null); };
    xhr.send(JSON.stringify(data));
  }

  /* ---- switch to chat mode ---- */
  function showChat() {
    lform.style.display = 'none';
    body.style.display = 'flex';
    footer.style.display = 'flex';
    pw.style.display = 'block';
    addMsg('agent', GREETING);
    input.focus();
  }

  /* ---- start conversation ---- */
  startBtn.addEventListener('click', function() {
    var name    = document.getElementById('ac-lf-name').value.trim();
    var email   = document.getElementById('ac-lf-email').value.trim();
    var company = document.getElementById('ac-lf-company').value.trim();

    startErr.style.display = 'none';
    if (!name) { showErr('Please enter your name.'); return; }
    if (!email || !/\S+@\S+\.\S+/.test(email)) { showErr('Please enter a valid email.'); return; }
    if (!AGENCY_ID) { showErr('Widget not configured — agencyId missing.'); return; }

    startBtn.disabled = true;
    startBtn.textContent = 'Connecting…';

    apiPost('/api/chat/lead', {
      agencyId: AGENCY_ID,
      name: name,
      email: email,
      company: company || null,
    }, function(err, data) {
      startBtn.disabled = false;
      startBtn.textContent = 'Start chatting →';
      if (err || !data || !data.conversationId) {
        showErr('Could not connect. Please try again.');
        return;
      }
      conversationId = data.conversationId;
      showChat();
    });
  });

  function showErr(msg) {
    startErr.textContent = msg;
    startErr.style.display = 'block';
  }

  /* ---- send message ---- */
  function sendMsg() {
    var text = input.value.trim();
    if (!text || isSending || !conversationId) return;
    input.value = '';
    input.style.height = 'auto';
    addMsg('user', text);
    isSending = true;
    send.disabled = true;
    var typing = addTyping();

    apiPost('/api/chat/message', {
      conversationId: conversationId,
      message: text,
    }, function(err, data) {
      removeTyping();
      isSending = false;
      send.disabled = false;
      if (err || !data) {
        addMsg('agent', 'Sorry, something went wrong. Please try again.');
        return;
      }
      if (data.isHumanHandled) {
        addMsg('agent', 'You are now connected with a human agent. They will respond shortly.');
        return;
      }
      addMsg('agent', data.reply || 'Let me check on that for you.');
    });
  }

  send.addEventListener('click', sendMsg);
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
  });
  input.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 100) + 'px';
  });

  /* ---- enter key on lead form ---- */
  ['ac-lf-name','ac-lf-email','ac-lf-company'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('keydown', function(e){
      if (e.key === 'Enter') startBtn.click();
    });
  });

})();
