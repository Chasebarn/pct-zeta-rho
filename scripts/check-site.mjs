import {spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';

const verification = spawnSync('python3', ['-c', String.raw`
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
root=Path('dist')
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
        assert content.count("Fall 2026") == content.count("Fall 2026 archive") == 1, 'Mark the previous Rush cycle as past'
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
        for name, day, scene in zip(events, (1, 3, 8, 10, 15, None), guide.split('<article ')[1:]):
            assert f'>{name}<' in scene, f'Unexpected or missing event {name}'
            if day:
                stamp = date(2026, 9, day).isoformat()
                assert f'<time datetime="{stamp}">Sep {day}</time>' in scene, f'Check date for {name}'
                assert 'BSN 225' in scene and '7 PM' in scene
            else:
                assert '<time' not in scene and 'BSN 225' not in scene, 'Final event has no public time or location'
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
