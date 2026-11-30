"""Rebuild the lost jobs/02ca034b/tmp/confirm folder from the session transcript.
Replays Write and Edit tool calls in order; saves Workflow scripts and args; logs Bash commands that touched the folder."""
import json, sys, os

src, out = sys.argv[1], sys.argv[2]
BS = chr(92)
os.makedirs(out, exist_ok=True)
files = {}
log = []
wfn = 0
results = {}   # tool_use_id -> is_error
pending = []   # (id, kind, payload)

rows = []
with open(src, encoding='utf-8', errors='replace') as f:
    for line in f:
        try:
            rows.append(json.loads(line))
        except Exception:
            pass

for o in rows:
    c = (o.get('message') or {}).get('content')
    if not isinstance(c, list):
        continue
    for b in c:
        if isinstance(b, dict) and b.get('type') == 'tool_result':
            results[b.get('tool_use_id')] = bool(b.get('is_error'))

for o in rows:
    c = (o.get('message') or {}).get('content')
    if not isinstance(c, list):
        continue
    ts = (o.get('timestamp') or '')[:19]
    for b in c:
        if not isinstance(b, dict) or b.get('type') != 'tool_use':
            continue
        name, inp, tid = b.get('name'), b.get('input') or {}, b.get('id')
        err = results.get(tid, None)
        if name in ('Write', 'Edit'):
            fp = (inp.get('file_path') or '').replace(BS, '/')
            if '/tmp/confirm/' not in fp:
                continue
            rel = fp.split('/tmp/confirm/')[-1]
            if err:
                log.append(f'{ts} {name} {rel} FAILED (skipped)')
                continue
            if name == 'Write':
                files[rel] = inp.get('content', '')
                log.append(f'{ts} Write {rel} {len(files[rel])}')
            else:
                cur = files.get(rel)
                old, new = inp.get('old_string', ''), inp.get('new_string', '')
                if cur is None or old not in cur:
                    log.append(f'{ts} Edit {rel} OLD-NOT-FOUND')
                    continue
                files[rel] = cur.replace(old, new) if inp.get('replace_all') else cur.replace(old, new, 1)
                log.append(f'{ts} Edit {rel} ok')
        elif name == 'Workflow':
            wfn += 1
            meta = {k: v for k, v in inp.items() if k not in ('script', 'args')}
            if 'script' in inp:
                with open(os.path.join(out, f'wf{wfn:02d}-script.js'), 'w', encoding='utf-8') as g:
                    g.write(inp['script'])
            if 'args' in inp:
                with open(os.path.join(out, f'wf{wfn:02d}-args.json'), 'w', encoding='utf-8') as g:
                    json.dump(inp['args'], g, ensure_ascii=False, indent=1)
            log.append(f'{ts} Workflow #{wfn} {json.dumps(meta)[:300]} err={err}')
        elif name in ('Bash', 'PowerShell'):
            cmd = inp.get('command', '')
            if 'confirm' in cmd:
                log.append(f'{ts} {name} err={err}: ' + cmd.replace('\n', ' ; ')[:600])

for rel, content in files.items():
    path = os.path.join(out, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='') as g:
        g.write(content)
with open(os.path.join(out, '_recover-log.txt'), 'w', encoding='utf-8') as g:
    g.write('\n'.join(log))
print('recovered', len(files), 'files;', wfn, 'workflow calls;', len(log), 'log lines')
