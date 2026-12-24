"""Private, single-project adapter for the pinned Cognitive Writing tools. Run with -I."""
import argparse
import fcntl
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tempfile

HASHES = {
    'feed': 'cc425997d51aaa3405ae903155f4603224668d31575a3b11ea28961354a4f94d',
    'fetch_norms': '8743bb3ad54cb79d282249796193a82732ca3aea55200da790986311039a2840',
}
ROOT = Path(__file__).resolve().parent
NORM = 'cognitive-rhythm-writing'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def source(folder, name):
    data = (folder / (name + '.py')).read_bytes()
    require(digest(data) == HASHES[name], 'Expected pinned ' + name)
    return data


def install(folder):
    files = {name: source(folder, name) for name in HASHES}
    dest = Path('.yakimo-cw')
    dest.mkdir(mode=0o700)
    for name, data in files.items():
        (dest / (name + '.py')).write_bytes(data)
    shutil.copyfile(__file__, dest / 'cw.py')


def module(name):
    m = importlib.util.module_from_spec(importlib.util.spec_from_loader(name, loader=None))
    exec(compile(source(ROOT, name), name + '.py', 'exec'), vars(m))
    return m


def load(path):
    return json.loads(path.read_text(encoding='utf8'))


def save(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False), encoding='utf8')


def prepare(feed, draft, folds):
    require(not draft.is_absolute() and draft.is_file() and draft.resolve() == Path.cwd() / draft and
            draft.suffix == '.md', 'Use a regular project Markdown file without symlinks')
    raw = draft.read_bytes()
    blocks = feed.split_blocks(raw.decode(), folds)
    require(blocks, 'Empty draft')
    run = Path(tempfile.mkdtemp(dir=ROOT, prefix='run-'))
    # Only local raster references within the manuscript folder may be copied.
    def image(ref, file):
        if ref.startswith(('/', '\\')) or ':' in ref:
            return None
        path = (file.parent / ref.split('#')[0].split('?')[0]).resolve()
        require(path.is_relative_to(file.parent.resolve()), 'Image outside draft folder')
        if not path.is_file() or path.suffix.lower() not in {'.png','.jpeg','.jpg','.webp','.gif'}:
            return None
        return path
    feed.find_image = image
    references = sum(len(feed.IMAGE_REF.findall(b["text"])) for b in blocks)
    images = feed.attach_images(blocks, draft, run)
    sys.argv = ['fetch_norms.py', str(run)]
    module('fetch_norms').main()
    norm = (run / (NORM+'.md')).read_bytes()
    version = load(run / 'versions.json')[NORM]['version']
    require(norm.strip() and re.fullmatch('[0-9a-f]{40}', version), 'Missing norm')
    manifest = dict(ticket=run.name, draftHash=digest(raw), normHash=digest(norm),
                    version=version, total=len(blocks), images=images,
                    missing=references-images)
    feed.Feed(blocks, [norm.decode()], run)
    save(run/'manifest.json', dict(manifest, path=str(draft.resolve())))
    print(json.dumps(manifest))


def locate(quote, visible):
    # Only the delivered prefix is eligible. Include overlapping occurrences.
    anchor = None
    for index, block in enumerate(visible, 1):
        text = block['text']
        pos = text.find(quote)
        if pos >= 0:
            require(anchor is None and text.find(quote, pos+1)<0, 'Ambiguous quote')
            anchor = index
    require(anchor is not None, 'No visible match')
    return anchor


def validate(entry, visible, norm, stop, *, replay=False):
    def text(s):
        return isinstance(s, str) and bool(s.strip())
    require(isinstance(entry, dict) and set(entry)=={'mode','open','closed','flags'}
            and entry['mode'] in ('観察する','迷う','確信する','確かめ直す')
            and all(isinstance(entry[k], list) for k in ('open','closed','flags'))
            and all(text(s) for s in entry['open']+entry['closed']), 'Bad record')
    require(not stop or entry['flags'], 'Stop requires a reason in flags')
    fields = {'section','quote','effect'}
    for f in entry['flags']:
        require(isinstance(f, dict) and set(f)==(fields | {'anchorBlock'} if replay else fields)
                and all(text(f[k]) for k in fields)
                and f['section'] in re.findall(r'^#{1,6}[ \t]+(.+?)\s*$', norm, re.M), 'Missing evidence or incorrect quote/section')
        anchor = locate(f['quote'], visible)
        if replay:
            require(type(f['anchorBlock']) is int and f['anchorBlock']==anchor, 'Invalid quote anchor')
        else:
            f['anchorBlock'] = anchor


def step(feed, action, run, entry):
    meta = load(run/'manifest.json')
    norm = (run/(NORM+'.md')).read_bytes().decode()
    require(digest(norm.encode())==meta['normHash'], 'Changed norm')
    state = load(run/'state.json')
    blocks, logs, shown, end = (state[k] for k in ('blocks','logs','shown','stopped'))
    require(len(blocks)==meta['total'] and 0 <= shown <= len(blocks), 'Bad count')
    seen = run/'norm-read'
    if action == 'norm':
        require(not shown and not end and entry is None, 'Already started')
        seen.touch(exist_ok=False)
        print(norm)
        return
    require(seen.exists(), 'Read the norm first')
    if action == 'check':
        require(entry is None and digest(Path(meta['path']).read_bytes())==meta['draftHash'],
                'Changed draft')
        require(end in ('reader','end') and len(logs)==shown>0 and
                (end=='reader' or shown==len(blocks)), 'Incomplete feed')
        for i, row in enumerate(logs):
            require(row['block']==i+1, 'Record order')
            validate({k:v for k,v in row.items() if k!='block'}, blocks[:i+1], norm,
                     end=='reader' and i+1==shown, replay=True)
        anchors = [b['text'].strip()[:48] for b in blocks[:shown]]
        print(json.dumps(dict(status=end, shown=shown, logs=logs, anchors=anchors,
                              **{k:v for k,v in meta.items() if k!='path'}),ensure_ascii=False))
        return
    require(not end and len(logs)==max(0,shown-1), 'Closed or inconsistent feed')
    if shown:
        validate(entry,blocks[:shown],norm,action=='stop')
    else:
        require(entry is None and action=='next', 'Start with next')
    f = feed.Feed.__new__(feed.Feed)
    f.blocks,f.run,f.norms,f.shown,f.logs,f.stopped = blocks,run,[norm],shown,logs,end
    f.lock = feed.threading.Lock()
    code, result = getattr(f,action)(entry)
    require(code==200, 'Feed error')
    print(result)


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser()
    parser.add_argument('action', choices=['install','prepare','norm','next','stop','check'])
    parser.add_argument('target')
    parser.add_argument('--log', type=json.loads)
    parser.add_argument('--open-folds', action='store_true')
    a = parser.parse_args()
    if a.action=='install':
        return install(Path(a.target))
    feed = module('feed')
    if a.action=='prepare':
        return prepare(feed,Path(a.target),a.open_folds)
    require(re.fullmatch('run-[a-z0-9_]{8}',a.target), 'Bad ticket')
    run = ROOT/a.target
    with (run/'manifest.json').open() as handle:
        fcntl.flock(handle,fcntl.LOCK_EX)
        step(feed,a.action,run,a.log)


if __name__=='__main__':
    main()
