import re,glob,os,collections
F=[os.path.basename(f) for f in glob.glob('preview/Mousse-*.dc.html')];inn=collections.Counter()
for f in F:
    s=open('preview/'+f,encoding='utf8').read()
    for q in set(re.findall(r'href="([^"]+)"',s)):
        if q.endswith('.dc.html'):
            if q not in F: print('DEAD LINK',f,q)
            if q!=f: inn[q]+=1
    for c in '—–·→':
        if c in s: print('FORBIDDEN',repr(c),f)
print(len(F),'screens; no incoming link:',[f[7:-8] for f in sorted(F) if not inn[f]])
