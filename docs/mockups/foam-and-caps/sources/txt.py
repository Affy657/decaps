import re,sys,html,glob,os
for f in sys.argv[1:]:
    s=open(f+'.dc.html',encoding='utf8').read()
    b=s[s.index('</helmet>')+9:] if '</helmet>' in s else s
    b=b.split('</x-dc>')[0]
    b=re.sub(r'<(style|svg|script)[^>]*>.*?</\1>','',b,flags=re.S)
    al=re.sub(r'<(?:input|textarea)[^>]*?(?:placeholder|value)="([^"]*)"[^>]*>',r' [field: \1] ',b)
    al=re.sub(r'<button[^>]*aria-label="([^"]*)"[^>]*>',r' (btn \1) ',al)
    t=re.sub(r'<[^>]+>','|',al);t=html.unescape(re.sub(r'\s+',' ',t));t=re.sub(r'(\|\s*)+',' | ',t)
    print('##',f,t[:1500])
