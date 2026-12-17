/* Halcor Markdown: small, safe renderer for chat answers (escapes all HTML first). */
(function(){
  var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  function inline(t){
    var codes=[]; t=t.replace(/`([^`\n]+)`/g,function(_,c){ codes.push(c); return '\u0000'+(codes.length-1)+'\u0000'; });
    t=esc(t);
    t=t.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g,function(_,a,u){ return '<a href="'+u+'" target="_blank" rel="noopener nofollow">'+a+'</a>'; });
    t=t.replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?'"])/g,function(_,p,u){ return p+'<a href="'+u+'" target="_blank" rel="noopener nofollow">'+u+'</a>'; });
    t=t.replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/__([^_\n]+)__/g,'<strong>$1</strong>')
       .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g,'$1<em>$2</em>').replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g,'$1<em>$2</em>')
       .replace(/~~([^~\n]+)~~/g,'<del>$1</del>');
    return t.replace(/\u0000(\d+)\u0000/g,function(_,i){ return '<code>'+esc(codes[+i])+'</code>'; });
  }
  function cells(line){ return line.trim().replace(/^\||\|$/g,'').split('|').map(function(c){return c.trim();}); }
  function render(src){
    var lines=String(src||'').replace(/\r/g,'').split('\n'), out=[], i=0, para=[];
    function flush(){ if(para.length){ out.push('<p>'+inline(para.join('\n')).replace(/\n/g,'<br>')+'</p>'); para=[]; } }
    while(i<lines.length){
      var l=lines[i], m;
      if((m=l.match(/^\s*```\s*([\w+#.-]*)/))){ flush(); var lang=m[1]||'', code=[]; i++;
        while(i<lines.length&&!/^\s*```\s*$/.test(lines[i])){ code.push(lines[i]); i++; } i++;
        out.push('<div class="code"><div class="code-h"><span>'+esc(lang||'code')+'</span><button type="button" class="cp">Copy</button></div><pre><code>'+esc(code.join('\n'))+'</code></pre></div>'); continue; }
      if(/^\s*$/.test(l)){ flush(); i++; continue; }
      if((m=l.match(/^(#{1,6})\s+(.*)$/))){ flush(); var n=Math.min(m[1].length+2,6); out.push('<h'+n+'>'+inline(m[2])+'</h'+n+'>'); i++; continue; }
      if(/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)){ flush(); out.push('<hr>'); i++; continue; }
      if(/^\s*\|.*\|\s*$/.test(l)&&i+1<lines.length&&/^\s*\|?\s*:?-{2,}/.test(lines[i+1])){ flush();
        var head=cells(l), rows=[]; i+=2; while(i<lines.length&&/^\s*\|.*\|\s*$/.test(lines[i])){ rows.push(cells(lines[i])); i++; }
        out.push('<div class="tbl"><table><thead><tr>'+head.map(function(c){return '<th>'+inline(c)+'</th>';}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+inline(c)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>'); continue; }
      if(/^\s*>/.test(l)){ flush(); var q=[]; while(i<lines.length&&/^\s*>/.test(lines[i])){ q.push(lines[i].replace(/^\s*>\s?/,'')); i++; } out.push('<blockquote>'+render(q.join('\n'))+'</blockquote>'); continue; }
      if(/^\s*([-*+]|\d+[.)])\s+/.test(l)){ flush();
        var ordered=/^\s*\d/.test(l), items=[], base=l.match(/^\s*/)[0].length;
        while(i<lines.length){ var li=lines[i], ind=li.match(/^\s*/)[0].length, mm=li.match(/^\s*([-*+]|\d+[.)])\s+(.*)$/);
          if(mm&&ind<=base+1){ if(/^\d/.test(mm[1])!==ordered) break; items.push([mm[2]]); i++; }
          else if(items.length&&!/^\s*$/.test(li)&&ind>base){ items[items.length-1].push(li.slice(Math.min(ind,base+2))); i++; }
          else if(items.length&&/^\s*$/.test(li)&&i+1<lines.length&&/^\s*([-*+]|\d+[.)])\s+/.test(lines[i+1])&&lines[i+1].match(/^\s*/)[0].length<=base+1&&/^\s*\d/.test(lines[i+1])===ordered){ i++; }
          else break; }
        var tag=ordered?'ol':'ul';
        out.push('<'+tag+'>'+items.map(function(it){ var rest=it.slice(1).join('\n'); return '<li>'+inline(it[0])+(rest.trim()?render(rest):'')+'</li>'; }).join('')+'</'+tag+'>'); continue; }
      para.push(l); i++;
    }
    flush(); return out.join('');
  }
  window.halcorMd=render;
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('.code .cp'); if(!b) return;
    var t=b.closest('.code').querySelector('code').textContent;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ b.textContent='Copied'; setTimeout(function(){ b.textContent='Copy'; },1400); }).catch(function(){}); });
})();
