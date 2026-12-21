"""Give the hand-written pages (products.html, home-project-series.html) the site's own navigation bar and footer.

These pages aren't built from the design, so it borrows the SiteNav from a built page (privacy.html):
the runtime, the bundled shared components and the nav's own patches (glass + liquid hover) go between
the <!-- site-nav:head --> markers in its head, and an <x-dc> that renders only <dc-import name="SiteNav">
and <dc-import name="SiteFooter"> goes between the <!-- site-nav:body --> markers after its <main>
(the nav is position:fixed, so it still sits at the top). The page's own content stays
outside <x-dc>, so the design runtime never touches it. Not copied: the intro video and the teal-grid
motion, and on products.html the floating "Explore our programmes" button (that's the page it opens).
home-project-series.html keeps the button and marks "Program" as the current nav link (see PAGES).

tools/build-from-design.py runs this after every build, so the nav stays in step with the other pages.
Run it by hand after changing privacy.html without a full build:  python3 -I tools/products_nav.py
"""
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent

HEAD = ('<!-- site-nav:head -->', '<!-- /site-nav:head -->')
BODY = ('<!-- site-nav:body -->', '<!-- /site-nav:body -->')


def _between(text, start, end):
    i, j = text.index(start), text.index(end)
    assert i < j, f'{start} must come before {end}'
    return i + len(start), j


def _drop_inline_script(text, guard):
    if guard not in text:
        return text
    i = text.index(guard)
    s = text.rindex('<script>', 0, i)
    e = text.index('</script>', i) + len('</script>')
    return text[:s] + text[e:].lstrip('\n')


# page -> (nav link shown as current, keep the "Explore our programmes" button)
PAGES = {
    'products.html': ('', False),
    'home-project-series.html': ('Program', True),
}


def nav_parts(shell, active='', fab=False):
    """The head assets and the <x-dc> nav block, taken from a built page."""
    head = shell[:shell.index('</head>')]
    start = head.index('<link rel="preload" href="/dc/react.production.min.js"')
    end = head.index('<script src="/dc/support.js"></script>') + len('<script src="/dc/support.js"></script>')
    assets = head[start:end]
    if not fab:
        assets = _drop_inline_script(assets, 'window.__gesProductsFab')
    # fonts and the hero are the page's own business
    assets = re.sub(r'<link rel="preload" href="/assets/[^"]*"[^>]*>\n?', '', assets)

    body_html = shell[shell.rindex('\n<body>\n'):]  # the real body (the bundled scripts in the head contain '<body>' too)
    helmet = body_html[body_html.index('<helmet>'):body_html.index('</helmet>') + len('</helmet>')]
    keep = [line for line in helmet.split('\n')
            if not re.match(r'\s*<(title|meta)\b', line)
            and 'rel="icon"' not in line
            and 'site-intro.js' not in line and 'site-motion.js' not in line]
    helmet = '\n'.join(keep)
    # the page's design-specific styles (pop dots etc.): keep only the base styles block
    blocks = re.findall(r'\s*<style>.*?</style>', helmet, flags=re.S)
    for b in blocks:
        if 'body { margin:0' not in b:
            helmet = helmet.replace(b, '')
    nav = re.search(r'<dc-import name="SiteNav"[^>]*></dc-import>', body_html)
    assert nav, 'built page has no SiteNav import'
    nav_tag = re.sub(r'active="[^"]*"', f'active="{active}"', nav.group(0))
    footer = re.search(r'<dc-import name="SiteFooter"[^>]*></dc-import>', body_html)
    assert footer, 'built page has no SiteFooter import'
    body = ('<x-dc data-ges-nav-only>\n' + helmet + '\n'
            '<div style="font-family:var(--font-sans);">\n  ' + nav_tag + '\n  ' + footer.group(0) + '\n</div>\n</x-dc>')
    return assets, body


def apply(page_path=REPO / 'products.html', shell_path=REPO / 'privacy.html'):
    page = page_path.read_text()
    active, fab = PAGES.get(Path(page_path).name, ('', False))
    assets, body = nav_parts(shell_path.read_text(), active, fab)
    a, b = _between(page, *HEAD)
    page = page[:a] + '\n' + assets + '\n' + page[b:]
    a, b = _between(page, *BODY)
    page = page[:a] + '\n' + body + '\n' + page[b:]
    page_path.write_text(page)
    return page_path


def apply_all(shell_path=REPO / 'privacy.html'):
    """Refresh every hand-written page; yields (route, file) for each."""
    for name in PAGES:
        apply(REPO / name, shell_path)
        yield '/' + name[:-len('.html')], name


if __name__ == '__main__':
    if sys.argv[1:]:
        print('updated', apply(*[Path(p) for p in sys.argv[1:3]]))
    else:
        for route, name in apply_all():
            print('updated', name)
