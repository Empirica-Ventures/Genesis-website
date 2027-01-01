#!/usr/bin/env python3
"""Build the public site from a Claude Design handoff folder.

    python3 -I tools/build-from-design.py <design_handoff_genesis_website> [--no-media]

The handoff's pages are `.dc.html` design components that run on the
design tool's own runtime (`support.js` + React). We ship that same runtime
so every page renders and animates exactly as designed, but production-ready:

  * React / ReactDOM and every script, stylesheet and font are self-hosted
    (no unpkg, no Google Fonts); shared components (SiteNav, SiteFooter,
    CtaBand, DownloadForm) are bundled into each page so nothing is fetched
    at load time;
  * pages are served at clean routes (see ROUTES), links rewritten to match;
  * asset paths are absolute (pages live at nested routes like
    /projects/sample) and point at optimised copies in assets/img/
    (see tools/optimize-design-media.py, run from here unless --no-media);
  * a few performance-only patches to the global motion scripts (listed in
    patch_* below) that keep the look identical.

Re-run it whenever a new handoff arrives; it rewrites the generated pages,
dc/ and assets/img/, and leaves everything else (api/, team-uploads,
assets/images QR codes, assets/files PDF) alone.
"""
import json, os, re, shutil, subprocess, sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
DS_PREFIX = '_ds/genesis-education-solutions-design-syste-838a57eb-b36b-4c2c-a0c7-5cd321a51c12/'
SITE = 'https://www.genesiseducation.solutions'

# design file -> (public route, output file)
ROUTES = {
    'Home': ('/', 'index.html'),
    'About': ('/about', 'about.html'),
    'Why PBL': ('/approach', 'approach.html'),
    'Program': ('/program', 'program.html'),
    'Projects': ('/projects', 'projects.html'),
    'Sample Project': ('/projects/sample', 'projects/sample.html'),
    'Partners': ('/partners', 'partners.html'),
    'FAQ': ('/faq', 'faq.html'),
    'Contact': ('/contact', 'contact.html'),
    'Thank You': ('/thank-you', 'thank-you.html'),
    'Privacy': ('/privacy', 'privacy.html'),
    # "PBL for Parents"; not part of the handoff: its design source is tools/pages/Home Project Series.dc.html
    'Home Project Series': ('/home-project-series', 'home-project-series.html'),
    # internal training page (Genesis Ignite, one page reused for every school): noindex, not linked from the site;
    # its design source is tools/pages/Genesis Ignite.dc.html (school, date, day and facilitators in SESSION there)
    'Genesis Ignite': ('/genesis-ignite', 'genesis-ignite.html'),
    # internal: The Genesis Program sales booklet as a slide deck (noindex, not linked); source tools/pages/Genesis Booklet.dc.html
    'Genesis Booklet': ('/genesis-booklet', 'genesis-booklet.html'),
    # not part of the handoff; the nav search still lists it -> vercel.json redirects /terms
    'Terms': ('/terms', None),
}
# canonical URLs written inside the design files that differ from the routes above
CANONICAL_FIX = {SITE + '/why-pbl': SITE + '/approach', SITE + '/projects/the-formula': SITE + '/projects/sample'}
SHARED_JS = ['site-intro.js', 'page-curtain.js', 'site-motion.js']


def media_map(design):
    """old relative asset path -> new absolute path (from the optimiser's manifest)."""
    mf = REPO / 'assets/img/manifest.json'
    return json.loads(mf.read_text()) if mf.exists() else {}


def rewrite(text, mmap):
    # page links: "Why PBL.dc.html", "Thank You.dc.html?name=" ...
    for name, (route, _) in ROUTES.items():
        for form in {name, name.replace(' ', '%20')}:
            text = text.replace(form + '.dc.html', route)
    # optimised media (exact paths first, then string-built prefixes like 'assets/web/team-' + id + '.jpg')
    files = mmap.get('files', {})
    for old in sorted(files, key=len, reverse=True):
        text = text.replace(SITE + '/' + old, SITE + files[old])  # absolute URLs in meta tags / structured data
        text = re.sub(r'(?<![\w/.-])(\./)?' + re.escape(old), files[old], text)
    for pat, repl in mmap.get('code', []):
        text = text.replace(pat, repl)
    # remaining relative paths -> absolute (pages live at nested routes)
    text = re.sub(r'''(?<=["'(\s,=])assets/''', '/assets/', text)
    text = text.replace(DS_PREFIX, '/dc/ds/')
    text = re.sub(r'(?<=["\'])(\./)?(site-intro|page-curtain|site-motion)\.js', r'/dc/\2.js', text)
    for a, b in CANONICAL_FIX.items():
        text = text.replace(a, b)
    return text


def dc_parts(src):
    head = src[src.index('<head>') + 6:src.index('<script src="./support.js"></script>')]
    body = src[src.index('<x-dc>'):]
    body = body[:body.index('</body>')]
    return head.strip(), body.rstrip()


def imports_of(src):
    return re.findall(r'<dc-import name="([^"]+)"', src)


def built_components(page=REPO / 'privacy.html'):
    """The shared components (SiteNav, SiteFooter, CtaBand, DownloadForm…) as bundled into a built page, already patched."""
    t = page.read_text()
    key = 'window.__resourceBlobs=(function(s){var o={};for(var k in s)o[k]=new Blob([s[k]],{type:"text/html"});return o})('
    blobs, _ = json.JSONDecoder().raw_decode(t[t.index(key) + len(key):].replace('<\\/', '</'))
    return {k[len('/dc/c/'):-len('.dc.html')]: v for k, v in blobs.items()}


def build(design, mmap, only=None):
    """Build every page in ROUTES from the handoff. With design=None (single-page mode, `--page`), build only the pages
    named in `only` from tools/pages/, reusing the components already bundled (and patched) in the built pages."""
    comp_src, prebuilt = {}, {}
    if design is not None:
        comp_src = {p.name[:-len('.dc.html')]: p.read_text() for p in Path(design).glob('*.dc.html')}
    else:
        for page in ('privacy.html', 'program.html', 'contact.html'):
            for k, v in built_components(REPO / page).items():
                prebuilt.setdefault(k, v)
        comp_src.update(prebuilt)
    # pages the handoff leaves out (Privacy since the October handoff, Home Project Series) are kept in tools/pages/
    for p in (REPO / 'tools' / 'pages').glob('*.dc.html'):
        comp_src.setdefault(p.name[:-len('.dc.html')], p.read_text())
    out_pages = []
    for name, (route, out) in ROUTES.items():
        if not out or (only is not None and name not in only):
            continue
        src = patch_page(name, rewrite(comp_src[name], mmap), mmap)
        # components this page mounts, recursively
        need, stack = [], imports_of(src)
        while stack:
            c = stack.pop(0)
            if c in need:
                continue
            need.append(c)
            stack += imports_of(comp_src[c])
        head, body = dc_parts(src)
        blobs = {f'/dc/c/{c}.dc.html': comp_src[c] if c in prebuilt else patch_component(c, rewrite(comp_src[c], mmap))
                 for c in need}
        resources = {f'./{c}.dc.html': f'/dc/c/{c}.dc.html' for c in need}
        resources.update({
            'https://unpkg.com/react@18.3.1/umd/react.production.min.js': '/dc/react.production.min.js',
            'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js': '/dc/react-dom.production.min.js',
        })
        boot = ('window.__resources=' + json.dumps(resources) + ';'
                'window.__resourceBlobs=(function(s){var o={};for(var k in s)o[k]=new Blob([s[k]],{type:"text/html"});return o})('
                + json.dumps(blobs) + ');')
        boot += ('window.__gesImg=(function(L){return function(k){return L[k]||("/assets/img/"+k)}})('
                 + json.dumps(mmap.get('lookup', {}), sort_keys=True) + ');')
        boot = boot.replace('</', '<\\/')
        preload = preloads_for(name, src, mmap)
        # Reserve the scrollbar's space from the first frame. Pages render behind the intro/curtain and only then
        # become scrollable; without this the viewport narrows ~15px mid-load and Lighthouse scores the full-screen
        # intro video as a 0.62 layout shift. Every page scrolls, so the finished page looks exactly the same.
        gutter = '<style>html{scrollbar-gutter:stable}</style>\n'
        page = ('<!DOCTYPE html>\n<html lang="en">\n<head>\n' + head + '\n' + gutter + preload +
                '<script>' + boot + '</script>\n<script src="/dc/support.js"></script>\n</head>\n<body>\n' +
                body + '\n</body>\n</html>\n')
        dest = REPO / out
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(page)
        out_pages.append((route, out, len(page)))
    return out_pages


def preloads_for(name, src, mmap):
    links = [
        '<link rel="preload" href="/dc/react.production.min.js" as="script">',
        '<link rel="preload" href="/dc/react-dom.production.min.js" as="script">',
        '<link rel="preload" href="/dc/ds/_ds_bundle.js" as="script">',
    ] + [f'<link rel="preload" href="/dc/{j}" as="script">' for j in SHARED_JS] + [
        f'<link rel="preload" href="/dc/ds/{c}" as="style">' for c in
        ('tokens/colors.css', 'tokens/typography.css', 'tokens/spacing.css', 'tokens/effects.css', 'styles.css')
    ] + [f'<link rel="preload" href="/assets/fonts/{f}.woff2" as="font" type="font/woff2" crossorigin>'
         for f in ('lato-400', 'lato-700', 'lato-900')]
    for img in mmap.get('preload', {}).get(name, []):
        links.append(f'<link rel="preload" href="{img}" as="image" fetchpriority="high">')
    return '\n'.join(links) + '\n'


FORM_OK_OLD = "}).then((r) => { if (!r.ok) throw new Error();"
# FormSubmit answers HTTP 200 with {"success":"false"} when it won't deliver (e.g. form not yet activated):
# treat that as a failure too, so visitors see the design's own error state instead of a false "thank you".
FORM_OK_NEW = ("}).then((r) => { if (!r.ok) throw new Error(); return r.json(); })"
               ".then((d) => { if (d && (d.success === false || d.success === 'false')) throw new Error();")


# The Formula card's slide-to-open control: a pill track, a teal fill that follows the knob, the label, and the
# round arrow knob (behaviour in tools/snippets/slide-open.js)
SLIDE_OPEN_HTML = (
    '<a href="/projects/sample" data-slide-open="" draggable="false" aria-label="Slide to see inside The Formula" '
    'style="margin-top:auto; position:relative; display:block; height:52px; border-radius:999px; '
    'background:rgba(15,107,102,0.07); border:1px solid rgba(15,107,102,0.22); overflow:hidden; text-decoration:none; '
    'touch-action:pan-y; user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent;">'
    '<span data-slide-fill="" style="position:absolute; left:0; top:0; bottom:0; width:52px; border-radius:999px; '
    'background:rgba(15,107,102,0.16);"></span>'
    '<span data-slide-label="" style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; '
    'padding-left:40px; font-size:15px; font-weight:700; color:#0F6B66; pointer-events:none;">Slide to see inside</span>'
    '<span data-slide-knob="" style="position:absolute; left:4px; top:4px; width:44px; height:44px; border-radius:999px; '
    'background:#0F6B66; color:#FFFFFF; display:flex; align-items:center; justify-content:center; cursor:grab; '
    'touch-action:none; box-shadow:0 6px 16px -6px rgba(15,107,102,0.6);">'
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" '
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>'
    '</span></a>'
)

# About page team cards added on the owner's request: (id, name, title, credentials). The photo is
# tools/extra-media/team-<id>.<ext>.
EXTRA_TEAM = [
    ('hassan', 'Muhammad Hassan', 'Partnership Associate',
     "9+ years in sales and marketing; Bachelor's in Accounts and Finance. Connects institutions, schools and "
     'organizations with the Genesis Program.'),
]

# Which team members the About and Home pages show, in this order (the owner's choice; overrides the design's list).
# Ids must exist in the design's team data or in EXTRA_TEAM.
TEAM_SHOWN = ['adil', 'hasnain', 'ibrahim', 'jawad', 'wasi', 'muzzammil', 'rizwan', 'hassan']

# Partners "Show all photos": extra training photos the owner sent (tools/extra-media/training-NN.*), shown after
# the design's own list
EXTRA_GALLERY = ['35', '36', '37']

# Projects page cards added on the owner's request (same shape as the design's own entries)
EXTRA_PROJECTS = [
    "{ g: 4, name: 'Design a Dream Playground', tag: 'Measure it, map it, build the playground everyone wants.' }",
    "{ g: 6, name: 'What Our Trash Tells Us', tag: 'Sort it, count it, and cut the waste at school.' }",
    "{ g: 5, name: 'Kahani\\nGhar', ur: 'کہانی گھر', tag: 'Writing and staging our own Urdu stories.', tagUr: 'اپنی اردو کہانیاں لکھنا اور پیش کرنا' }",
]


# Projects page card covers. A project listed here shows that mockup image (an optimiser image name, looked up
# with __gesImg); every other project gets a Project Manual cover drawn in CSS (tools/snippets/project-covers.css).
# To add a real mockup: put it in tools/extra-media/project-<slug>.<ext>, list it in the optimiser, add it here.
PROJECT_COVERS = {
    'The\\nFormula': 'formula-manuals',
}

PCOVER_HTML = (
    '<div data-pcover="">'
    '<sc-if value="{{ c.img }}" hint-placeholder-val="{{ false }}">'
    '<img data-pcover-img="" src="{{ c.img }}" alt="{{ c.alt }}" loading="lazy" decoding="async"></sc-if>'
    '<sc-if value="{{ c.drawn }}" hint-placeholder-val="{{ false }}">'
    '<div data-pbook="" aria-hidden="true"><div data-pbook-back=""></div><div data-pbook-front="">'
    '<span data-pbook-arc=""></span>'
    '<span data-pbook-logo=""><b>Genesis</b><i>EDUCATION SOLUTIONS</i></span>'
    '<span data-pbook-tag="">Project Manual</span>'
    '<span data-pbook-title="" style="font-size:{{ c.ts }}cqw;">{{ c.name }}</span>'
    '<span data-pbook-ur="">{{ c.ur }}</span>'
    '<span data-pbook-strip=""></span>'
    '</div></div></sc-if></div>'
)


CONTACT_FS = "      fetch('https://formsubmit.co/ajax/hello@genesiseducation.solutions', {\n"


def patch_contact_lead(text):
    """Contact form: also save the request for the leads portal (api/lead.js, form 'contact'); fire-and-forget,
    so the FormSubmit email and the thank-you page behave exactly as designed whether or not it answers."""
    if "form: 'contact'" in text:
        return text
    assert text.count(CONTACT_FS) == 1, 'Contact form handler changed; re-check the leads-portal patch'
    return text.replace(CONTACT_FS,
        "      fetch('/api/lead', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },\n"
        "        body: JSON.stringify({ form: 'contact', page: document.title, name: f.name, role: f.role, school: f.school, area: f.area,\n"
        "          phone: f.phone, email: f.email, grades: this.state.grades.join(', '), notes: f.notes, source: src || document.referrer || 'direct' })\n"
        "      }).catch(() => {});\n" + CONTACT_FS)


PROJ_ARTICLE = ('<article data-reveal="1" style="position:relative; display:flex; flex-direction:column; gap:12px; '
                'padding:clamp(22px, 2.6vw, 28px);')
PROJ_CARD = "    const card = (p) => !showGrades ? ({ name: p.name,"


def patch_project_covers(text):
    """Projects page: every card gets a cover on top (a mockup image from PROJECT_COVERS, or a CSS-drawn Project
    Manual cover), with the name and description underneath as before."""
    if 'data-pcover=' in text:
        return text
    assert text.count(PROJ_ARTICLE) == 1 and text.count(PROJ_CARD) == 1, \
        'Projects card template changed; re-check the project covers patch'
    i = text.index('>', text.index(PROJ_ARTICLE)) + 1
    text = text[:i] + '\n                ' + PCOVER_HTML + text[i:]
    covers = '{' + ', '.join(f"'{k}': __gesImg('{v}')" for k, v in PROJECT_COVERS.items()) + '}'
    # cover fields: image (or ''), its alt text, and the drawn title's size in cqw, fitted to the longest word
    helper = ("    const COVERS = " + covers + ";\n"
              "    const cov = (p) => { const w = Math.max(...p.name.split(/\\s+/).map((x) => x.length)); "
              "return { img: COVERS[p.name] || '', drawn: !COVERS[p.name], alt: COVERS[p.name] ? p.name.replace(/\\n/g, ' ') + ' project manuals' : '', "
              "ts: Math.min(p.name.length > 20 ? 13 : 17, Math.floor(1400 / Math.max(w, 6)) / 10) }; };\n")
    text = text.replace(PROJ_CARD, helper + PROJ_CARD)
    old = text[text.index(PROJ_CARD):text.index('\n', text.index(PROJ_CARD))]
    new = old.replace('({ name: p.name,', '({ ...cov(p), name: p.name,')
    assert new.count('...cov(p)') == 2
    text = text.replace(old, new)
    css = (REPO / 'tools' / 'snippets' / 'project-covers.css').read_text()
    marker = '<script src="./support.js"></script>' if '<script src="./support.js"></script>' in text else '<script src="/dc/support.js"></script>'
    assert marker in text
    return text.replace(marker, '<style data-pcover-css>' + css + '</style>\n' + marker, 1)


CMP_HTML = (
    '<div data-cmp="" data-no-teal-grid="" style="--cmp-rows:{n};">\n'
    '      <div data-cmp-card="a" role="group" aria-label="A typical activity">\n'
    '        <div data-cmp-head=""><span data-cmp-ribbon="">A TYPICAL ACTIVITY</span>'
    '<p data-cmp-sub="" style="margin:22px 24px 0;">THE USUAL WAY<b>Made to be shown</b></p></div>\n'
    '        <sc-for list="{{{{ rows }}}}" as="r" hint-placeholder-count="{n6}">\n'
    '          <div data-cmp-row=""><span data-cmp-ico="" aria-hidden="true"></span>'
    '<span><span data-cmp-k="">{{{{ r.k }}}}<i data-cmp-colon="">: </i></span>{{{{ r.a }}}}</span></div>\n'
    '        </sc-for>\n'
    '        <div data-cmp-foot=""><span data-cmp-btn="">Common in most classrooms</span></div>\n'
    '      </div>\n'
    '      <div data-cmp-mid="" aria-hidden="true">\n'
    '        <div data-cmp-vs=""><span>VS</span></div>\n'
    '        <sc-for list="{{{{ rows }}}}" as="r" hint-placeholder-count="{n6}">\n'
    '          <div data-cmp-subj=""><span>{{{{ r.k }}}}</span></div>\n'
    '        </sc-for>\n'
    '        <div></div>\n'
    '      </div>\n'
    '      <div data-cmp-card="g" role="group" aria-label="A Genesis project">\n'
    '        <div data-cmp-head=""><span data-cmp-ribbon="">A GENESIS PROJECT</span>'
    '<p data-cmp-sub="" style="margin:22px 24px 0;">THE GENESIS WAY<b>Made to be understood</b></p></div>\n'
    '        <sc-for list="{{{{ rows }}}}" as="r" hint-placeholder-count="{n6}">\n'
    '          <div data-cmp-row=""><span data-cmp-ico="" aria-hidden="true"></span>'
    '<span><span data-cmp-k="">{{{{ r.k }}}}<i data-cmp-colon="">: </i></span>{{{{ r.g }}}}</span></div>\n'
    '        </sc-for>\n'
    '        <div data-cmp-foot=""><a data-cmp-btn="" href="/projects/sample">See a sample project →</a></div>\n'
    '      </div>\n'
    '    </div>')


# Team cards (About and Home): poster-style portrait cards on the Genesis teal theme, with no logo (tools/snippets/team-cards.js).
# Each shown member needs a framed cut-out in assets/images/team-cards/team-card-<id>.webp (outside assets/img/, which
# the build wipes): the photo cut out of its black background, 720x960, head about 30% of the width, head top at 11%,
# face a little right of centre (57%), reaching the bottom edge.
TEAM_CARD_IMG = "'/assets/images/team-cards/team-card-' + id + '.webp'"
TEAM_CARD_ABOUT = (
    '<article data-team-card="" data-ges-tc="" data-in="0" tabindex="0" style="--d:{{ m.d }};">'
    '<img data-tc-photo="" src="{{ m.card }}" alt="{{ m.name }}" loading="lazy" width="720" height="960">'
    '<span data-tc-shade="" aria-hidden="true"></span>'
    '<div data-tc-text=""><span data-tc-pill=""><span>{{ m.title }}</span></span>'
    '<h3 data-tc-name="">{{ m.name }}</h3><p data-tc-cred="">{{ m.cred }}</p></div></article>')
TEAM_CARD_HOME = (
    '<figure data-team-mini="" data-ges-tc="" data-in="0" tabindex="0" style="--d:{{ m.d }};">'
    '<img data-tc-photo="" src="{{ m.card }}" alt="{{ m.name }}" loading="lazy" width="720" height="960">'
    '<span data-tc-shade="" aria-hidden="true"></span>'
    '<figcaption data-tc-text=""><span data-tc-pill=""><span>{{ m.role }}</span></span>'
    '<h3 data-tc-name="">{{ m.name }}</h3><p data-tc-cred="">{{ m.cred }}</p></figcaption></figure>')


def patch_team_cards(text, name):
    """About / Home: the design's team cards become the poster-style cards (TEAM_CARD_*, team-cards.js)."""
    text = add_head_script(text, 'team-cards.js', 'window.__gesTeamCards')
    if name == 'About':
        old = "const p = (id, name, title, cred) => ({ img: __gesImg('team-' + id), name, title, cred });"
        if old in text:
            text = text.replace(old, "const p = (id, name, title, cred) => ({ img: __gesImg('team-' + id), card: "
                                + TEAM_CARD_IMG + ", name, title, cred });")
        assert 'card: ' + TEAM_CARD_IMG in text, 'About team data changed; re-check the team cards patch'
        cards = re.findall(r'<article data-team-card=""[\s\S]*?</article>', text)
        assert len(cards) == 1, 'About team card markup changed; re-check the team cards patch'
        text = text.replace(cards[0], TEAM_CARD_ABOUT)
    else:
        old = ".map(([id, name, role, cred]) => ({ id, img: __gesImg('team-' + id), name, role, cred }));"
        if old in text:
            text = text.replace(old, ".map(([id, name, role, cred]) => ({ id, img: __gesImg('team-' + id), card: "
                                + TEAM_CARD_IMG + ", name, role, cred }));")
        assert 'card: ' + TEAM_CARD_IMG in text, 'Home team data changed; re-check the team cards patch'
        cards = re.findall(r'<figure data-team-mini=""[\s\S]*?</figure>', text)
        assert len(cards) == 1, 'Home team card markup changed; re-check the team cards patch'
        text = text.replace(cards[0], TEAM_CARD_HOME)
    return text


def patch_approach_compare(text):
    """Approach page "The Difference": the comparison table becomes two pricing-style cards, a typical activity on
    the left and a Genesis project on the right, with the subjects in the centre between them
    (styles in tools/snippets/approach-compare.css)."""
    if 'data-cmp=' in text:
        return text
    start = text.find('<div role="table" data-no-teal-grid="" aria-label="A typical school activity compared with a Genesis project"')
    assert start > 0, 'Approach comparison table changed; re-check the comparison cards patch'
    end = text.index('</sc-for>', start)
    end = text.index('</div>', end) + len('</div>')
    m = re.search(r"\n      rows: \[\n(.*?)\n      \]", text, re.S)
    assert m, 'Approach comparison rows changed; re-check the comparison cards patch'
    n = m.group(1).count("{ k: ")
    text = text[:start] + CMP_HTML.format(n=n + 2, n6=n) + text[end:]
    css = (REPO / 'tools' / 'snippets' / 'approach-compare.css').read_text()
    marker = '<script src="./support.js"></script>' if '<script src="./support.js"></script>' in text else '<script src="/dc/support.js"></script>'
    assert marker in text
    return text.replace(marker, '<style data-cmp-css>' + css + '</style>\n' + marker, 1)


# Partners "Genesis Ignite" photos: 'carousel' (the glass carousel, tools/snippets/partners-carousel.*) or
# 'mosaic' (the design's own pop-up mosaic with "Show all photos"). The owner calls the mosaic "the design style
# with image pop-up"; to bring it back, set this to 'mosaic' and rebuild.
PARTNERS_GALLERY = 'carousel'
# Every frame takes its photo's own aspect ratio (read from the optimised file in assets/img/), so nothing is
# cropped; only the frame heights vary, in turn (a share of the strip height; very wide photos are kept shorter).
GC_HEIGHTS = [1, 0.8, 0.92, 0.72, 0.86]
GC_HTML = (
    '<div data-gc="" data-no-motion="" tabindex="0" role="region" aria-roledescription="carousel" '
    'aria-label="Photos from Genesis teacher training sessions">\n'
    '        <div data-gc-track="">\n'
    '          <sc-for list="{{ reel }}" as="ph" hint-placeholder-count="12">\n'
    '            <figure data-gc-card="" aria-hidden="{{ ph.dup }}" style="--ar:{{ ph.ar }}; --k:{{ ph.k }};"><img src="{{ ph.src }}" '
    'alt="{{ ph.alt }}" loading="lazy" draggable="false"></figure>\n'
    '          </sc-for>\n'
    '        </div>\n'
    '      </div>')


def patch_partners_carousel(text):
    """Partners page: the training-photo mosaic (and its "Show all photos" button) becomes one glass carousel with
    every photo, in frames of different shapes and sizes, gliding without end and draggable."""
    if 'data-gc=' in text:
        return text
    start = text.find('<div data-mosaic="" data-no-motion="" data-in="{{ mosIn }}"')
    btn = '<button onClick="{{ toggleAll }}"'
    assert start > 0 and text.count(btn) == 1, 'Partners mosaic changed; re-check the carousel patch'
    end = text.index('</button>', text.index(btn)) + len('</button>')
    text = text[:start] + GC_HTML + text[end:]
    ret = '    return {\n      mosaic: first.map(tile),'
    assert ret in text, 'Partners gallery logic changed; re-check the carousel patch'
    ratios = image_ratios('training-')
    reel = ("      reel: (() => { const hs = " + repr(GC_HEIGHTS) + "; const AR = " + json.dumps(ratios, sort_keys=True) + "; "
            "const all = mos.map((m) => [m[0], m[2]]).concat(restN.map((n, i) => restAlt(n, i)).map((r, i) => [restN[i], r[2]])).map(([n, alt], i) => { const ar = AR[n] || '3 / 4'; "
            "const [w, h] = ar.split(' / ').map(Number); "
            "return { src: __gesImg('training-' + n), alt, ar, k: String(Math.min(hs[i % hs.length], 1.5 * h / w).toFixed(3)), dup: 'false' }; }); "
            "return all.concat(all.map((p) => ({ ...p, alt: '', dup: 'true' }))); })(),\n")
    text = text.replace(ret, '    return {\n' + reel + '      mosaic: first.map(tile),')
    return add_carousel_assets(text)


def add_carousel_assets(text):
    """The glass carousels' styles and motion (tools/snippets/partners-carousel.*), once per page."""
    if 'data-gc-css' not in text:
        css = (REPO / 'tools' / 'snippets' / 'partners-carousel.css').read_text()
        marker = '<script src="./support.js"></script>' if '<script src="./support.js"></script>' in text else '<script src="/dc/support.js"></script>'
        text = text.replace(marker, '<style data-gc-css>' + css + '</style>\n' + marker, 1)
    return add_head_script(text, 'partners-carousel.js', 'window.__gesCarousel')


def image_ratios(prefix):
    """'NN' -> 'w / h' for the optimised assets/img/<prefix>NN.* files (each carousel frame takes its photo's own shape)."""
    from PIL import Image
    ratios = {}
    for f in (REPO / 'assets' / 'img').glob(prefix + '*.*.*'):
        if f.suffix in ('.webp', '.jpg', '.jpeg', '.png'):
            with Image.open(f) as im:
                ratios[f.name.split('.')[0][len(prefix):]] = f'{im.width} / {im.height}'
    return ratios


# Partners "Genesis Certification Days": a second glass carousel under Genesis Ignite, with the owner's photos from
# the certificate ceremonies (tools/extra-media/cert-NN.*, encoded by the optimiser), in this order.
CERT_PHOTOS = ['02', '03', '01', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20']
CERT_SECTION = (
    '<div style="background-color:#3BC0D5;"><section data-screen-label="Certification Days" style="overflow:hidden; '
    'background:transparent; max-width: 1200px; margin: 0 auto; padding: clamp(40px, 5vw, 72px) clamp(20px, 4vw, 40px); '
    'box-sizing: border-box;">\n'
    '    <div style="max-width:1200px; margin:0 auto; padding:0 clamp(20px, 4vw, 40px); box-sizing:border-box; '
    'display:flex; flex-direction:column; gap:40px;">\n'
    '      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 400px), 1fr)); gap:24px clamp(48px, 6vw, 96px); align-items:end;">\n'
    '        <div style="display:flex; flex-direction:column; gap:20px;">\n'
    '          <span style="font-size: 13px; font-weight: 700; letter-spacing: 0em; color: #FFFFFF">GENESIS CERTIFICATION DAYS</span>\n'
    '          <h2 style="margin: 0; font-size: clamp(24px, 3.4vw, 32px); font-weight: 900; line-height: 1.12; letter-spacing: -0.02em; '
    'color: #FFFFFF; text-wrap: balance">Students present their projects and earn their certificates.</h2>\n'
    '        </div>\n'
    '        <p style="margin: 0; font-size: 16px; line-height: 1.65; color: #FFFFFF; text-wrap: pretty">At the end of a project, students '
    'present what they built to a real audience and receive their Genesis certificates.</p>\n'
    '      </div>\n'
    '      ' + GC_HTML.replace('{{ reel }}', '{{ certReel }}').replace('Photos from Genesis teacher training sessions',
                                                                   'Photos from Genesis certification days') + '\n'
    '    </div>\n'
    '  </section></div>')


def patch_partners_ignite_style(text):
    """Partners "Genesis Ignite": stormy teal background on the full-width wrapper, the section itself transparent, as in
    the page's hero, so site-motion.js's moving teal grid covers the whole band; and less space
    above and below; the design doubles the padding (section and inner wrapper)."""
    head = ('<div style="background-color:#3BC0D5;"><section data-screen-label="Teacher Training" style="overflow:hidden; '
            'background:var(--color-teal-50); max-width: 1200px; margin: 0 auto; padding: clamp(48px, 7vw, 128px) clamp(20px, 4vw, 40px); '
            'box-sizing: border-box;">')
    if head not in text:
        assert 'data-screen-label="Teacher Training" style="overflow:hidden; background:transparent;' in text, \
            'Partners Genesis Ignite section changed; re-check its style patch'
        return text
    i = text.index(head)
    inner = '<div style="max-width:1200px; margin:0 auto; padding:clamp(72px, 9vw, 128px) clamp(20px, 4vw, 40px);'
    j = text.index(inner, i)
    assert j - i < 400, 'Partners Genesis Ignite wrapper changed; re-check its style patch'
    text = text[:j] + '<div style="max-width:1200px; margin:0 auto; padding:0 clamp(20px, 4vw, 40px);' + text[j + len(inner):]
    return text.replace(head, head.replace('#3BC0D5', '#0F6B66').replace('var(--color-teal-50)', 'transparent')
                        .replace('clamp(48px, 7vw, 128px)', 'clamp(40px, 5vw, 72px)'), 1)


def patch_partners_cert(text):
    """Partners page: the "Genesis Certification Days" carousel section, right under Genesis Ignite."""
    if 'data-screen-label="Certification Days"' in text:
        return text
    anchor = '<div style="background-color:#0F6B66;"><dc-import name="CtaBand" title="Join them for the next academic year"'
    ret = '    return {\n'
    assert text.count(anchor) == 1 and 'data-screen-label="Teacher Training"' in text and text.count(ret) == 1, \
        'Partners page changed; re-check the certification days patch'
    text = text.replace(anchor, CERT_SECTION + anchor)
    ratios = image_ratios('cert-')
    missing = [n for n in CERT_PHOTOS if n not in ratios]
    assert not missing, f'certification photos with no optimised image: {missing}'
    reel = ("      certReel: (() => { const hs = " + repr(GC_HEIGHTS) + "; const AR = " + json.dumps(ratios, sort_keys=True) + "; "
            "const all = " + json.dumps(CERT_PHOTOS) + ".map((n, i) => { const ar = AR[n]; const [w, h] = ar.split(' / ').map(Number); "
            "return { src: __gesImg('cert-' + n), alt: 'Genesis certification day, photo ' + (i + 1), ar, "
            "k: String(Math.min(hs[i % hs.length], 1.5 * h / w).toFixed(3)), dup: 'false' }; }); "
            "return all.concat(all.map((p) => ({ ...p, alt: '', dup: 'true' }))); })(),\n")
    text = text.replace(ret, ret + reel)
    return add_carousel_assets(text)


def add_head_script(text, snippet, guard):
    """Inline tools/snippets/<snippet> in the page head, right before the runtime script (so styles it adds apply
    from the first paint). `guard` is a string the snippet contains, so running this twice is a no-op."""
    if guard in text:
        return text
    js = (REPO / 'tools' / 'snippets' / snippet).read_text()
    for marker in ('<script src="./support.js"></script>', '<script src="/dc/support.js"></script>'):
        if marker in text:
            return text.replace(marker, '<script>' + js + '</script>\n' + marker, 1)
    raise AssertionError(f'page has no runtime script tag; re-check the {snippet} patch')


def add_nav_liquid(text):
    """Every page: glass nav bar + liquid hover highlight (tools/snippets/nav-liquid.js)."""
    return add_head_script(text, 'nav-liquid.js', 'window.__gesNavLiquid')


def add_nav_dropdown(text):
    """Every page: the nav's "Program" link opens a dropdown with the Genesis Program (/program) and the
    Home Project Series (/home-project-series, the hand-written home-project-series.html); in the mobile menu
    both are listed under "Program" (tools/snippets/nav-dropdown.js)."""
    return add_head_script(text, 'nav-dropdown.js', 'window.__gesNavDropdown')


# the nav search also finds the Home Project Series page (inserted after the design's "The program" entry)
NAV_SEARCH_PROGRAM = "['The program', 'Program', '/program', '', 'grades 4 8 teachers training year'],"
NAV_SEARCH_HPS = ("['Home Project Series', 'Program', '/home-project-series', '', "
                  "'pbl for parents home schooling homeschool family kids children ages 4 10 structured pbl books order'],")


# internal pages (training material for the team and partner schools): no "Explore our programmes" button,
# and their boxes zoom to full screen on click (tools/snippets/zoom-boxes.js)
INTERNAL_PAGES = {'Genesis Ignite', 'Genesis Booklet'}


# Genesis Ignite's colours (the deck's shared styles are teal and Pacific blue): charcoal and sage from the reference.
IGNITE_COLOURS = {
    '#0F6B66': '#1B1A17', '#3BC0D5': '#B5C98E', '#0E4F4C': '#2B2A24', '#062C2A': '#131210', '#117570': '#35342D',
    '#0A4A47': '#131210', '#16867F': '#3A3931', '#0A4E4B': '#1B1A17', '#2A8A84': '#4A483E', '#13807A': '#3F3E35',
    '#0F5F69': '#33382A', '#0C5B57': '#2E2D26', '#0B4A4F': '#2A2D22', '#0A3F3D': '#24231D', '#093A38': '#1F1E19',
    '#1C2B2A': '#24231F', '#51605F': '#5E5C54', '#D5EEF2': '#E8EBD9', '#EAF7FA': '#F4F5EC', '#8FE0EE': '#D3E2B0',
    '#4FCDE0': '#C3D69D',
}
IGNITE_RGB = {'15,107,102': '27,26,23', '59,192,213': '181,201,142', '4,32,30': '12,12,9', '3,26,25': '10,10,8', '20,40,40': '34,33,28'}


def ignite_recolor(text):
    for old, new in IGNITE_COLOURS.items():
        text = re.sub(old, new, text, flags=re.I)
    for old, new in IGNITE_RGB.items():
        text = re.sub(r'(rgba?\(\s*)' + r',\s*'.join(old.split(',')) + r'(?=\s*[,)])', r'\g<1>' + new, text)
    return text


def patch_page(name, text, mmap):
    text = add_nav_liquid(text)
    text = add_nav_dropdown(text)
    # floating "Explore our programmes" button to /products (products.html), fixed near the bottom
    # (not on the internal pages, which aren't for visitors)
    if name not in INTERNAL_PAGES:
        text = add_head_script(text, 'products-fab.js', 'window.__gesProductsFab')
    if name in INTERNAL_PAGES:
        # glass boxes that zoom to cover the screen on click (arrow keys step through a section's boxes)
        text = add_head_script(text, 'zoom-boxes.js', 'window.__gesZoomBoxes')
    if name == 'Genesis Booklet':
        # the same tab deck, plus the Home page's team cards and the manual's page viewer
        text = add_head_script(text, 'ignite-deck.js', 'window.__gesIgniteDeck')
        text = add_head_script(text, 'team-cards.js', 'window.__gesTeamCards')
        text = add_head_script(text, 'booklet.js', 'window.__gesBooklet')
    if name == 'Genesis Ignite':
        # every section is a full-screen tab (arrow keys / tab bar), plus the full-screen break timer
        text = add_head_script(text, 'ignite-deck.js', 'window.__gesIgniteDeck')
        # Section 09: the program document, redesigned in the page (styles and chapter bar)
        text = add_head_script(text, 'ignite-walkthrough.js', 'window.__gesIgniteWalkthrough')
        # voice control: commands and topic following, from the laptop's microphone
        text = add_head_script(text, 'ignite-voice.js', 'window.__gesIgniteVoice')
        # the owner's charcoal / cream / sage theme and its slide change, then the deck's teal and blue recoloured to match
        text = add_head_script(text, 'ignite-theme.js', 'window.__gesIgniteTheme')
        text = ignite_recolor(text)
    if name == 'Contact':
        assert FORM_OK_OLD in text, 'Contact form handler changed; re-check the FormSubmit success patch'
        text = text.replace(FORM_OK_OLD, FORM_OK_NEW)
        text = patch_contact_lead(text)
    if name == 'Projects':
        # projects the owner added after the October handoff; drop an entry here once the design has it
        anchor = "      { g: 6, name: 'The\\nFormula',"
        assert anchor in text, 'Projects list changed; re-check the added-projects patch'
        extra = [p for p in EXTRA_PROJECTS if p.split("name: '")[1].split("'")[0] not in text]
        text = text.replace(anchor, ''.join('      ' + p + ',\n' for p in extra) + anchor)
        # The Formula card: "See inside ->" becomes a slide-to-open control (tools/snippets/slide-open.js)
        see = ('<a href="/projects/sample" style="margin-top:auto; padding-top:6px; font-size:15px; font-weight:700; '
               'color:#0F6B66; text-decoration:none;" style-hover="text-decoration:underline;">See inside →</a>')
        assert text.count(see) == 1, 'Projects "See inside" link changed; re-check the slide-to-open patch'
        text = text.replace(see, SLIDE_OPEN_HTML)
        js = (REPO / 'tools' / 'snippets' / 'slide-open.js').read_text()
        text = text.replace('<script src="./support.js"></script>', '<script>' + js + '</script>\n<script src="./support.js"></script>', 1)
        text = patch_project_covers(text)
    if name == 'Why PBL':
        # "The Difference": two comparison cards with the subjects between them
        text = patch_approach_compare(text)
    if name == 'About':
        # team members the owner added after the October handoff (EXTRA_TEAM; photos in
        # tools/extra-media/team-<id>.<ext>), skipped once the design has the same id; then show TEAM_SHOWN
        anchor = "      rizwan: p('rizwan',"
        grp = re.search(r"grp\('', \[([^\]]*)\], light\)", text)
        assert anchor in text and grp, 'About team list changed; re-check the team patch'
        extra = [t for t in EXTRA_TEAM if f"{t[0]}: p(" not in text]
        text = text.replace(anchor, ''.join(f"      {i}: p({i!r}, {n!r}, {r!r}, {c!r}),\n" for i, n, r, c in extra) + anchor)
        missing = [i for i in TEAM_SHOWN if f"{i}: p(" not in text]
        assert not missing, f'TEAM_SHOWN ids with no About team data: {missing}'
        text = text.replace(grp.group(0), "grp('', [" + ', '.join(map(repr, TEAM_SHOWN)) + "], light)")
        text = patch_team_cards(text, 'About')
    if name == 'Home':
        # school logo strip: hovering a logo pops it up in a card with the school's name and city
        text = add_head_script(text, 'school-cards.js', 'window.__gesSchoolCards')
        # "The Gap" question slides into view line by line when it scrolls into view
        text = add_head_script(text, 'gap-slide.js', 'window.__gesGapSlide')
        # the hero's text slides into view, piece by piece, once the intro and curtain are gone
        text = add_head_script(text, 'hero-slide.js', 'window.__gesHeroSlide')
        # a band under the logo strip cycling through three statements
        text = add_head_script(text, 'home-statements.js', 'window.__gesStatements')
        # same team, same order as the About page
        anchor = '    const team = [\n'
        grp = re.search(r"const teamGroups = \[\n      \['', \[([^\]]*)\]\]", text)
        assert text.count(anchor) == 1 and grp, 'Home team list changed; re-check the team patch'
        extra = [t for t in EXTRA_TEAM if f"['{t[0]}', " not in text]
        text = text.replace(anchor, anchor + ''.join(f"      [{i!r}, {n!r}, {r!r}, {c!r}],\n" for i, n, r, c in extra))
        missing = [i for i in TEAM_SHOWN if f"['{i}', " not in text]
        assert not missing, f'TEAM_SHOWN ids with no Home team data: {missing}'
        text = text.replace(grp.group(0), "const teamGroups = [\n      ['', [" + ', '.join(map(repr, TEAM_SHOWN)) + "]]")
        text = patch_team_cards(text, 'Home')
    if name == 'Partners':
        # "Show all photos": the design lists training photos that neither the handoff nor tools/extra-media
        # has yet; leave those out (the owner's call) instead of showing broken images.
        m = re.search(r"const restN = \[([^\]]*)\];", text)
        assert m, 'Partners gallery list changed; re-check the missing-photo patch'
        have = mmap.get('lookup', {})
        keep = [n for n in re.findall(r"'(\d+)'", m.group(1)) if f'training-{n}' in have]
        dropped = sorted(set(re.findall(r"'(\d+)'", m.group(1))) - set(keep))
        if dropped:
            print('Partners gallery: no photo for training-' + ', training-'.join(dropped) + ' (left out)')
        keep += [n for n in EXTRA_GALLERY if n not in keep and f'training-{n}' in have]
        text = text.replace(m.group(0), 'const restN = [' + ', '.join(f"'{n}'" for n in keep) + '];')
        if PARTNERS_GALLERY == 'carousel':
            text = patch_partners_carousel(text)
        text = patch_partners_cert(text)
        text = patch_partners_ignite_style(text)
    return text


def _df_field(label, name, attrs, err):
    # one form field in the design's own markup (label, 16px input, coral error line)
    return ('      <label style="display:flex; flex-direction:column; gap:6px; font-size:14px; font-weight:700; color:var(--fg-1);">' + label + '\n'
            '        <input name="' + name + '" value="{{ f.' + name + ' }}" onChange="{{ set.' + name + ' }}" ' + attrs
            + ' required="required" aria-invalid="{{ inv.' + name + ' }}" style="font: inherit; font-weight: 400; font-size: 16px; min-height: 46px; padding: 0 14px; border-radius: 4px; border: 1px solid {{ bd.' + name
            + ' }}; background: #ffffff; color: var(--fg-1); outline: none" style-focus="border-color:var(--color-teal-500); box-shadow:0 0 0 3px rgba(25,150,150,0.15);">\n'
            '        <sc-if value="{{ inv.' + name + ' }}" hint-placeholder-val="{{ false }}"><span style="font-size:13px; font-weight:400; color:var(--color-coral-700);">' + err + '</span></sc-if>\n'
            '      </label>\n')


DOWNLOAD_FIELDS = [  # the owner's list, in order; every one is required
    ('Full name', 'name', 'autocomplete="name"', 'Please enter your full name.'),
    ('School name', 'school', 'autocomplete="organization"', 'Please enter your school&#39;s name.'),
    ('City', 'city', 'autocomplete="address-level2"', 'Please enter your city.'),
    ('Phone number', 'phone', 'type="tel" autocomplete="tel" placeholder="+92 3xx xxxxxxx"', 'Please enter a phone number we can reach you on.'),
    ('WhatsApp number', 'whatsapp', 'type="tel" placeholder="+92 3xx xxxxxxx"', 'Please enter your WhatsApp number.'),
    ('Email', 'email', 'type="email" autocomplete="email" placeholder="you@school.edu.pk"', 'Please enter a valid email address.'),
]


def patch_download_fields(text):
    # DownloadForm: the owner's six required fields (full name, school, city, phone, WhatsApp, email) instead
    # of the design's four (email optional), and the new note under the form
    if "'city', 'phone', 'whatsapp'" in text:
        return text
    a = text.index('      <label style="display:flex; flex-direction:column; gap:6px; font-size:14px; font-weight:700; color:var(--fg-1);">Full name')
    b = text.index('      <input type="text" name="_honey"')
    assert 'Email (optional)' in text[a:b], 'DownloadForm fields changed; re-check patch_download_fields'
    text = text[:a] + ''.join(_df_field(*fl) for fl in DOWNLOAD_FIELDS) + text[b:]
    reps = [
        ("f: { name: '', school: '', phone: '', email: '', hp: '' }",
         "f: { name: '', school: '', city: '', phone: '', whatsapp: '', email: '', hp: '' }"),
        ("['name', 'school', 'phone', 'email', 'hp'].forEach(",
         "['name', 'school', 'city', 'phone', 'whatsapp', 'email', 'hp'].forEach("),
        ("const inv = { name: !!err.name, school: !!err.school, phone: !!err.phone };",
         "const inv = { name: !!err.name, school: !!err.school, city: !!err.city, phone: !!err.phone, whatsapp: !!err.whatsapp, email: !!err.email };"),
        ("const er = { name: !f.name.trim(), school: !f.school.trim(), phone: f.phone.replace(/\\D/g, '').length < 10 };\n"
         "      if (er.name || er.school || er.phone) { this.setState({ err: er }); return; }",
         "const er = { name: !f.name.trim(), school: !f.school.trim(), city: !f.city.trim(), phone: f.phone.replace(/\\D/g, '').length < 10,\n"
         "        whatsapp: f.whatsapp.replace(/\\D/g, '').length < 10, email: !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(f.email.trim()) };\n"
         "      if (Object.keys(er).some((k) => er[k])) { this.setState({ err: er });\n"
         "        const bad = e.target.querySelector('input[name=\"' + Object.keys(er).find((k) => er[k]) + '\"]'); bad && bad.focus(); return; }"),
        ("name: f.name, school: f.school, phone: f.phone, email: f.email })",
         "name: f.name, school: f.school, city: f.city, phone: f.phone, whatsapp: f.whatsapp, email: f.email })"),
        ("Name: f.name, School: f.school, Phone: f.phone, Email: f.email || '-' })",
         "Name: f.name, School: f.school, City: f.city, Phone: f.phone, WhatsApp: f.whatsapp, Email: f.email })"),
        ("consentText: this.props.fileUrl ? 'Your download starts straight away. We may follow up on WhatsApp.' : 'We’ll send the file and may follow up on WhatsApp.'",
         "consentText: (this.props.fileUrl ? 'You can download the ' + (isBooklet ? 'sample project' : fileName) + ' after filling in this form.'"
         " : 'Fill in this form and we’ll send you the ' + fileName + '.') + ' We’ll reach you later on WhatsApp.'"),
    ]
    for old, new in reps:
        assert text.count(old) == 1, 'DownloadForm logic changed; re-check patch_download_fields: ' + old[:50]
        text = text.replace(old, new)
    return text


def patch_component(name, text):
    if name == 'DownloadForm':
        # also send the lead to the owner's WhatsApp (api/lead.js); fire-and-forget, so the download and the
        # FormSubmit email behave exactly as designed whether or not WhatsApp answers
        fs = "      fetch('https://formsubmit.co/ajax/"
        assert text.count(fs) == 1, 'DownloadForm handler changed; re-check the WhatsApp lead patch'
        text = text.replace(fs, "      fetch('/api/lead', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },\n"
                                "        body: JSON.stringify({ file: fileName, page: document.title, name: f.name, school: f.school, phone: f.phone, email: f.email })\n"
                                "      }).catch(() => {});\n" + fs)
        old = "}).then((r) => {\n        if (!r.ok) throw new Error();"
        assert old in text, 'DownloadForm handler changed; re-check the FormSubmit success patch'
        text = text.replace(old, "}).then((r) => {\n        if (!r.ok) throw new Error(); return r.json(); }).then((d) => {\n        if (d && (d.success === false || d.success === 'false')) throw new Error();")
        text = patch_download_fields(text)
    if name == 'SiteNav':
        # the runtime calls componentDidUpdate(prevProps) without prevState, so this check threw on every
        # update in the design; guard it so it stays the same no-op without the console error.
        text = text.replace('if (ps.sOpen !== this.state.sOpen) {', 'if (ps && ps.sOpen !== this.state.sOpen) {')
        assert text.count(NAV_SEARCH_PROGRAM) == 1, 'SiteNav search list changed; re-check the Home Project Series entry'
        if NAV_SEARCH_HPS not in text:
            text = text.replace(NAV_SEARCH_PROGRAM, NAV_SEARCH_PROGRAM + '\n      ' + NAV_SEARCH_HPS)
    return text


def patch_curtain(text):
    # page-to-page curtain: the design only recognised "*.dc.html" links; recognise our clean routes instead
    # (same origin, an HTML page rather than a file download, not the team upload page or the API).
    old = "if (url.origin !== location.origin || !/\\.dc\\.html$/i.test(url.pathname)) return;"
    assert old in text
    return text.replace(old, "if (url.origin !== location.origin || /\\.(?!html?$)[a-z0-9]{2,5}$/i.test(url.pathname) || /^\\/(api|assets|dc|team-uploads)(\\/|$)/.test(url.pathname)) return;")


def patch_motion(text):
    # Poppins is self-hosted (assets/fonts, declared in dc/ds/tokens/typography.css): drop the Google @import.
    old = "@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@700&display=swap');"
    assert old in text
    text = text.replace(old, '')
    # Teal grid drift: the design animates mask-position, which repaints every teal block on every frame.
    # Same picture, composited: the masked layer is 76px wider and slides left 76px with transform instead.
    old_kf = "@keyframes ges-tgrid-drift{from{-webkit-mask-position:0 0;mask-position:0 0}to{-webkit-mask-position:-76px 0;mask-position:-76px 0}}"
    assert old_kf in text
    text = text.replace(old_kf, "@keyframes ges-tgrid-drift{from{transform:translate3d(0,0,0)}to{transform:translate3d(-76px,0,0)}}")
    # [data-teal-grid] keeps its box (inset:0) and clips; the gradient + mask + drift move to an inner layer
    old_rule = ("'[data-teal-grid]{position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:0.06;background-image:linear-gradient(to bottom,#FFFFFF,#0F6B66);' +")
    assert old_rule in text
    text = text.replace(old_rule, ("'[data-teal-grid]{position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:0.06;overflow:hidden}' +\n"
        "      '[data-teal-grid]>i{position:absolute;top:0;bottom:0;left:0;right:-76px;will-change:transform;background-image:linear-gradient(to bottom,#FFFFFF,#0F6B66);' +"))
    old_red = "'@media (prefers-reduced-motion: reduce){[data-teal-grid]{animation:none}}'"
    assert old_red in text
    text = text.replace(old_red, "'@media (prefers-reduced-motion: reduce){[data-teal-grid]>i{animation:none}}'")
    old_mk = "g.setAttribute('aria-hidden', 'true');"
    assert old_mk in text
    text = text.replace(old_mk, "g.setAttribute('aria-hidden', 'true'); g.appendChild(document.createElement('i'));")
    return text


def copy_runtime(design, mmap):
    design = Path(design)
    dc = REPO / 'dc'
    if dc.exists():
        shutil.rmtree(dc)
    (dc / 'ds' / 'tokens').mkdir(parents=True)
    shutil.copy(design / 'support.js', dc / 'support.js')
    vendor = REPO / 'tools' / 'vendor'
    for f in ('react.production.min.js', 'react-dom.production.min.js'):
        shutil.copy(vendor / f, dc / f)
    ds = design / DS_PREFIX
    shutil.copy(ds / '_ds_bundle.js', dc / 'ds' / '_ds_bundle.js')
    shutil.copy(ds / 'styles.css', dc / 'ds' / 'styles.css')
    for t in ('colors', 'spacing', 'effects'):
        shutil.copy(ds / 'tokens' / f'{t}.css', dc / 'ds' / 'tokens' / f'{t}.css')
    typo = (ds / 'tokens' / 'typography.css').read_text()
    typo = re.sub(r"@import url\('https://fonts\.googleapis\.com[^']*'\);\s*", '', typo)
    typo = re.sub(r'@font-face\s*\{[^}]*JetBrains[^}]*\}\s*', '', typo)  # --font-mono is never used
    typo = (REPO / 'tools' / 'fonts.css').read_text() + '\n' + typo
    (dc / 'ds' / 'tokens' / 'typography.css').write_text(typo)
    for j in SHARED_JS:
        t = rewrite((design / j).read_text(), mmap)
        if j == 'page-curtain.js':
            t = patch_curtain(t)
        if j == 'site-motion.js':
            t = patch_motion(t)
        (dc / j).write_text(t)


def main():
    # single-page mode: python3 -I tools/build-from-design.py --page "Home Project Series"
    # (builds that page from tools/pages/ without the handoff, using the components bundled in the built pages)
    if '--page' in sys.argv:
        names = sys.argv[sys.argv.index('--page') + 1:]
        assert names and all(n in ROUTES for n in names), f'--page takes page names from ROUTES: {list(ROUTES)}'
        for route, out, size in build(None, media_map(None), only=names):
            print(f'{route:18} -> {out:22} {size // 1024}K')
        return
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(args) != 1:
        sys.exit(__doc__)
    design = args[0]
    if '--no-media' not in sys.argv:
        subprocess.run([sys.executable, '-I', str(REPO / 'tools' / 'optimize-design-media.py'), design], check=True)
    mmap = media_map(design)
    copy_runtime(design, mmap)
    for route, out, size in build(design, mmap):
        print(f'{route:18} -> {out:22} {size // 1024}K')
    # the hand-written programmes page (products.html) borrows the freshly built SiteNav
    import importlib.util
    spec = importlib.util.spec_from_file_location('products_nav', REPO / 'tools' / 'products_nav.py')
    products_nav = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(products_nav)
    for route, out in products_nav.apply_all():
        print(f'{route:18} -> {out:22} (site nav refreshed)')


if __name__ == '__main__':
    main()
