#!/usr/bin/env python3
"""Pack generated RGBA game art into deterministic atlas layouts.

This only crops, scales, and packs existing transparent source artwork.
No content is painted, recoloured or background-removed here.  The image
sources themselves were generated/edited using imagegen.
Pass a JSON path mapping source keys to generated PNGs with --sources.
"""
from pathlib import Path
import argparse,json,math
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--sources',required=True);p.add_argument('--only');args=p.parse_args()
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'dist/assets/gameplay';OUT.mkdir(parents=True,exist_ok=True)
sources=json.loads(Path(args.sources).read_text())
metas=json.loads((OUT/'atlas-metadata.json').read_text()) if args.only and (OUT/'atlas-metadata.json').exists() else {}
def rgba(path):return Image.open(path).convert('RGBA')
def bbox(im):
    # Threshold only determines crop metadata. Alpha pixels remain unchanged.
    return im.getchannel('A').point(lambda a:255 if a>70 else 0).getbbox()
def cells(path,cols,rows):
    im=rgba(path);w,h=im.size
    return [im.crop((round((i%cols)*w/cols),round((i//cols)*h/rows),round((i%cols+1)*w/cols),round((i//cols+1)*h/rows))) for i in range(cols*rows)]
def row_cells(path,cols,edges):
    # The creature source has uneven vertical gutters. Explicit row cuts
    # keep the next row's crow feathers out of the guard-dog frames.
    im=rgba(path);w,h=im.size
    return [im.crop((round(col*w/cols),edges[row],round((col+1)*w/cols),edges[row+1])) for row in range(len(edges)-1) for col in range(cols)]
def save(im,name):
    target=OUT/(name+'.webp');temporary=OUT/(name+'.webp.next')
    im.save(temporary,format='WEBP',quality=90,method=6,alpha_quality=100)
    temporary.replace(target)
def pack(name,frames,cols,cell=512,pad=14,foot=True):
    if args.only and args.only!=name:return
    rows=math.ceil(len(frames)/cols);out=Image.new('RGBA',(cell*cols,cell*rows));fr=[]
    for i,im in enumerate(frames):
        b=bbox(im)
        if not b:raise ValueError(f'{name} frame {i} is empty')
        cut=im.crop(b);scale=min((cell-pad*2)/cut.width,(cell-pad*2)/cut.height)
        newsize=(max(1,round(cut.width*scale)),max(1,round(cut.height*scale)))
        cut=cut.resize(newsize,Image.Resampling.LANCZOS)
        dx=(cell-cut.width)//2;dy=cell-pad-cut.height if foot else (cell-cut.height)//2
        x=(i%cols)*cell+dx;y=(i//cols)*cell+dy
        out.alpha_composite(cut,(x,y))
        fr.append({'x':x,'y':y,'w':cut.width,'h':cut.height,'anchorX':cut.width/2,'anchorY':cut.height,'cellX':(i%cols)*cell,'cellY':(i//cols)*cell})
    save(out,name);metas[name]={'src':'assets/gameplay/'+name+'.webp','cols':cols,'rows':rows,'cellWidth':cell,'cellHeight':cell,'frames':fr}
    return out
# Preserve one common body scale within each heroine and every outfit, while
# translating each frame to a single fixed foot line.  This removes baseline
# jitter without scaling crouch poses up into standing poses.
for hero in ['layla','layali']:
    if args.only:continue
    variants=[('',sources[hero])]+[('-'+c,sources[hero+'-'+c]) for c in ['racer','garden','mechanic','sailor','rain','party'] if hero+'-'+c in sources]
    sets={suffix:cells(path,6,4) for suffix,path in variants}
    if any(im.getchannel('A').getextrema()[0]>10 for frame in sets.values() for im in frame):
        raise ValueError(f'{hero} atlas has an opaque background; imagegen extraction required')
    globalScale=min(232/max(bbox(im)[3]-bbox(im)[1] for im in frame) for frame in sets.values())
    globalScale=min(globalScale,min(240/max(bbox(im)[2]-bbox(im)[0] for im in frame) for frame in sets.values()))
    for suffix,frame in sets.items():
        # Layali's original generated board allocated two extra jump poses;
        # map the same 24 slots consistently to the canonical state order.
        order=list(range(24)) if hero=='layla' else [0,1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,18,19,20,21,17,13,22,23]
        out=Image.new('RGBA',(1536,1024));fr=[]
        for i,sourceIndex in enumerate(order):
            im=frame[sourceIndex];b=bbox(im);cut=im.crop(b)
            cut=cut.resize((round(cut.width*globalScale),round(cut.height*globalScale)),Image.Resampling.LANCZOS)
            # Preserve original cell centre horizontally, so reaching arms do
            # not recenter the torso and create side-to-side animation jitter.
            dx=round(128+(b[0]-im.width/2)*globalScale);dy=244-cut.height
            out.alpha_composite(cut,((i%6)*256+dx,(i//6)*256+dy))
            fr.append({'x':(i%6)*256,'y':(i//6)*256,'w':256,'h':256,'anchorX':128,'anchorY':244})
        name='hero-'+hero+suffix;save(out,name);metas[name]={'src':'assets/gameplay/'+name+'.webp','cols':6,'rows':4,'cellWidth':256,'cellHeight':256,'frames':fr,'foot':[128,244]}
pack('enemies',cells(sources['enemies'],4,2),4)
if 'enemy_humans' in sources and 'enemy_creatures' in sources and (not args.only or args.only=='enemies-walk'):
    # Four gait phases for each of eight enemy families.  Use one scale for
    # each row; independent per-frame fitting would make heads pulse in size.
    creature=rgba(sources['enemy_creatures'])
    edges=[round(v*creature.height/1247) for v in [0,320,590,890,1247]]
    frame=cells(sources['enemy_humans'],4,4)+row_cells(sources['enemy_creatures'],4,edges)
    out=Image.new('RGBA',(1024,2048));fr=[]
    for row in range(8):
        rowframes=frame[row*4:row*4+4]
        scale=min(232/max(bbox(im)[2]-bbox(im)[0] for im in rowframes),232/max(bbox(im)[3]-bbox(im)[1] for im in rowframes))
        for phase,im in enumerate(rowframes):
            b=bbox(im);cut=im.crop(b).resize((round((b[2]-b[0])*scale),round((b[3]-b[1])*scale)),Image.Resampling.LANCZOS)
            dx=round(128+(b[0]-im.width/2)*scale)
            dy=244-cut.height if row not in [5,7] else round(128+(b[1]-im.height/2)*scale)
            dx=max(8,min(248-cut.width,dx))
            dy=max(8,min(248-cut.height,dy))
            out.alpha_composite(cut,(phase*256+dx,row*256+dy))
            fr.append({'x':phase*256,'y':row*256,'w':256,'h':256,'anchorX':128,'anchorY':244 if row not in [5,7] else 128})
    save(out,'enemies-walk');metas['enemies-walk']={'src':'assets/gameplay/enemies-walk.webp','cols':4,'rows':8,'cellWidth':256,'cellHeight':256,'frames':fr}
pack('bosses',cells(sources['bosses1'],2,2)+cells(sources['bosses2'],2,2),4)
support=cells(sources['support'],3,2)[:4]+cells(sources['parents'],2,1)
pack('support',support,3)
pack('weapons',cells(sources['weapons'],3,2),3,cell=256,pad=16,foot=False)
pack('forms',cells(sources['forms'],2,2),2)
if 'vehicles' in sources:pack('vehicles',cells(sources['vehicles'],2,1),2,cell=512,pad=16)
(OUT/'atlas-metadata.json').write_text(json.dumps(metas,separators=(',',':')),encoding='utf-8')
costumeIds=['default','racer','garden','mechanic','sailor','rain','party']
js='''// Sprite production contract: fixed 24-frame heroine budget; generated art,
// explicit timings and deterministic foot anchors. No full skeletal deformation.
export const HERO_ANIMATION = Object.freeze({
  cols:6, rows:4, maxFrames:24, cellWidth:256, cellHeight:256, foot:[128,244],
  run:{frames:[0,1,2,3,4,5,6,7],fps:12,loop:true},
  idle:{frames:[8,9,10,11],fps:4,loop:true},
  jump:{frames:[12,13,14,15],fps:8,loop:false},
  attack:{frames:[16,17,18,19],fps:14,loop:false},
  hurt:{frames:[20,21],fps:8,loop:false},
  climb:{frames:[22,23],fps:6,loop:true}
});
'''
js+='export const SPRITE_ATLASES = '+json.dumps(metas,separators=(',',':'))+';\n'
js+='export const GAMEPLAY_ASSETS = '+json.dumps({k:v['src'] for k,v in metas.items()},separators=(',',':'))+';\n'
js+='export const COSTUME_ASSETS = '+json.dumps({h:{c:'assets/gameplay/hero-'+h+('' if c=='default' else '-'+c)+'.webp' for c in costumeIds} for h in ['layla','layali']},separators=(',',':'))+';\n'
js+='export const WEAPON_GRIPS = [[.50,.84],[.48,.52],[.22,.68],[.65,.77],[.37,.67],[.38,.76]];\n'
js+='export const WEAPON_FACING = [1,1,1,-1,1,1];\n'
js+='export const ENEMY_ANIMATION = {cols:4,rows:8,framesPerEnemy:4,fps:8,loop:true};\n'
(ROOT/'dist/animation-manifest.js').write_text(js,encoding='utf-8')
print(json.dumps({'atlases':len(metas),'files':[str(p.relative_to(ROOT)) for p in OUT.glob('*.webp')],'totalMB':round(sum(p.stat().st_size for p in OUT.glob('*.webp'))/1024/1024,2)},ensure_ascii=False))
