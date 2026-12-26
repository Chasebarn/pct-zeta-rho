import {spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';

const verification = spawnSync('python3', ['-c', String.raw`
from html.parser import HTMLParser
import json, re
from pathlib import Path
from urllib.parse import urlsplit, unquote
root=Path('dist')
figures=json.loads(Path('site/figures.json').read_text())
class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=[]; self.refs=[]; self.h1=0; self.images=[]
        self.controls=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if tag=='h1':self.h1+=1
        if 'aria-controls' in a:self.controls.extend(a['aria-controls'].split())
        if tag=='a' and 'href' in a:self.refs.append(a['href'])
        if tag in ('img','script') and a.get('src'):self.refs.append(a['src'])
        if tag in ('img','source') and a.get('srcset'):
            for candidate in a['srcset'].split(','):
                self.refs.append(candidate.strip().split()[0])
        if tag=='meta' and a.get('property')=='og:image':
            self.refs.append(urlsplit(a['content']).path)
        if tag=='link' and a.get('rel') in ('stylesheet','icon','apple-touch-icon'):self.refs.append(a['href'])
        if tag=='img':self.images.append(a)
documents={}
for path in root.rglob('*.html'):
    route=path.relative_to(root)
    if route.parts[0]=='assets':continue
    doc=Document();doc.feed(path.read_text());documents[route]=doc
    content=path.read_text()
    assert '{{recruitment_email}}' not in content,f'{path}: unresolved contact'
    assert '{{figure.' not in content, f'{path}: unresolved chapter figure'
    assert 'ZETA RHO' not in content and 'PHI CHI THETA' not in content, f'{path}: check chapter typography'
    assert content.count('class="chapter-monogram"') == 1, f'{path}: missing footer lettering'
    if str(route)=='about.html':
        recipients=content.split('<dl class="honor-years">',1)[1].split('</dl>',1)[0]
        assert recipients.count('<a href=')==figures['honorees'], 'Match the 25 Under 25 total to the full list'
    assert content.count('<footer ')==1, f'{path}: expected one shared footer'
    footer=Document()
    footer.feed(content.split('<footer ',1)[1].split('</footer>',1)[0])
    footer_links=[link for link in footer.refs if not link.startswith('/assets/')]
    assert footer_links==['/', '/about', '/rush', 'https://www.instagram.com/pctusf/', 'https://www.linkedin.com/company/usfphichitheta/', '/privacy'], f'{path}: unexpected footer links {footer_links}'
    if str(route)=='404.html':
        assert 'name="robots" content="noindex"' in content
    if str(route)=='rush/interest.html':
        assert '{{graduation_floor}}' not in content
    if str(route)=='rush.html':
        term=content.split('id="event-title">', 1)[1].split('<p>',1)[1].split('</p>',1)[0]
        match=re.fullmatch(r'(Spring|Fall) (20[0-9]{2})( archive)?',term)
        assert match, 'Label the Rush schedule with its term and year'
        assert term!='Fall 2026', 'Keep the previous Rush cycle marked as an archive'
        assert 'src="/rush.js"' in content and 'mailto:' in content
        hero = content.split('</section>', 1)[0]
        invitation = content.split('<section class="rush-next ', 1)[1].split('</section>', 1)[0]
        assert 'href="#interest"' in hero and 'id="interest"' in invitation, 'The hero should scroll to the invitation'
        assert doc.refs.count('/rush/interest') == 1 and 'href="/rush/interest"' in invitation
        assert not any(mark in invitation for mark in ('ΦΧΘ', 'PCT', 'rush-mark')), 'Keep the Rush invitation clear of lettering'
        assert 'Join the interest list</a>' in invitation, 'Keep the signup action visible'
        contact = content.split('<aside class="rush-contact"', 1)[1].split('</aside>', 1)[0]
        assert 'rush-contact' not in invitation and 'mailto:' in contact and 'data-share ' in contact
        assert not any('/honorees/' in i['src'] for i in doc.images), 'Keep honoree profiles on About'
        events = ('Info Night', 'Professional Workshop', 'Alumni Panel', 'Match Day', 'Fast Pass', 'Invite Only')
        guide = content.split('<div class="event-list">')[1].split('</section>')[0]
        assert guide.count('<article ') == guide.count('class="event-detail"') == len(events)
        from datetime import date
        previous=None
        for name, scene in zip(events, guide.split('<article ')[1:]):
            assert f'>{name}<' in scene, f'Unexpected or missing event {name}'
            if name=='Invite Only':
                assert '<time' not in scene and '<small>' not in scene, 'Keep the final event private'
                continue
            stamp=date.fromisoformat(scene.split('<time datetime="',1)[1].split('"',1)[0])
            assert stamp.year==int(match[2]) and (stamp.month<7)==(match[1]=='Spring'), f'Wrong term for {name}'
            assert previous is None or stamp>=previous, f'Check date order at {name}'
            assert f'>{stamp.strftime("%b")} {stamp.day}</time>' in scene, f'Check visible date for {name}'
            assert '<small>' in scene and scene.count('·')>=2, f'Check time, place and attire for {name}'
            previous=stamp
        assert content.count('data-count>') == 3, 'Keep all three pillars visible'
        assert content.count('<strong>During Rush</strong>') == content.count('<strong>As a member</strong>') == 3
        assert all(f'<h3>{name}</h3>' in content for name in ('Connections', 'Leadership', 'Community'))
    if str(route) in ('rush.html', 'rush/interest.html'):
        assert not any(term in content.lower() for term in ('invitation-only','invite-only','membership application','apply by invitation','a bid','initiation')), 'Selection details should stay off public Rush pages'
        assert set(doc.controls)<=set(doc.ids), 'Rush has a control with a missing target'
    expected_forms = int(str(route) == 'rush/interest.html')
    assert content.count('data-interest method="post" action="/api/interest"') == expected_forms, f'{path}: check form count and endpoint'
    assert '{{interest_panel}}' not in content, f'{path}: missing interest panel'
    assert doc.h1==1, f'{path}: expected one H1'
    assert len(doc.ids)==len(set(doc.ids)), f'{path}: duplicate IDs'
    assert all('alt' in image for image in doc.images), f'{path}: image missing alt'
    assert 'http://s"' not in path.read_text() and 'http://d"' not in path.read_text(),f'{path}: placeholder link'
from xml.etree import ElementTree
listed={urlsplit(loc.text).path for loc in ElementTree.parse(root/'sitemap.xml').iterfind('.//{*}loc')}
assert listed=={'/', '/about', '/rush', '/rush/interest', '/privacy'}, 'Check public sitemap'
assert 'Sitemap: ' in (root/'robots.txt').read_text()
for key,doc in documents.items():
    for href in doc.refs:
        url=urlsplit(href)
        if url.scheme or url.netloc:continue
        route=unquote(url.path)
        if route.startswith('/api/'):continue
        path=root / route.lstrip('/') if route else root / key
        if path==root:path=root/'index.html'
        if not path.suffix:path=path.with_suffix('.html')
        assert path.is_file(),f'{key}: missing {href}'
        target=documents.get(path.relative_to(root))
        if url.fragment and target:
            assert unquote(url.fragment) in target.ids,f'{key}: missing anchor {href}'
print(f'Validated {len(documents)} pages, links, IDs, headings, image labels, responsive images and share images.')
`], {stdio:'inherit'});
if (verification.status !== 0) process.exit(verification.status || 1);
const config = JSON.parse(await readFile('vercel.json','utf8'));
if (config.outputDirectory !== 'dist') throw new Error('Unexpected Vercel output directory');
for (const script of ['assets/stat-counter.js','site/site.js','site/about.js','site/about-history.js','site/rush.js','api/interest.js','api/health.js','scripts/dev.mjs']) {
  const result = spawnSync(process.execPath,['--check',script],{stdio:'inherit'});
  if(result.status !== 0) process.exit(result.status || 1);
}
console.log('Vercel configuration and server/browser JavaScript checks passed.');
