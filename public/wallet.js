/* Halcor wallet sign-in: pick a wallet, sign one free message, done.
   Shared by the header button on every page, /holders and /studio. */
(function(){
  var K='kv_key', A='kv_wallet';
  function store(k,v){ try{ v==null?localStorage.removeItem(k):localStorage.setItem(k,v); }catch(e){} }
  function read(k){ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } }
  function hex(s){ return '0x'+Array.from(new TextEncoder().encode(s)).map(function(b){return b.toString(16).padStart(2,'0');}).join(''); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function post(path,body){
    return fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){ return r.json().then(function(d){ if(d&&d.error){ var e=new Error(d.error.message); e.code=d.error.code; throw e; } return d; }); });
  }
  function short(a){ return a?a.slice(0,6)+'…'+a.slice(-4):''; }
  var mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  // ---- wallets found in this browser (EIP-6963 plus the classic window objects) ----
  var found=[];
  function addFound(info,provider){
    if(!provider||found.some(function(f){ return f.provider===provider||(info.rdns&&f.rdns===info.rdns); })) return;
    found.push({name:info.name||'Browser wallet',icon:info.icon||'',rdns:info.rdns||'',provider:provider});
    if(modal&&modal.style.display==='flex') drawList();
  }
  window.addEventListener('eip6963:announceProvider',function(e){ var d=e.detail||{}; addFound(d.info||{},d.provider); });
  function scan(){
    try{ window.dispatchEvent(new Event('eip6963:requestProvider')); }catch(e){}
    var w=window, eth=w.ethereum;
    if(w.bitkeep&&w.bitkeep.ethereum) addFound({name:'Bitget Wallet',rdns:'com.bitget.web3'},w.bitkeep.ethereum);
    if(w.binancew3w&&w.binancew3w.ethereum) addFound({name:'Binance Wallet',rdns:'com.binance.wallet'},w.binancew3w.ethereum);
    if(w.okxwallet) addFound({name:'OKX Wallet',rdns:'com.okex.wallet'},w.okxwallet);
    if(w.trustwallet&&w.trustwallet.ethereum) addFound({name:'Trust Wallet',rdns:'com.trustwallet.app'},w.trustwallet.ethereum);
    if(eth){
      var n=eth.isBitKeep||eth.isBitgetWallet?'Bitget Wallet':eth.isBinance?'Binance Wallet':eth.isOkxWallet||eth.isOKExWallet?'OKX Wallet':eth.isTrust||eth.isTrustWallet?'Trust Wallet':eth.isCoinbaseWallet?'Coinbase Wallet':eth.isRabby?'Rabby':eth.isMetaMask?'MetaMask':'Browser wallet';
      addFound({name:n},eth);
    }
  }

  // ---- the wallets we list, with official links that open halcor.tech inside each app ----
  function here(){ var u=new URL(location.href); u.hash=''; u.searchParams.set('connect','1'); return u.toString(); }
  var WALLETS=[
    {id:'bitget',name:'Bitget Wallet',tag:'BG',bg:'#00f0ff',fg:'#003a3d',match:/bitget|bitkeep/i,
      open:function(u){ return 'https://bkcode.vip?action=dapp&url='+encodeURIComponent(u); },get:'https://web3.bitget.com/wallet-download?type=2'},
    {id:'binance',name:'Binance Wallet',tag:'BN',bg:'#f3ba2f',fg:'#1e1e1e',match:/binance/i,open:null,get:'https://www.binance.com/en/download'},
    {id:'okx',name:'OKX Wallet',tag:'OKX',bg:'#111111',fg:'#ffffff',match:/okx|okex/i,
      open:function(u){ return 'https://web3.okx.com/download?deeplink='+encodeURIComponent('okx://wallet/dapp/url?dappUrl='+encodeURIComponent(u)); },get:'https://web3.okx.com/download'},
    {id:'metamask',name:'MetaMask',tag:'MM',bg:'#f6851b',fg:'#ffffff',match:/metamask/i,
      open:function(u){ return 'https://link.metamask.io/dapp/'+u.replace(/^https?:\/\//,''); },get:'https://metamask.io/download/'},
    {id:'trust',name:'Trust Wallet',tag:'TW',bg:'#0500ff',fg:'#ffffff',match:/trust/i,
      open:function(u){ return 'https://link.trustwallet.com/open_url?coin_id=60&url='+encodeURIComponent(u); },get:'https://trustwallet.com/download'},
    {id:'coinbase',name:'Coinbase Wallet',tag:'CB',bg:'#0052ff',fg:'#ffffff',match:/coinbase/i,
      open:function(u){ return 'https://go.cb-w.com/dapp?cb_url='+encodeURIComponent(u); },get:'https://www.coinbase.com/wallet/downloads'}
  ];

  // ---- official wallet logos (open-source web3icons pack, pinned version), shown as images; initials stay if a logo cannot load ----
  var ICON_BASE='https://cdn.jsdelivr.net/npm/@web3icons/core@4.0.58/dist/svgs/';
  var ICONS={bitget:'exchanges/background/bitget.svg.js',binance:'exchanges/background/binance.svg.js',okx:'wallets/background/okx.svg.js',
    metamask:'wallets/background/metamask.svg.js',trust:'wallets/background/trust.svg.js',coinbase:'wallets/background/coinbase.svg.js'};
  var iconCache={};
  function logo(id){
    if(!ICONS[id]) return Promise.reject();
    if(!iconCache[id]) iconCache[id]=import(ICON_BASE+ICONS[id]).then(function(m){
      var svg=String(m&&m.default||''); if(svg.indexOf('<svg')<0) throw new Error('bad');
      return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    });
    return iconCache[id];
  }
  function fillLogos(root){
    root.querySelectorAll('[data-logo]').forEach(function(el){
      logo(el.getAttribute('data-logo')).then(function(src){
        var img=new Image(); img.alt=''; img.src=src;
        img.onload=function(){ el.textContent=''; el.style.background='transparent'; el.appendChild(img); };
      }).catch(function(){});
    });
  }

  // ---- modal ----
  var modal=null, pending=null;
  function css(){
    if(document.getElementById('hw-css')) return;
    var s=document.createElement('style'); s.id='hw-css';
    s.textContent='.hw-back{position:fixed;inset:0;z-index:999;background:rgba(23,19,14,.45);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:none;align-items:flex-end;justify-content:center;padding:0}'
      +'@media (min-width:640px){.hw-back{align-items:center;padding:20px}}'
      +'.hw-box{width:100%;max-width:420px;max-height:88vh;overflow:auto;background:#fffdf8;border:1px solid #e8dfcf;border-radius:22px 22px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));font-family:"Inter Tight",system-ui,sans-serif;color:#17130e;box-shadow:0 30px 80px rgba(23,19,14,.25)}'
      +'@media (min-width:640px){.hw-box{border-radius:22px}}'
      +'.hw-head{display:flex;justify-content:space-between;align-items:center;gap:10px}.hw-head b{font-size:20px;font-weight:500;letter-spacing:-.02em}'
      +'.hw-x{border:0;background:#f4ede0;width:34px;height:34px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer;color:#17130e}'
      +'.hw-sub{font-size:13.5px;color:#6f6658;margin:6px 0 14px;line-height:1.5}'
      +'.hw-lbl{font:500 10.5px "JetBrains Mono",monospace;letter-spacing:.12em;text-transform:uppercase;color:#6f6658;margin:14px 0 8px}'
      +'.hw-list{display:flex;flex-direction:column;gap:8px}'
      +'.hw-w{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:11px 12px;border:1px solid #e8dfcf;border-radius:14px;background:#fbf6ec;cursor:pointer;font:500 15px "Inter Tight",system-ui,sans-serif;color:#17130e;text-decoration:none}'
      +'.hw-w:hover{border-color:#ff8a4f;background:#fff1e6}'
      +'.hw-i{width:36px;height:36px;border-radius:10px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font:600 11px "JetBrains Mono",monospace;letter-spacing:.02em;overflow:hidden}'
      +'.hw-i img{width:100%;height:100%;object-fit:cover}'
      +'.hw-n{flex:1}.hw-t{font:500 10.5px "JetBrains Mono",monospace;letter-spacing:.06em;text-transform:uppercase;padding:4px 8px;border-radius:999px;background:#ece3d3;color:#4d463c}'
      +'.hw-t.on{background:#e4f3ea;color:#1f6b3f}'
      +'.hw-msg{font-size:14px;margin-top:12px;color:#4d463c;min-height:1px}.hw-msg.err{color:#b4380c}'
      +'.hw-steps{margin:10px 0 0;padding-left:20px;font-size:14px;line-height:1.6;color:#4d463c}'
      +'.hw-btn{display:inline-flex;margin-top:10px;font:500 13px "Inter Tight",system-ui,sans-serif;padding:10px 16px;border-radius:10px;border:1px solid #17130e;background:#17130e;color:#fbf6ec;cursor:pointer;text-decoration:none}'
      +'.hw-safe{font-size:12.5px;color:#6b4a12;background:#fff7e8;border:1px solid #f3dcb0;border-radius:12px;padding:10px 12px;margin-top:14px;line-height:1.5}';
    document.head.appendChild(s);
  }
  function build(){
    css();
    modal=document.createElement('div'); modal.className='hw-back'; modal.setAttribute('role','dialog'); modal.setAttribute('aria-modal','true'); modal.setAttribute('aria-label','Connect a wallet');
    modal.innerHTML='<div class="hw-box"><div class="hw-head"><b>Connect a wallet</b><button class="hw-x" type="button" aria-label="Close">×</button></div>'
      +'<p class="hw-sub">Pick your wallet, then sign one free message. It is not a transaction and moves no tokens.</p>'
      +'<div id="hw-body"></div><p class="hw-msg" id="hw-msg"></p>'
      +'<div class="hw-safe">Halcor only asks you to sign a message that starts with "Sign in to Halcor". Never approve a transaction or share your seed phrase.</div></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click',function(e){ if(e.target===modal) close(); });
    modal.querySelector('.hw-x').onclick=close;
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&modal.style.display==='flex') close(); });
  }
  function say(t,err){ var m=document.getElementById('hw-msg'); if(m){ m.className='hw-msg'+(err?' err':''); m.textContent=t||''; } }
  function icon(w){ return '<span class="hw-i" data-logo="'+w.id+'" style="background:'+w.bg+';color:'+w.fg+'">'+esc(w.tag)+'</span>'; }
  function foundFor(w){ return found.filter(function(f){ return w.match.test(f.name)||w.match.test(f.rdns); })[0]; }
  function drawList(){
    var body=document.getElementById('hw-body'); if(!body) return;
    var html='';
    var extra=found.filter(function(f){ return !WALLETS.some(function(w){ return w.match.test(f.name)||w.match.test(f.rdns); }); });
    if(found.length){
      html+='<div class="hw-lbl">In this browser</div><div class="hw-list">'
        +found.map(function(f,i){ var w=WALLETS.filter(function(x){ return x.match.test(f.name)||x.match.test(f.rdns); })[0];
          var ic=f.icon?'<span class="hw-i"><img src="'+esc(f.icon)+'" alt=""></span>':(w?icon(w):'<span class="hw-i" style="background:#17130e;color:#fbf6ec">0x</span>');
          return '<button class="hw-w" type="button" data-f="'+i+'">'+ic+'<span class="hw-n">'+esc(f.name)+'</span><span class="hw-t on">Ready</span></button>'; }).join('')+'</div>';
    }
    var rest=WALLETS.filter(function(w){ return !foundFor(w); });
    if(rest.length){
      html+='<div class="hw-lbl">'+(found.length?'Other wallets':'Choose your wallet')+'</div><div class="hw-list">'
        +rest.map(function(w){ return '<button class="hw-w" type="button" data-w="'+w.id+'">'+icon(w)+'<span class="hw-n">'+esc(w.name)+'</span><span class="hw-t">'+(mobile?'Open app':'Get')+'</span></button>'; }).join('')+'</div>';
    }
    html+='<div class="hw-lbl">No wallet browser?</div><div class="hw-list"><a class="hw-w" href="/holders#manual" data-manual="1"><span class="hw-i" style="background:#f4ede0;color:#4d463c">✎</span><span class="hw-n">Sign in another app</span><span class="hw-t">Manual</span></a></div>';
    body.innerHTML=html;
    fillLogos(body);
    body.querySelectorAll('[data-f]').forEach(function(b){ b.onclick=function(){ useProvider(found[+b.dataset.f]); }; });
    body.querySelectorAll('[data-w]').forEach(function(b){ b.onclick=function(){ pickWallet(WALLETS.filter(function(w){ return w.id===b.dataset.w; })[0]); }; });
    var man=body.querySelector('[data-manual]'); if(man) man.onclick=function(e){ if(location.pathname.replace(/\.html$/,'')==='/holders'){ e.preventDefault(); close(); var m=document.getElementById('manual'); if(m){ m.style.display='block'; m.scrollIntoView({behavior:'smooth'}); } } };
  }
  function pickWallet(w){
    var body=document.getElementById('hw-body'), link=here();
    if(mobile&&w.open){ say('Opening '+w.name+'… Then tap Connect wallet again inside the app.'); location.href=w.open(link); return; }
    var steps=mobile
      ? '<ol class="hw-steps"><li>Open the <b>'+esc(w.name.replace(' Wallet',''))+'</b> app and go to its Web3 wallet.</li><li>Open the browser (Discover / dApps) in the app.</li><li>Paste <b>halcor.tech/holders</b> and tap Connect wallet.</li></ol>'
      : '<p class="hw-sub" style="margin:8px 0 0">'+esc(w.name)+' was not found in this browser. Install its browser extension, then reload this page. On a phone, open halcor.tech in the wallet app\'s browser.</p>';
    body.innerHTML='<div style="display:flex;align-items:center;gap:10px;margin-top:6px">'+icon(w)+'<b style="font-size:16px;font-weight:500">'+esc(w.name)+'</b></div>'+steps
      +'<p><button class="hw-btn" type="button" id="hw-copy">Copy link</button> <a class="hw-btn" style="background:transparent;color:#17130e" href="'+esc(w.get)+'" target="_blank" rel="noopener">Get '+esc(w.name)+'</a></p>'
      +'<p><button class="hw-x" type="button" id="hw-backl" style="width:auto;padding:0 14px;border-radius:999px;font-size:13px;margin-top:10px">← All wallets</button></p>';
    fillLogos(body);
    document.getElementById('hw-copy').onclick=function(){ var u=location.origin+'/holders'; (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){ say('Link copied: '+u); }).catch(function(){ say(u); }); };
    document.getElementById('hw-backl').onclick=function(){ say(''); drawList(); };
  }
  function useProvider(f){
    signIn(f.provider,function(t){ say(t); }).then(function(d){ close(true); if(pending){ pending.resolve(d); pending=null; } })
      .catch(function(e){ say(e.message||'Something went wrong.',true); });
  }
  function open(){
    if(!modal) build();
    scan(); say(''); Object.keys(ICONS).forEach(function(k){ logo(k).catch(function(){}); }); drawList(); modal.style.display='flex'; document.documentElement.style.overflow='hidden';
    setTimeout(drawList,350);
    return new Promise(function(res,rej){ if(pending) pending.reject(cancelErr()); pending={resolve:res,reject:rej}; });
  }
  function cancelErr(){ var e=new Error('Closed.'); e.code='closed'; return e; }
  function close(ok){ if(modal) modal.style.display='none'; document.documentElement.style.overflow=''; if(!ok&&pending){ pending.reject(cancelErr()); pending=null; } }

  // ---- sign-in with a chosen provider ----
  function signIn(eth,onStep){
    var addr;
    onStep&&onStep('Open your wallet…');
    return eth.request({method:'eth_requestAccounts'}).then(function(a){
      addr=String(a[0]||'').toLowerCase();
      return post('/api/v1/wallet/challenge',{address:addr});
    }).then(function(c){
      onStep&&onStep('Sign the message in your wallet. It is free and is not a transaction.');
      return eth.request({method:'personal_sign',params:[hex(c.message),addr]});
    }).then(function(sig){
      onStep&&onStep('Checking your $HALC balance…');
      return post('/api/v1/wallet/login',{address:addr,signature:sig});
    }).then(finish).catch(function(e){
      if(e&&(e.code===4001||e.code==='ACTION_REJECTED')){ var x=new Error('You cancelled in the wallet.'); x.code='cancelled'; throw x; }
      throw e;
    });
  }
  function paint(){
    var a=read(A);
    document.querySelectorAll('[data-wallet-btn]').forEach(function(b){
      b.textContent=a?short(a):'Connect wallet';
      b.classList.toggle('on',!!a);
    });
  }
  function finish(d){ store(K,d.key); store(A,d.address); paint(); document.dispatchEvent(new CustomEvent('halcor:wallet',{detail:d})); return d; }

  var HW={
    key:function(){ return read(K); },
    address:function(){ return read(A); },
    short:short,
    // Opens the wallet picker. Resolves with {key,address,holder} after sign-in.
    connect:function(){ return open(); },
    message:function(address){ return post('/api/v1/wallet/challenge',{address:String(address).toLowerCase()}).then(function(c){ return c.message; }); },
    finishManual:function(address,signature){ return post('/api/v1/wallet/login',{address:String(address).toLowerCase(),signature:signature}).then(finish); },
    disconnect:function(){ store(K,null); store(A,null); paint(); document.dispatchEvent(new CustomEvent('halcor:wallet',{detail:null})); }
  };
  window.HalcorWallet=HW;
  // Share to X: opens the X composer with the text and link; nothing is posted without the person confirming in X.
  window.halcorShare=function(text,url){
    var u='https://x.com/intent/post?text='+encodeURIComponent(String(text||'').slice(0,240))+'&url='+encodeURIComponent(url||'https://halcor.tech');
    var w=window.open(u,'_blank','noopener'); if(!w) location.href=u;
  };

  function boot(){
    paint(); scan();
    // Header button: open the picker when signed out; go to /holders when signed in.
    document.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('[data-wallet-btn]'); if(!b||read(A)) return;
      e.preventDefault();
      HW.connect().then(function(){ var p=location.pathname.replace(/\.html$/,''); if(p!=='/holders'&&p!=='/studio') location.href='/holders'; }).catch(function(){});
    });
    // Arrived from a wallet app link: show the picker straight away.
    try{ var u=new URL(location.href); if(u.searchParams.get('connect')==='1'){ u.searchParams.delete('connect'); history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);
      if(!read(A)) setTimeout(function(){ document.dispatchEvent(new CustomEvent('halcor:autoconnect')); if(!document.documentElement.hasAttribute('data-hw-own')) HW.connect().catch(function(){}); },400); } }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
