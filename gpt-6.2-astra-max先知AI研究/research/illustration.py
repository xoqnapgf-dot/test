"""Create the report's unscaled technical plate in isometric coordinates."""
import math
import pathlib
import random

random.seed(27)
out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 356" role="img" aria-labelledby="title desc">',
       '<title id="title">Exploded mixture-of-experts architecture</title>',
       '<desc id="desc">An isometric technical diagram of input tokens, routing planes, and selectively active expert blocks.</desc>',
       '<defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M-1,4 4,-1 M3,5 5,3" stroke="#477460" stroke-width=".45"/></pattern></defs>']


def xy(x, y, z):
    return (306 + (x-y)*0.96, 243 + (x+y)*0.37-z)


def pts(*coords):
    return ' '.join('%.2f,%.2f' % xy(*c) for c in coords)


def poly(coords, fill, stroke='#436f5a', width=0.65, extra=''):
    out.append(f'<polygon points="{pts(*coords)}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linejoin="round" {extra}/>')


def line(a,b,color='#759984',width=.65,dash=''):
    pa,pb=xy(*a),xy(*b)
    out.append('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" stroke-width="%.2f" %s/>'%(*pa,*pb,color,width,('stroke-dasharray="'+dash+'"') if dash else ''))


def cube(x,y,z,w,d,h,colors,stroke='#48725d',sw=.65):
    top,left,right=colors
    poly([(x,y,z+h),(x+w,y,z+h),(x+w,y+d,z+h),(x,y+d,z+h)],top,stroke,sw)
    poly([(x,y+d,z+h),(x+w,y+d,z+h),(x+w,y+d,z),(x,y+d,z)],left,stroke,sw)
    poly([(x+w,y,z+h),(x+w,y+d,z+h),(x+w,y+d,z),(x+w,y,z)],right,stroke,sw)


# Drafting plane, projection lines, and registration marks are part of the figure.
for i in range(-200, 201, 20):
    line((i,-180,-16),(i,180,-16),'#c6d9bd',.45)
    line((-180,i,-16),(180,i,-16),'#c6d9bd',.45)
for x,y in [(-82,-82),(-82,82),(82,-82),(82,82)]:
    line((x,y,-16),(x,y,179),'#8da38a',.65,'3 5')
for x,y in [(-104,90),(96,104),(-110,-93),(104,-89)]:
    line((x-4,y,-16),(x+4,y,-16),'#548268',1)
    line((x,y-4,-16),(x,y+4,-16),'#548268',1)

# A dense input lattice sits beneath the separately drawn routing planes.
cube(-78,-78,0,156,156,14,('#c3d9b9','#84a88a','#769d7a'))
for k in range(14):
    v=-78+k*12
    line((v,-78,14),(v,78,14),'#638a6d',.6)
    line((-78,v,14),(78,v,14),'#638a6d',.6)
    line((v,78,0),(v,78,14),'#64896b',.8)
    line((78,v,0),(78,v,14),'#506f54',.8)
for h in (4,9):
    line((-78,78,h),(78,78,h),'#567e60',.7)
    line((78,-78,h),(78,78,h),'#567e60',.7)

cube(-82,-82,36,164,164,4,('#dbe8ce','#aac3a5','#99b69a'))
for k in range(11):
    v=-75+k*15
    line((v,-75,40),(v,75,40),'#8aa88b',.55)
    line((-75,v,40),(75,v,40),'#8aa88b',.55)
for x in range(-70,71,14):
    for y in range(-70,71,14):
        px,py=xy(x,y,40)
        out.append(f'<circle cx="{px:.2f}" cy="{py:.2f}" r="1.05" fill="#769276"/>')

# The middle wafer uses a denser matrix of computation tiles.
cube(-80,-80,69,160,160,6,('#d0dfc5','#92ae92','#7a9c7e'))
for i in range(16):
    for j in range(16):
        x,y=-77+i*9.7,-77+j*9.7
        val=random.choice(['#8aaa8a','#a0b99b','#c5d6ba','#6d9173','#b4c9ab'])
        poly([(x,y,75.2),(x+8.2,y,75.2),(x+8.2,y+8.2,75.2),(x,y+8.2,75.2)],val,'#557b5f',.3)

# Separated expert blocks: only selected volumes are densely inked.
colors=[('#cadebd','#9dbb99','#89aa89'),('#adc9a7','#7ea186','#6d9478'),('#7ea98b','#56866c','#42745b'),('#d9e6cd','#a9c2a4','#96b196')]
for i,j in sorted([(i,j) for i in range(4) for j in range(4)],key=lambda a:sum(a)):
    x,y=-77+i*41,-77+j*41
    z=105+([2,0,1,1,3,0,0,1,0,2,0,0,0,0,0,0][i*4+j])*4
    h=20 if (i,j) not in [(0,3),(2,1)] else 26
    col=colors[(i*3+j*2+(i==j))%4]
    cube(x,y,z,31,31,h,col)
    for n in range(1,5):
        k=n*6.2
        line((x+k,y,z+h),(x+k,y+31,z+h),'#688d70',.48)
        line((x,y+k,z+h),(x+31,y+k,z+h),'#688d70',.48)
        line((x+k,y+31,z),(x+k,y+31,z+h),'#688d70',.55)
        line((x+31,y+k,z),(x+31,y+k,z+h),'#587e60',.55)
    for k in [h/3,h*2/3]:
        line((x,y+31,z+k),(x+31,y+31,z+k),'#688d70',.55)
        line((x+31,y,z+k),(x+31,y+31,z+k),'#587e60',.55)

for x,y,z,w in [(-56,-28,166,11),(28,-63,157,9),(-62,23,160,7)]:
    cube(x,y,z,w,w,w,('#c0d5b6','#92b398','#7a9c81'))
    line((x+w/2,y+w/2,z-4),(x+w/2,y+w/2,137),'#90a88d',.65,'2 3')

out.append('''<g fill="none" stroke="#829b7f" stroke-width=".7">
<path d="M420 110h33l15-14h69"/><circle cx="420" cy="110" r="2" fill="#739573"/>
<path d="M460 193h27l15-13h46"/><circle cx="460" cy="193" r="2" fill="#739573"/>
<path d="M194 248h-43l-16 13H89"/><circle cx="194" cy="248" r="2" fill="#739573"/>
</g><g fill="#67836a" font-family="monospace" font-size="8.2" letter-spacing="1.2">
<text x="467" y="89">EXPERTS</text><text x="503" y="174">ROUTER</text><text x="90" y="255">INPUT</text>
</g>''')
out.append('</svg>')
dest=pathlib.Path(__file__).resolve().parent.parent/'public/images/architecture.svg'
dest.parent.mkdir(parents=True,exist_ok=True)
dest.write_text('\n'.join(out))