#!/usr/bin/env python3
"""Будує розділ «Новини» з файлів news/src/*.md.

Формат файлу news/src/РРРР-ММ-ДД-slug.md:
---
title: Заголовок
description: Короткий опис для Google (до ~160 символів)
image: назва-фото.jpg
tags: Тег1, Тег2
---
Текст новини. **жирний**, [посилання](/url), ## підзаголовок, - список.

Запуск: python3 tools/news.py  (з кореня репозиторію)
"""
import glob, html, json, os, re
from datetime import datetime, timezone

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = 'https://uwell.kyiv.ua/'
ARW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
MONTHS = ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня']


def read(p):
    return open(os.path.join(R, p), encoding='utf-8').read()


def write(p, s):
    open(os.path.join(R, p), 'w', encoding='utf-8').write(s)


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', lambda m: f'<a href="{m.group(2)}">{m.group(1)}</a>', t)
    return t


def md(src):
    out, lst = [], False
    for line in src.strip().split('\n'):
        l = line.rstrip()
        if l.startswith('- '):
            if not lst:
                out.append('<ul>'); lst = True
            out.append(f'<li>{inline(l[2:])}</li>'); continue
        if lst:
            out.append('</ul>'); lst = False
        if not l:
            continue
        if l.startswith('## '):
            out.append(f'<h2>{inline(l[3:])}</h2>')
        elif re.fullmatch(r'\[[^\]]+\]\([^)]+\)', l):
            m = re.match(r'\[([^\]]+)\]\(([^)]+)\)', l)
            out.append(f'<p><a class="btn" href="{m.group(2)}">{html.escape(m.group(1))} {ARW}</a></p>')
        else:
            out.append(f'<p>{inline(l)}</p>')
    if lst:
        out.append('</ul>')
    return '\n'.join(out)


def load():
    posts = []
    for f in sorted(glob.glob(os.path.join(R, 'news/src/*.md'))):
        s = open(f, encoding='utf-8').read()
        m = re.match(r'---\n(.*?)\n---\n(.*)', s, re.S)
        meta = dict(re.findall(r'^(\w+):\s*(.*)$', m.group(1), re.M))
        name = os.path.basename(f)[:-3]
        date = name[:10]
        slug = name[11:]
        posts.append(dict(slug=slug, date=date, title=meta['title'].strip(), desc=meta.get('description', '').strip(),
                          image=meta.get('image', 'hero-production.jpg').strip(),
                          tags=[x.strip() for x in meta.get('tags', '').split(',') if x.strip()], body=md(m.group(2))))
    posts.sort(key=lambda p: p['date'], reverse=True)
    return posts


def hdate(d):
    y, m, dd = d.split('-')
    return f'{int(dd)} {MONTHS[int(m)-1]} {y}'


def shell():
    src = read('studio.html')
    header = src[src.index('<div class="progress"'):src.index('<main>')].replace(' aria-current=page', '')
    footer = src[src.index('<footer>'):src.index('<script>(()=>{const L=')]
    links = re.findall(r'<link rel="(?:manifest|apple-touch-icon)"[^>]*>\n|<meta name="(?:apple-mobile-web-app-[^"]*|mobile-web-app-capable)"[^>]*>\n', src)
    css = re.search(r'<link rel="stylesheet" href="style.css[^"]*">', src).group(0)
    return header, footer, ''.join(links), css


CSS = '''<style>
.nw-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
.nw-card{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:24px;overflow:hidden;background:var(--card);text-decoration:none;color:inherit;transition:transform .3s,border-color .3s}
.nw-card:hover{transform:translateY(-4px);border-color:rgba(227,6,19,.55)}
.nw-card img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}
.nw-card div{padding:18px 20px 22px;display:flex;flex-direction:column;gap:8px}
.nw-card h3{margin:0;font-size:clamp(18px,1.6vw,21px);line-height:1.3}.nw-card p{margin:0;color:var(--mute);font-size:15px}
.nw-meta{font-size:13px;color:#ff4b55;font-weight:800}
.nw-art{max-width:780px}.nw-art img.cover{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:24px;margin:22px 0 8px}
.nw-art .body{font-size:18px;line-height:1.75;color:#dcdce0}.nw-art .body h2{font-size:clamp(22px,2.4vw,28px);margin:34px 0 10px;color:#fff}
.nw-art .body a:not(.btn){color:#ff4b55}.nw-art .body ul{padding-left:22px}.nw-art .body li{margin:6px 0}
.crumbs{font-size:13px;color:var(--mute);margin-bottom:14px}.crumbs a{color:var(--mute);text-decoration:none}
.nw-more{margin-top:50px}
</style>
'''


def head(title, desc, url, image, extra=''):
    _, _, app, css = SH
    return f'''<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<base href="/">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<link rel="alternate" type="application/rss+xml" title="Новини UWELL" href="{B}news/feed.xml">
<meta property="og:type" content="{'article' if '/news/' in url else 'website'}">
<meta property="og:site_name" content="UWELL">
<meta property="og:locale" content="uk_UA">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{B}{image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#070707">
<link rel="icon" href="favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet">
{css}
{CSS}{extra}{app}</head>
<body>
'''


def card(p):
    return (f'<a class="nw-card rv" href="news/{p["slug"]}"><img src="{p["image"]}" alt="{html.escape(p["title"])}" loading="lazy">'
            f'<div><span class="nw-meta">{hdate(p["date"])}{" · " + html.escape(p["tags"][0]) if p["tags"] else ""}</span>'
            f'<h3>{html.escape(p["title"])}</h3><p>{html.escape(p["desc"])}</p></div></a>')


def build():
    global SH
    SH = shell()
    header, footer, _, _ = SH
    posts = load()
    os.makedirs(os.path.join(R, 'news'), exist_ok=True)
    org = {"@type": "Organization", "name": "UWELL", "url": B, "logo": {"@type": "ImageObject", "url": B + "uwell-prod-logo.png"}}
    for i, p in enumerate(posts):
        url = f'{B}news/{p["slug"]}'
        ld = [{"@context": "https://schema.org", "@type": "NewsArticle", "headline": p['title'][:110], "description": p['desc'],
               "image": [B + p['image']], "datePublished": p['date'] + 'T10:00:00+02:00', "dateModified": p['date'] + 'T10:00:00+02:00',
               "author": org, "publisher": org, "mainEntityOfPage": url, "inLanguage": "uk", "keywords": p['tags']},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": "Головна", "item": B},
                  {"@type": "ListItem", "position": 2, "name": "Новини", "item": B + "news"},
                  {"@type": "ListItem", "position": 3, "name": p['title'], "item": url}]}]
        extra = ''.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False) + '</script>\n' for x in ld)
        extra += f'<meta property="article:published_time" content="{p["date"]}T10:00:00+02:00">\n'
        more = [q for q in posts if q is not p][:3]
        page = head(p['title'] + ' | Новини UWELL', p['desc'], url, p['image'], extra) + header + f'''<main><section class="phead"><div class="wrap"><article class="nw-art rv">
<nav class="crumbs" aria-label="Навігація"><a href="./">Головна</a> / <a href="news">Новини</a></nav>
<span class="eyebrow"><time datetime="{p['date']}">{hdate(p['date'])}</time>{' · ' + ' · '.join(html.escape(t) for t in p['tags']) if p['tags'] else ''}</span>
<h1 style="margin-top:14px">{html.escape(p['title'])}</h1>
<img class="cover" src="{p['image']}" alt="{html.escape(p['title'])}">
<div class="body">{p['body']}</div>
</article>''' + (f'<div class="nw-more"><span class="eyebrow">Інші новини</span><div class="nw-list" style="margin-top:18px">{"".join(card(q) for q in more)}</div></div>' if more else '') + '''</div></section></main>
''' + footer + '</body>\n</html>\n'
        write(f'news/{p["slug"]}.html', page)
    # list page
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Новини UWELL", "url": B + "news",
          "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f'{B}news/{p["slug"]}'} for i, p in enumerate(posts)]}}
    lst = head('Новини UWELL — студія звукозапису та музичний лейбл, Київ', 'Новини студії звукозапису й музичного лейблу UWELL у Києві: релізи артистів, події, нові послуги, акції та подарункові сертифікати.',
               B + 'news', 'hero-production.jpg', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n') + header + f'''<main><section class="phead"><div class="wrap">
<div class="rv" style="margin-bottom:clamp(24px,3vw,40px)"><span class="eyebrow">Новини</span><h1 style="margin-top:14px">Що нового в <span class="r">UWELL</span></h1><p class="lead">Релізи артистів, події, нові послуги й акції студії.</p></div>
<div class="nw-list">{''.join(card(p) for p in posts)}</div></div></section></main>
''' + footer + '</body>\n</html>\n'
    write('news.html', lst)
    # RSS
    now = datetime.now(timezone.utc).strftime('%a, %d %b %Y %H:%M:%S +0000')
    items = ''.join(f'''<item><title>{html.escape(p['title'])}</title><link>{B}news/{p['slug']}</link><guid>{B}news/{p['slug']}</guid><pubDate>{datetime.strptime(p['date'], '%Y-%m-%d').strftime('%a, %d %b %Y')} 10:00:00 +0200</pubDate><description>{html.escape(p['desc'])}</description></item>
''' for p in posts)
    write('news/feed.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Новини UWELL</title><link>{B}news</link><description>Новини студії звукозапису та лейблу UWELL, Київ</description><language>uk</language><lastBuildDate>{now}</lastBuildDate>\n{items}</channel></rss>\n')
    # sitemap
    sm = read('sitemap.xml')
    sm = re.sub(r'  <url><loc>https://uwell\.kyiv\.ua/news[^<]*</loc>.*?</url>\n', '', sm)
    add = f'  <url><loc>{B}news</loc><lastmod>{posts[0]["date"]}</lastmod><priority>0.7</priority></url>\n' + ''.join(
        f'  <url><loc>{B}news/{p["slug"]}</loc><lastmod>{p["date"]}</lastmod><priority>0.6</priority></url>\n' for p in posts)
    write('sitemap.xml', sm.replace('</urlset>', add + '</urlset>'))
    # home block (between markers)
    idx = read('index.html')
    blk = ('<!--news:start--><section class="pad" style="padding-top:0"><div class="wrap"><div class="rv" style="display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;margin-bottom:clamp(20px,3vw,32px)">'
           '<div><span class="eyebrow">Новини</span><h2 class="h2">Що нового в UWELL</h2></div><a class="btn ghost" href="news">Усі новини</a></div>'
           f'<div class="nw-list">{"".join(card(p) for p in posts[:3])}</div></div></section><!--news:end-->')
    if '<!--news:start-->' in idx:
        idx = re.sub(r'<!--news:start-->.*?<!--news:end-->', blk, idx, flags=re.S)
    else:
        anchor = '<section class="pad bm-promo"'
        idx = idx.replace(anchor, blk + anchor, 1)
    if '.nw-list{' not in idx:
        idx = idx.replace('</head>', CSS + '</head>', 1)
    write('index.html', idx)
    print(f'news: {len(posts)} posts')


if __name__ == '__main__':
    build()
