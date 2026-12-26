# Builds the app pages from parts so the header and footer stay identical.
import os, re
SRC=os.path.dirname(__file__); OUT=os.path.join(SRC,'..','public')
NAV=[('/','Home'),('/use-cases','Use cases'),('/tools','Tools'),('/scope','Scope'),('/readiness','Readiness'),('/roi','ROI'),('/insights','Insights'),('/playground','Playground'),('/docs','API Docs'),('/dashboard','Dashboard'),('/chat','Chat'),('/agents','Agents'),('/pulse','Pulse'),('/holders','Holders'),('/studio','Studio'),('/arena','Arena'),('/burn','Burn'),('/status','Status')]
def head(title,desc,path):
    nav=''.join(f'<a href="{h}"'+(' aria-current="page"' if h==path or (h!='/' and path.startswith(h+'/')) else '')+f'>{n}</a>' for h,n in NAV)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#fbf6ec">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Halcor">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://halcor.tech/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@halcorHQ">
<meta name="twitter:image" content="https://halcor.tech/og.jpg">
<link rel="icon" type="image/png" href="/mark.png">
<link rel="alternate" type="application/rss+xml" title="Halcor changelog" href="https://halcor.tech/changelog.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,300;0,400;0,500;0,600;1,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/kv.css">
<script src="/wallet.js" defer></script>
'''
def bar(path):
    nav=''.join(f'<a href="{h}"'+(' aria-current="page"' if h==path or (h!='/' and path.startswith(h+'/')) else '')+f'>{n}</a>' for h,n in NAV)
    return f'''<header class="top"><div class="wrap"><a class="logo" href="/" aria-label="Halcor home"><img src="/mark.png" alt=""><b>HALCOR</b></a><nav class="nav" aria-label="Main">{nav}</nav><a class="wbtn" href="/holders" data-wallet-btn>Connect wallet</a></div></header>'''
FOOT='''<footer class="foot"><div class="wrap"><a class="logo" href="/"><img src="/mark.png" alt="" style="width:26px;height:26px"><b style="font-size:12px">HALCOR</b></a><nav><a href="/use-cases">Use cases</a><a href="/tools">Tools</a><a href="/readiness">AI Readiness Check</a><a href="/scope">Project Scoper</a><a href="/roi">ROI Calculator</a><a href="/insights">Insights</a><a href="/playground">Playground</a><a href="/docs">API Docs</a><a href="/dashboard">Dashboard</a><a href="/chat">Chat</a><a href="/agents">Agents</a><a href="/pulse">Pulse</a><a href="/holders">$HALC holders</a><a href="/studio">Holder Studio</a><a href="/arena">Model Arena</a><a href="/burn">Burn tracker</a><a href="/status">Status</a><a href="/changelog">Changelog</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="https://x.com/halcorHQ" rel="noopener">X · @halcorHQ</a><a href="https://github.com/halcorhq/halcor" rel="noopener">GitHub</a></nav><span class="label">© 2026 Halcor</span></div><div class="bigmark" aria-hidden="true"><svg viewBox="0 0 33 7" preserveAspectRatio="xMidYMax meet" shape-rendering="crispEdges"><rect x="0" y="0" width="1.01" height="1.01" fill="#ffd23f" style="--k:0"/><rect x="0" y="1" width="1.01" height="1.01" fill="#ffc21a" style="--k:0"/><rect x="0" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:0"/><rect x="1" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:1"/><rect x="2" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:2"/><rect x="3" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:3"/><rect x="0" y="3" width="1.01" height="1.01" fill="#ff8a1f" style="--k:0"/><rect x="4" y="3" width="1.01" height="1.01" fill="#ff8a1f" style="--k:4"/><rect x="0" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:0"/><rect x="4" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:4"/><rect x="0" y="5" width="1.01" height="1.01" fill="#ff5a1f" style="--k:0"/><rect x="4" y="5" width="1.01" height="1.01" fill="#ff5a1f" style="--k:4"/><rect x="0" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:0"/><rect x="4" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:4"/><rect x="7" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:7"/><rect x="8" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:8"/><rect x="9" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:9"/><rect x="10" y="3" width="1.01" height="1.01" fill="#ff8a1f" style="--k:10"/><rect x="7" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:7"/><rect x="8" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:8"/><rect x="9" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:9"/><rect x="10" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:10"/><rect x="6" y="5" width="1.01" height="1.01" fill="#ff5a1f" style="--k:6"/><rect x="10" y="5" width="1.01" height="1.01" fill="#ff5a1f" style="--k:10"/><rect x="7" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:7"/><rect x="8" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:8"/><rect x="9" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:9"/><rect x="10" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:10"/><rect x="12" y="0" width="1.01" height="1.01" fill="#ffd23f" style="--k:12"/><rect x="13" y="0" width="1.01" height="1.01" fill="#ffd23f" style="--k:13"/><rect x="13" y="1" width="1.01" height="1.01" fill="#ffc21a" style="--k:13"/><rect x="13" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:13"/><rect x="13" y="3" width="1.01" height="1.01" fill="#ff8a1f" style="--k:13"/><rect x="13" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:13"/><rect x="13" y="5" width="1.01" height="1.01" fill="#ff5a1f" style="--k:13"/><rect x="12" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:12"/><rect x="13" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:13"/><rect x="14" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:14"/><rect x="17" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:17"/><rect x="18" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:18"/><rect x="19" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:19"/><rect x="20" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:20"/><rect x="16" y="3" width="1.01" height="1.01" fill="#ff8a1f" style="--k:16"/><rect x="16" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:16"/><rect x="16" y="5" width="1.01" height="1.01" fill="#ff5a1f" style="--k:16"/><rect x="17" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:17"/><rect x="18" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:18"/><rect x="19" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:19"/><rect x="20" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:20"/><rect x="23" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:23"/><rect x="24" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:24"/><rect x="25" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:25"/><rect x="22" y="3" width="1.01" height="1.01" fill="#ff8a1f" style="--k:22"/><rect x="26" y="3" width="1.01" height="1.01" fill="#ff8a1f" style="--k:26"/><rect x="22" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:22"/><rect x="26" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:26"/><rect x="22" y="5" width="1.01" height="1.01" fill="#ff5a1f" style="--k:22"/><rect x="26" y="5" width="1.01" height="1.01" fill="#ff5a1f" style="--k:26"/><rect x="23" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:23"/><rect x="24" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:24"/><rect x="25" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:25"/><rect x="28" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:28"/><rect x="30" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:30"/><rect x="31" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:31"/><rect x="32" y="2" width="1.01" height="1.01" fill="#ffa41f" style="--k:32"/><rect x="28" y="3" width="1.01" height="1.01" fill="#ff8a1f" style="--k:28"/><rect x="29" y="3" width="1.01" height="1.01" fill="#ff8a1f" style="--k:29"/><rect x="28" y="4" width="1.01" height="1.01" fill="#ff6a1f" style="--k:28"/><rect x="28" y="5" width="1.01" height="1.01" fill="#ff5a1f" style="--k:28"/><rect x="28" y="6" width="1.01" height="1.01" fill="#e8310e" style="--k:28"/></svg></div></footer>'''
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.part.html'): continue
    raw=open(os.path.join(SRC,f)).read()
    meta=dict(re.findall(r'^@(\w+):\s*(.*)$',raw.split('---',1)[0],re.M))
    body=raw.split('---',1)[1]
    css=''
    m=re.search(r'<style>.*?</style>',body,re.S)
    if m: css=m.group(0); body=body.replace(css,'')
    html=head(meta['title'],meta['desc'],meta['path'])+css+'\n</head>\n<body>\n'+bar(meta['path'])+body+FOOT+'\n</body>\n</html>\n'
    out=meta.get('file') or f.replace('.part.html','.html')
    os.makedirs(os.path.dirname(os.path.join(OUT,out)),exist_ok=True)
    open(os.path.join(OUT,out),'w').write(html)
    print('built',out)


# ---- RSS feed from changelog ----
import re as _re, html as _html
from datetime import datetime as _dt
_c=open(os.path.join(os.path.dirname(__file__),'changelog.part.html')).read()
_items=[]
for _id,_d,_t,_ul in _re.findall(r'<div class="ent" id="([^"]+)"><span class="label">([^<]+)</span><h2>(.*?)</h2><ul>(.*?)</ul>',_c,_re.S):
    _li=[_html.unescape(_re.sub('<[^>]+>','',x)) for x in _re.findall(r'<li>(.*?)</li>',_ul,_re.S)]
    _pd=_dt.strptime(_d,'%d %b %Y').strftime('%a, %d %b %Y 09:00:00 +0000')
    _blk=_c.split('id="'+_id+'"',1)[1].split('<div class="ent"',1)[0]
    _cm=_re.search(r'https://github\.com/[\w.-]+/[\w.-]+/(?:commit|pull)/\w+',_blk)
    _desc=_html.escape('\n'.join('- '+x for x in _li)+('\nCommit: '+_cm.group(0) if _cm else ''))
    _items.append(f'<item><title>{_html.escape(_html.unescape(_t))}</title><link>https://halcor.tech/changelog#{_id}</link><guid isPermaLink="true">https://halcor.tech/changelog#{_id}</guid><pubDate>{_pd}</pubDate><description>{_desc}</description></item>')
_last=_items and _re.search(r'<pubDate>(.*?)</pubDate>',_items[0]).group(1)
open(os.path.join(OUT,'changelog.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Halcor changelog</title><link>https://halcor.tech/changelog</link><description>Every Halcor release, one dated entry per change.</description><language>en</language><lastBuildDate>'+(_last or '')+'</lastBuildDate><atom:link href="https://halcor.tech/changelog.xml" rel="self" type="application/rss+xml"/>'+''.join(_items)+'</channel></rss>\n')
print('rss items',len(_items))
