/* Halcor wallet sign-in: connect, sign one free message, done. Shared by the header button, /holders and /studio. */
(function(){
  var K='kv_key', A='kv_wallet';
  function store(k,v){ try{ v==null?localStorage.removeItem(k):localStorage.setItem(k,v); }catch(e){} }
  function read(k){ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } }
  function hex(s){ return '0x'+Array.from(new TextEncoder().encode(s)).map(function(b){return b.toString(16).padStart(2,'0');}).join(''); }
  function post(path,body){
    return fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){ return r.json().then(function(d){ if(d&&d.error){ var e=new Error(d.error.message); e.code=d.error.code; throw e; } return d; }); });
  }
  function short(a){ return a?a.slice(0,6)+'…'+a.slice(-4):''; }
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
    // Wallet in this browser (Bitget, MetaMask, Rabby, Coinbase…)
    connect:function(onStep){
      var eth=window.ethereum, addr;
      if(!eth){ var e=new Error('No wallet found in this browser. Open halcor.tech in your wallet app (Bitget Wallet, MetaMask, Rabby…) or use "Sign in another app".'); e.code='no_wallet'; return Promise.reject(e); }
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
    },
    // Signing in another app: get the message, then send the signature back
    message:function(address){ return post('/api/v1/wallet/challenge',{address:String(address).toLowerCase()}).then(function(c){ return c.message; }); },
    finishManual:function(address,signature){ return post('/api/v1/wallet/login',{address:String(address).toLowerCase(),signature:signature}).then(finish); },
    disconnect:function(){ store(K,null); store(A,null); paint(); document.dispatchEvent(new CustomEvent('halcor:wallet',{detail:null})); }
  };
  window.HalcorWallet=HW;
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',paint); else paint();
})();
