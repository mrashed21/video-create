"""Font resolution (portable across Windows, Linux, macOS, and Google Colab).
Bundled OFL fonts first, then Google Fonts download cache, then system fonts."""
import os, subprocess, tempfile, urllib.request
from pathlib import Path

ASSETS = Path(__file__).resolve().parent.parent.parent / 'assets' / 'fonts'
CACHE = Path(os.environ.get('VC_FONT_CACHE', str(Path(tempfile.gettempdir()) / 'gv_fonts')))
GF = 'https://github.com/google/fonts/raw/main/ofl'
BUNDLED = {'bn': 'HindSiliguri-Bold.ttf', 'latin': 'Poppins-Bold.ttf'}
URLS = {
    'hi': (GF + '/notosansdevanagari/NotoSansDevanagari%5Bwdth%2Cwght%5D.ttf', 'NotoSansDevanagari.ttf'),
    'ar': (GF + '/notosansarabic/NotoSansArabic%5Bwdth%2Cwght%5D.ttf', 'NotoSansArabic.ttf'),
    'ta': (GF + '/notosanstamil/NotoSansTamil%5Bwdth%2Cwght%5D.ttf', 'NotoSansTamil.ttf'),
    'te': (GF + '/notosanstelugu/NotoSansTelugu%5Bwdth%2Cwght%5D.ttf', 'NotoSansTelugu.ttf'),
    'gu': (GF + '/notosansgujarati/NotoSansGujarati%5Bwdth%2Cwght%5D.ttf', 'NotoSansGujarati.ttf'),
    'ml': (GF + '/notosansmalayalam/NotoSansMalayalam%5Bwdth%2Cwght%5D.ttf', 'NotoSansMalayalam.ttf'),
    'pa': (GF + '/notosansgurmukhi/NotoSansGurmukhi%5Bwdth%2Cwght%5D.ttf', 'NotoSansGurmukhi.ttf'),
    'th': (GF + '/notosansthai/NotoSansThai%5Bwdth%2Cwght%5D.ttf', 'NotoSansThai.ttf'),
    'latin-ext': (GF + '/notosans/NotoSans%5Bwdth%2Cwght%5D.ttf', 'NotoSans.ttf'),
}
SCRIPT = {
    'bn': 'bn', 'as': 'bn', 'en': 'latin', 'latin': 'latin', 'es': 'latin', 'fr': 'latin',
    'de': 'latin', 'pt': 'latin', 'id': 'latin', 'tr': 'latin', 'it': 'latin', 'nl': 'latin',
    'hi': 'hi', 'mr': 'hi', 'ne': 'hi', 'sa': 'hi', 'ar': 'ar', 'ur': 'ar', 'fa': 'ar',
    'ta': 'ta', 'te': 'te', 'gu': 'gu', 'ml': 'ml', 'pa': 'pa', 'th': 'th',
    'ja': 'cjk', 'ko': 'cjk', 'zh': 'cjk', 'vi': 'latin-ext', 'pl': 'latin-ext',
    'cs': 'latin-ext', 'ro': 'latin-ext',
}


def _system(lang):
    try:
        out = subprocess.run(['fc-list', ':lang=' + lang, 'file', 'style'], capture_output=True, text=True, timeout=15).stdout
    except Exception:
        return None
    best = None
    for line in out.splitlines():
        f = line.split(':')[0].strip()
        if not f.lower().endswith(('.ttf', '.otf', '.ttc')):
            continue
        if 'bold' in line.lower() and 'oblique' not in line.lower() and 'italic' not in line.lower():
            return f
        best = best or f
    return best


def resolve(lang='bn'):
    if os.environ.get('VC_FONT') and Path(os.environ['VC_FONT']).exists():
        return os.environ['VC_FONT']
    sc = SCRIPT.get(lang, lang)
    if sc in BUNDLED and (ASSETS / BUNDLED[sc]).exists():
        return str(ASSETS / BUNDLED[sc])
    CACHE.mkdir(parents=True, exist_ok=True)
    if sc in URLS:
        url, fn = URLS[sc]
        dst = CACHE / fn
        if not dst.exists() or dst.stat().st_size < 10000:
            try:
                urllib.request.urlretrieve(url, str(dst))
            except Exception as e:
                print('font download failed:', e)
        if dst.exists() and dst.stat().st_size > 10000:
            return str(dst)
    f = _system(lang)
    if f:
        return f
    for p in (
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
        r'C:\Windows\Fonts\segoeuib.ttf',
        r'C:\Windows\Fonts\arialbd.ttf',
    ):
        if os.path.exists(p):
            return p
    return str(ASSETS / BUNDLED['latin'])
