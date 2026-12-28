"""Imágenes 3D de Téngase presente. Uso: python3 escena.py SALIDA ANCHO MUESTRAS tema:variante ..."""
import bpy, math, random, sys, os
from mathutils import Vector
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
LAP,NOC,MED,PAL,BLA,ORO='#1b34e0','#0b1354','#5f78ff','#c3cdff','#ffffff','#f5a816'
# Fondo de cada variante: celeste, crema y azul lapislázuli
FON=['#d5ddfb','#f3e6cc','#2038dc']
M={}
def mat(n,c,rug=.32,metal=0,vid=0,emi=0,capa=.35):
    if n in M:return M[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=lin(c);I['Roughness'].default_value=rug;I['Metallic'].default_value=metal
    if vid:I['Transmission Weight'].default_value=vid;I['IOR'].default_value=1.35
    I['Coat Weight'].default_value=capa;I['Coat Roughness'].default_value=.12
    if emi:I['Emission Color'].default_value=lin(c);I['Emission Strength'].default_value=emi
    M[n]=m;return m
def pon(o,m,suave=True):
    o.data.materials.clear();o.data.materials.append(m)
    if suave:
        for p in o.data.polygons:p.use_smooth=True
    return o
def caja(x,y,z,a,b,c,m,r=.06,rot=(0,0,0),seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot);o=bpy.context.object;o.scale=(a,b,c);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    w=o.modifiers.new('b','BEVEL');w.width=min(r,a*.49,b*.49,c*.49);w.segments=seg;w.limit_method='NONE';w=o.modifiers.new('n','WEIGHTED_NORMAL');return pon(o,m)
# Lámina con esquinas redondas en su plano
def lamina(x,y,z,a,b,g,m,r=.2,rot=(0,0,0),bisel=.03):
    c=bpy.data.curves.new('l','CURVE');c.dimensions='2D';c.fill_mode='BOTH';s=c.splines.new('POLY');P=[]
    for cx,cy,a0 in((a/2-r,b/2-r,0),(-a/2+r,b/2-r,90),(-a/2+r,-b/2+r,180),(a/2-r,-b/2+r,270)):
        for i in range(13):t=math.radians(a0+i*7.5);P.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    s.points.add(len(P)-1)
    for p,q in zip(s.points,P):p.co=(q[0],q[1],0,1)
    s.use_cyclic_u=True;c.extrude=max(g/2-bisel,.001);c.bevel_depth=bisel;c.bevel_resolution=4;c.offset=-bisel
    o=bpy.data.objects.new('l',c);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=rot;o.data.materials.append(m);return o
def esf(x,y,z,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=48,ring_count=24);return pon(bpy.context.object,m)
def cil(x,y,z,r,h,m,rot=(0,0,0),b=.03):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),rotation=rot,vertices=72);o=bpy.context.object;w=o.modifiers.new('b','BEVEL');w.width=min(b,h*.45,r*.45);w.segments=4;w.limit_method='ANGLE';o.modifiers.new('n','WEIGHTED_NORMAL');return pon(o,m)
def toro(x,y,z,R,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=(x,y,z),rotation=rot,major_segments=120,minor_segments=28);return pon(bpy.context.object,m)
def tubo(P,r,m,ciclo=False,suave=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.use_fill_caps=True;c.resolution_u=24
    s=c.splines.new('NURBS' if suave else 'POLY');s.points.add(len(P)-1)
    for p,q in zip(s.points,P):p.co=(*q,1)
    s.use_cyclic_u=ciclo
    if suave:s.order_u=3;s.use_endpoint_u=True
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def capsula(P,r,m):
    tubo(P,r,m);esf(*P[0],r,m);esf(*P[-1],r,m)
def grupo(rot,desde,loc=(0,0,0)):
    e=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(e)
    for o in list(bpy.context.scene.objects):
        if o not in desde and o is not e and o.parent is None:o.parent=e
    e.rotation_euler=rot;e.location=loc;return e
def ya():return set(bpy.context.scene.objects)

def objetos(tema,v):
    osc=v==2;A=mat('lap',LAP if not osc else '#ffffff',.28);B=mat('bla','#ffffff' if not osc else '#8fa2ff',.3);C=mat('med',MED if not osc else '#b9c5ff',.3);N=mat('noc',NOC,.25);O=mat('oro',ORO,.22,.85,capa=.2);V=mat('vid','#dbe3ff' if not osc else '#ffffff',.12,0,.92);S=mat('osc','#0a0f2e',.12)
    z=random.Random(tema+str(v));cam=dict(d=9.2,el=20,az=0,at=(0,0,1.2),f=62)
    if tema=='ley':
        for i in range(6):
            R=1.0+i*.42;n=8+i*4;h=i*.2
            for k in range(n):
                t=math.pi*(k/(n-1));a=t;x,y=R*math.cos(a),R*math.sin(a);f=k/(n-1);g=.34+v*.09<f<.62+v*.09
                esf(x,y,.16+h,.155,O if g else (A if i%2 else B))
            toro_=[(R*math.cos(math.pi*q/60),R*math.sin(math.pi*q/60),h-.05) for q in range(61)]
        caja(0,-.35,.3,.7,.34,.6,N if not osc else B,.07);esf(0,-.02,.82,.17,O);cam=dict(d=12.6,el=36,az=0,at=(0,1.1,.5),f=62)
    elif tema=='seguridad':
        ya0=ya();mx,my=[(1,0),(-1,1),(0,0)][v]
        for i in range(-3,4):
            for j in range(-2,3):
                if (i,j)==(mx,my):continue
                caja(i*.98,j*.98,z.random()*.14,.86,.86,.5,A if z.random()<.72 else (C if z.random()<.6 else B),.13)
        caja(mx*.98,my*.98,.72,1.12,1.12,.66,O,.17);cil(mx*.98,my*.98+.1,1.06,.17,.05,S,b=.01);caja(mx*.98,my*.98-.17,1.06,.15,.36,.05,S,.02)
        grupo((0,0,math.radians(24)),ya0);cam=dict(d=10.4,el=48,az=0,at=(0,0,.2),f=62)
    elif tema=='pago':
        p=ya();lamina(.35,.55,.1,3.5,2.2,.09,V if not osc else C,.24)
        lamina(0,0,.55,3.5,2.2,.09,A,.24);lamina(0,.55,.603,3.5,.42,.012,N if not osc else MAT_N(),.001,bisel=.002);lamina(-1.12,-.18,.61,.56,.44,.05,O,.09,bisel=.012)
        lamina(-.62,-.72,.605,1.55,.1,.02,B if not osc else C,.05,bisel=.004);lamina(1.2,-.72,.605,.5,.1,.02,B if not osc else C,.05,bisel=.004)
        cil(1.35,.95,1.05,.36,.12,O,(math.radians(25),math.radians(20),0),.04);cil(-1.85,-1.05,.95,.27,.11,O,(math.radians(-30),math.radians(25),0),.04)
        grupo((math.radians(52),math.radians(-10+v*8),math.radians(-13)),p,(0,0,1.45));cam=dict(d=11.2,el=8,az=0,at=(0,0,1.55),f=62)
    elif tema=='modelos':
        p=ya()
        for i,m in enumerate([N if not osc else C,A,V,B if not osc else V]):
            zz=i*.72;lamina(0,0,zz,2.7,2.7,.13,m,.3)
            for a in range(4):
                for b in range(4):
                    if z.random()<.92:esf(-.87+a*.58,-.87+b*.58,zz+.14,.095,O if z.random()<.27 else (B if i in(0,1) and not osc else A if not osc else N))
        grupo((0,0,math.radians(45+v*6)),p,(0,0,.25));cam=dict(d=10.8,el=24,az=0,at=(0,0,1.32),f=62)
    elif tema=='documento':
        p=ya();lamina(.42,.28,-.34,2.3,3.05,.05,C,.16,(0,0,math.radians(-9)));lamina(-.3,.12,-.16,2.3,3.05,.05,V,.16,(0,0,math.radians(6)))
        W=mat('pap','#ffffff',.5,capa=.05);lamina(0,0,0,2.3,3.05,.05,W,.16);L=A if not osc else mat('lap2',LAP,.3)
        lamina(-.38,1.14,.05,1.05,.17,.05,L if osc else N,.08,bisel=.015);h=1+v
        for i in range(6):
            w=[1.7,1.7,1.15][i%3];lamina(-.85+w/2 if i!=h else 0,.72-i*.36,.05 if i!=h else .1,w if i!=h else 1.86,.11 if i!=h else .24,.04 if i!=h else .09,mat('ren','#bcc8f7',.4) if i!=h else O,.05 if i!=h else .1,bisel=.012)
        grupo((math.radians(66),math.radians(4),math.radians(18)),p,(0,0,1.62));cam=dict(d=11,el=8,az=0,at=(0,0,1.6),f=62)
    elif tema=='verificar':
        p=ya()
        for i in range(6):
            w=[3.5,2.6,3.1][i%3];lamina(-1.9+w/2,1.45-i*.56,0,w,.24,.12,C if i%2 else (B if not osc else A),.12,bisel=.04)
        x,y=.55+v*.12,-.05;lamina(x-.1,.33,.13,1.35,.26,.14,O,.13,bisel=.04)
        toro(x,y,.72,1.02,.135,A if not osc else B,(0,0,0));cil(x,y,.72,.95,.05,V,b=.02)
        t=math.radians(-48);capsula([(x+1.15*math.cos(t),y+1.15*math.sin(t),.72),(x+2.15*math.cos(t),y+2.15*math.sin(t),.72)],.19,N if not osc else A)
        grupo((math.radians(38),0,math.radians(8)),p,(-.05,0,1.35));cam=dict(d=10.6,el=16,az=0,at=(.15,0,1.3),f=62)
    elif tema=='agente':
        caja(0,0,1.62,2.05,1.5,1.62,B if not osc else mat('b2','#ffffff',.3),.52,seg=10);caja(0,-.6,1.62,1.56,.5,.92,S,.3,seg=10)
        E=mat('ojo','#7fe0ff',.3,emi=5);[capsula([(s*.34,-.87,1.56),(s*.34,-.87,1.74)],.085,E) for s in(-1,1)]
        caja(0,.02,.42,1.35,1.0,.62,A if not osc else C,.28,seg=8);esf(0,0,2.72,.15,O);cil(0,0,2.5,.045,.3,N)
        for s in(-1,1):cil(s*1.09,0,1.62,.3,.2,A if not osc else C,(0,math.pi/2,0),.07)
        for i,(x,y,zz,m) in enumerate([(-2.35,.3,1.0,O),(-2.1,.8,2.25,C),(2.3,.35,.95,C),(2.15,.7,2.3,O if v else A)]):caja(x,y,zz,.62,.62,.62,m,.14,(math.radians(14),math.radians(20*(-1)**i),math.radians(24*(-1)**i)))
        cam=dict(d=10,el=9,az=[-14,12,0][v],at=(0,0,1.45),f=62)
    elif tema=='aprender':
        for i,m in enumerate([B,mat('p1',PAL,.3),C,A,N if not osc else O]):caja(-1.9+i*.95,0,.28+i*.24,.9,1.35,.56+i*.48,m,.09)
        esf(1.9,0,2.48+.42,.42,O if not osc else B);cam=dict(d=12.6,el=16,az=[-24,-16,-30][v],at=(0,0,1.62),f=62)
    elif tema=='chip':
        p=ya();lamina(0,0,0,3.9,3.9,.12,N if not osc else MAT_N(),.3);lamina(0,0,.2,2.25,2.25,.28,A if not osc else B,.24)
        lamina(0,0,.4,1.35,1.35,.14,S,.16)
        for a in range(3):
            for b in range(3):lamina(-.38+a*.38,-.38+b*.38,.5,.3,.3,.06,O if z.random()<.4 else C,.06,bisel=.015)
        for s in range(4):
            for k in range(6):
                q=-.9+k*.36;a=s*math.pi/2;L=[(q,1.12,.12),(q,1.5,.12),(q*1.32,1.86,.09)]
                tubo([(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),h) for x,y,h in L],.035,O);x,y,h=L[-1];esf(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),h,.075,O)
        grupo((0,0,math.radians(38-v*14)),p,(0,0,.3));cam=dict(d=10,el=40,az=0,at=(0,0,.35),f=62)
    elif tema=='datos':
        for i in range(6):
            R=.42+i*.42;m=[O,A,B,C,A,B][(i+v)%6];h1,h2=[[.55,.16,.4,.16,.3,.16][(i+k)%6]+.02 for k in(0,1)];capsula([(R,0,h2)]+[(R*math.cos(math.pi*q/80),0,.6+R*math.sin(math.pi*q/80)) for q in range(81)]+[(-R,0,h1)],.155,m)
        cam=dict(d=11.2,el=8,az=[-20,18,-14][v],at=(0,0,1.55),f=62)
    elif tema=='voz':
        n=13
        for i in range(n):
            h=.28+abs(math.sin(i*.72+v))*1.05+z.random()*.3;m=O if i==6+v-1 else (A if i%3 else B)
            capsula([(-2.4+i*.4,0,1.55-h),(-2.4+i*.4,0,1.55+h)],.135,m)
        cam=dict(d=11.6,el=8,az=[-22,20,-16][v],at=(0,0,1.55),f=62)
    elif tema=='bucle':
        a=[(1.72*math.sin(t),1.0*math.sin(t)*math.cos(t)*0+.34*math.cos(t),1.55+1.62*math.sin(t)*math.cos(t)) for t in[math.tau*q/160 for q in range(160)]]
        tubo(a,.27,A if not osc else B,True)
        for i in range(5):
            t=math.tau*(i/5+.07+v*.05);k=[1.72*math.sin(t),.34*math.cos(t)-.0,1.55+1.62*math.sin(t)*math.cos(t)];toro(*k,.34,.075,O,rot=Vector((1.72*math.cos(t),-.34*math.sin(t),1.62*math.cos(2*t))).to_track_quat('Z','Y').to_euler())
        esf(-2.35,.5,2.65,.2,C);esf(2.4,.3,.62,.26,B if not osc else A);cam=dict(d=9.8,el=10,az=[-18,16,-10][v],at=(0,0,1.52),f=62)
    elif tema=='ventana':
        for j in range(5):
            x=-3.1
            while x<3.0:
                w=.35+z.random()*.75;d=abs(x+w/2)<1.35 and 0<j<4;m=(O if z.random()<.3 else (A if not osc else B)) if d else mat('gr','#b9c4f0' if not osc else '#4a5fe6',.45);lamina(x+w/2,.35,.55+j*.5,w,.3,.24,m,.15,(math.pi/2,0,0),.05);x+=w+.12
        V2=mat('v2','#ffffff',.05,0,.97);lamina(0,-.55,1.55,3.0,2.1,.05,V2,.32,(math.pi/2,0,0),.02)
        P=[];r=.34
        for cx,cz,a0 in((1.5-r,1.05-r,0),(-1.5+r,1.05-r,90),(-1.5+r,-1.05+r,180),(1.5-r,-1.05+r,270)):
            for i in range(13):t=math.radians(a0+i*7.5);P.append((cx+r*math.cos(t),-.55,1.55+cz+r*math.sin(t)))
        tubo(P,.095,N if not osc else mat('b2','#ffffff',.3),True);cam=dict(d=10,el=7,az=[-20,18,-14][v],at=(0,0,1.52),f=62)
    elif tema=='arnes':
        esf(0,0,1.55,.74,A if not osc else B);G=N if not osc else A
        for i in range(6):
            t=math.radians(i*60+30+v*0);x,zz=2.05*math.cos(t),1.55+1.32*math.sin(t);tubo([(0,0,1.55),(x,0,zz)],.055,G);caja(x,0,zz,.78,.5,.54,O if i==(1+v*2)%6 else (B if i%2 else C),.15,seg=7)
        P=[(1.36*math.cos(t),0,1.55+.96*math.sin(t)) for t in[math.tau*q/96 for q in range(96)]];tubo(P,.09,G,True)
        cam=dict(d=9.8,el=10,az=[-18,16,-12][v],at=(0,0,1.55),f=62)
    elif tema=='peticion':
        R=(math.pi/2,0,0);lamina(.55,.45,2.45,2.9,.82,.24,C,.36,R,.07)
        for w,x in((1.7,.2),(.6,1.5)):lamina(x,.3,2.45,w,.13,.06,B if not osc else mat('l3',LAP,.3),.06,R,.02)
        lamina(-.55,.1,1.42,2.9,.82,.24,B if not osc else mat('b2','#ffffff',.3),.36,R,.07)
        for w,x in((.9,-1.35),(1.0,-.2)):lamina(x,-.06,1.42,w,.13,.06,A if not osc else mat('l3',LAP,.3),.06,R,.02)
        lamina(0,-.45,.42,4.3,.72,.26,A if not osc else B,.34,R,.07);lamina(-1.1,-.62,.42,1.4,.13,.06,mat('b3','#ffffff',.3),.06,R,.02);lamina(-.24,-.64,.42,.075,.4,.07,O,.03,R,.015)
        cil(1.72,-.62,.42,.25,.1,O,R,.03);cam=dict(d=9.6,el=7,az=[-18,16,-12][v],at=(0,0,1.45),f=62)
    return cam
def MAT_N():return mat('noc',NOC,.25)

def escena(tema,v,ancho,mu,sal,alfa=False):
    M.clear();bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    cam=objetos(tema,v)
    f=FON[v]
    if not alfa:
        # Ciclorama: piso y fondo en una sola curva, como un estudio de fotos
        P=[(-9,0),(-1,0)]+[(4+3*math.sin(math.radians(q*9)),3-3*math.cos(math.radians(q*9))) for q in range(11)]+[(7,14)]
        vs=[(x,y,z) for x in(-22,22) for y,z in P];n=len(P);me=bpy.data.meshes.new('c');me.from_pydata(vs,[],[(i,i+1,n+i+1,n+i) for i in range(n-1)]);o=bpy.data.objects.new('c',me);s.collection.objects.link(o);pon(o,mat('fondo',f,.85,capa=0));o.location=(0,0,-.02)
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=lin('#e6ebff');b.inputs[1].default_value=.62 if v<2 else .45
    def luz(x,y,z,t,e,c='#ffffff'):
        l=bpy.data.lights.new('a','AREA');l.size=t;l.energy=e;l.color=lin(c)[:3];o=bpy.data.objects.new('a',l);s.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(Vector((0,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
    luz(-5,-4.5,7.5,4.5,620,'#fff6e8');luz(6.5,-3,4,5,250,'#dfe6ff');luz(1.5,5.5,7,4,330)
    c=bpy.data.cameras.new('c');c.lens=cam['f'];co=bpy.data.objects.new('c',c);s.collection.objects.link(co);s.camera=co
    el,az=math.radians(cam['el']),math.radians(cam['az']);at=Vector(cam['at']);d=cam['d']
    co.location=at+Vector((d*math.cos(el)*math.sin(az),-d*math.cos(el)*math.cos(az),d*math.sin(el)));co.rotation_euler=(at-co.location).to_track_quat('-Z','Y').to_euler()
    c.dof.use_dof=False
    r=s.render;r.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=mu;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03;s.cycles.max_bounces=7;s.cycles.transmission_bounces=6;s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False
    r.threads_mode='AUTO';r.resolution_x=ancho;r.resolution_y=round(ancho*(.625 if not alfa else 1));r.film_transparent=alfa
    if alfa:
        c.lens*=.72
    s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=-.12
    r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA' if alfa else 'RGB';r.filepath=sal;bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    d,a,m=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);os.makedirs(d,exist_ok=True)
    for t in sys.argv[4:]:
        n,v=t.split(':');alfa=v.endswith('a');v=int(v[0]);escena(n,v,a,m,f'{d}/{n}-{"i" if alfa else v}.png',alfa)
