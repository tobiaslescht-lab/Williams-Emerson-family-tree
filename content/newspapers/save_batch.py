import sys,re,json
p,label=sys.argv[1],sys.argv[2]
t=open(p).read()
# find last "text":"..." JSON string containing a '## ' heading
ms=list(re.finditer(r'"text":"((?:[^"\\]|\\.)*)"',t))
best=None
for m in ms:
    if '## ' in m.group(1) and ('Download' in m.group(1) or 'OCR' in m.group(1)): best=m
s=json.loads('"'+best.group(1)+'"')
open(f'{label}_full_report.md','w').write(s)
parts=re.split(r'\n(?=## )',s)
n=0
for part in parts[1:]:
    head=part.split('\n',1)[0][3:]
    slug=re.sub(r'[^A-Za-z0-9]+','_',head)[:90].strip('_')
    open(f'{label}_{slug}.md','w').write('# '+head+'\n'+part.split('\n',1)[1]+'\n'); n+=1
print(n,'articles saved')
