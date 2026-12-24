"""Run with the upstream scripts directory as the only argument. No network."""
import json
import pathlib
import subprocess
import sys
import tempfile

adapter = pathlib.Path(__file__).resolve().parents[1]/'plugins/yakimo/scripts/cognitive.py'
tools = pathlib.Path(sys.argv[1]).resolve()
ticket = 'run-abcdefgh'
with tempfile.TemporaryDirectory() as cwd:
    def call(*args, fail=False):
        proc = subprocess.run([sys.executable,'-I',*args],cwd=cwd,text=True,capture_output=True)
        assert bool(proc.returncode) == fail, (args, proc.stderr)
        return proc.stdout

    call(adapter,'install',tools)
    cmd = '.yakimo-cw/cw.py'
    call(cmd,'install',tools,fail=True)
    draft = pathlib.Path(cwd)/'draft.md'
    draft.write_text('Hello\n\nSecond')
    # Stub only the network call. Use the actual pinned feed for every transition.
    start = """import runpy,sys
g=runpy.run_path('.yakimo-cw/cw.py')
mod=g['module']
def local(name):
    m=mod(name)
    if name=='fetch_norms':
        m.fetch=lambda _: {'files':{'SKILL.md':{'content':'## Example'}},'history':[{'version':'a'*40,'committed_at':'fixture'}]}
    return m
g['main'].__globals__['module']=local
sys.argv=['cw','prepare','draft.md']
g['main']()"""
    def begin():
        key = json.loads(call('-c',start).splitlines()[-1])['ticket']
        call(cmd,'next',key,fail=True)
        call(cmd,'norm',key)
        call(cmd,'norm',key,fail=True)
        assert 'Hello' in call(cmd,'next',key)
        return key

    call('-c',start.replace("'draft.md'",repr(str(draft))),fail=True)
    ticket = begin()
    entry = dict(mode='迷う',open=[],closed=[],flags=[])
    flag = dict(section='Example',quote='Hello',effect='I could not continue.')
    good = json.dumps(dict(entry,flags=[flag]))
    call(cmd,'next',ticket,fail=True)
    call(cmd,'check',ticket,fail=True)
    call(cmd,'stop',ticket,'--log',json.dumps(entry),fail=True)
    for change in [dict(quote='Second'),dict(section='unknown'),dict(section='Exam'),dict(effect='')]:
        call(cmd,'next',ticket,'--log',json.dumps(dict(entry,flags=[flag|change])),fail=True)
    call(cmd,'stop',ticket,'--log',good)
    assert json.loads(call(cmd,'check',ticket))['status']=='reader'
    call(cmd,'next',ticket,fail=True)
    ticket = begin()
    assert 'Second' in call(cmd,'next',ticket,'--log',good)
    call(cmd,'next',ticket,'--log',json.dumps(entry))
    assert json.loads(call(cmd,'check',ticket))['status']=='end'
    extra = json.loads(call('-c',start.replace('## Example','## Example\\r\\n')).splitlines()[-1])['ticket']
    call(cmd,'norm',extra)
    draft.write_text('［画像なし')
    assert json.loads(call('-c',start).splitlines()[-1])['missing']==0
    draft.write_text('![absent](missing.png)')
    assert json.loads(call('-c',start).splitlines()[-1])['missing']==1
    draft.write_text('Changed')
    call(cmd,'check',ticket,fail=True)
    print('Verified ordered reading, invalid records, early stop, end and draft mutation')

    original='Hello again. aaa\n\nSecond again.\n\nFuture'
    draft.write_text(original)
    ticket=begin()
    state=pathlib.Path(cwd)/'.yakimo-cw'/ticket/'state.json'
    def reject(**changes):
        before=state.read_bytes()
        call(cmd,'next',ticket,'--log',json.dumps(dict(entry,flags=[flag|changes])),fail=True)
        assert state.read_bytes()==before
    reject(quote='aa')
    reject(quote='Second')
    reject(quote='Fake')
    reject(anchorBlock=1)
    assert 'Second' in call(cmd,'next',ticket,'--log',json.dumps(entry))
    reject(quote='again')
    reject(quote='Future')
    assert 'Future' in call(cmd,'next',ticket,'--log',good)
    call(cmd,'next',ticket,'--log',json.dumps(entry))
    data=json.loads(call(cmd,'check',ticket))
    assert [row['block'] for row in data['logs']]==[1,2,3]
    assert data['logs'][1]['flags']==[flag|{'anchorBlock':1}]
    assert draft.read_text()==original
    for wrong in (2,True,0,3):
        tampered=json.loads(state.read_text())
        tampered['logs'][1]['flags'][0]['anchorBlock']=wrong
        state.write_text(json.dumps(tampered))
        call(cmd,'check',ticket,fail=True)
    print('Verified retrospective anchors, observation order, rejects and draft preservation')
