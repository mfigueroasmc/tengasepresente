"""Imágenes 3D de Téngase presente: objetos satinados con degradados y piezas superpuestas.
Uso: python3 emblemas.py SALIDA ANCHO MUESTRAS tema:variante ...   (variante "i" = ícono sin fondo)"""
import bpy, math, sys, os
from mathutils import Vector, Matrix
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
FON=['#eceef2','#e2ebfa','#ebe5f8']     # gris perla, celeste y lila
CIE=['#5fd4f7','#2b8df0'];AZU=['#58a6ff','#3a5fe0'];VIO=['#b79bff','#6a55e0'];ROS=['#ff9bd8','#c655e6'];NAR=['#ffc05c','#ff6a55'];VER=['#9be36b','#1fae7a'];TEA=['#5fe3d3','#1b93b8'];IND=['#7f8cf5','#4338b8'];BLA=['#ffffff','#e9edf6']
PAL=dict(ley=(CIE,AZU,VIO),seguridad=(TEA,CIE,AZU),pago=(NAR,ROS,VIO),modelos=(CIE,VIO,ROS),documento=(CIE,AZU,IND),verificar=(VER,TEA,CIE),agente=(VIO,IND,CIE),aprender=(VER,TEA,AZU),chip=(TEA,AZU,VIO),datos=(CIE,AZU,VIO),voz=(ROS,VIO,NAR),bucle=(CIE,VIO,ROS),ventana=(CIE,AZU,ROS),arnes=(NAR,ROS,VIO),peticion=(VIO,ROS,CIE),
 arte=(NAR,ROS,VIO),astro=(VIO,IND,NAR),arquitectura=(CIE,AZU,NAR),medicina=(TEA,CIE,ROS),musica=(ROS,VIO,CIE),
 noticias=(CIE,AZU,IND),lecturas=(VER,TEA,AZU),herramientas=(NAR,ROS,VIO),github=(VIO,IND,CIE),videos=(ROS,VIO,NAR),empezar=(CIE,VIO,ROS))
n_=[0]
def sat(g,ang=60,rug=.36,emi=.05,vid=0):
    """Material satinado con degradado de dos o más colores, en el ángulo dado."""
    n_[0]+=1;m=bpy.data.materials.new(f'g{n_[0]}');m.use_nodes=True;t=m.node_tree;N=t.nodes;b=N['Principled BSDF'];I=b.inputs
    tc=N.new('ShaderNodeTexCoord');vm=N.new('ShaderNodeVectorMath');vm.operation='DOT_PRODUCT';a=math.radians(ang);cx,cz=math.cos(a),math.sin(a);s=abs(cx)+abs(cz);vm.inputs[1].default_value=(cx/s,cz/s,cz/s if False else 0)
    r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;r.color_ramp.interpolation='EASE'
    while len(e)<len(g):e.new(.5)
    for i,c in enumerate(reversed(g)):e[i].position=i/(len(g)-1);e[i].color=lin(c)
    t.links.new(tc.outputs['Generated'],vm.inputs[0]);t.links.new(vm.outputs['Value'],r.inputs[0]);t.links.new(r.outputs[0],I['Base Color']);t.links.new(r.outputs[0],I['Emission Color'])
    I['Emission Strength'].default_value=emi;I['Roughness'].default_value=rug;I['Coat Weight'].default_value=.25;I['Coat Roughness'].default_value=.28;I['Sheen Weight'].default_value=.08
    if vid:I['Transmission Weight'].default_value=vid;I['Roughness'].default_value=.18;I['IOR'].default_value=1.2
    return m
def forma(P,g,m,y=0,bis=.05,rot=None,hue=None):
    """Silueta (x,z) con espesor g, de pie y mirando a la cámara. Las coordenadas quedan como x,y locales."""
    c=bpy.data.curves.new('f','CURVE');c.dimensions='2D';c.fill_mode='BOTH'
    for Q in [P]+(hue or []):
        s=c.splines.new('POLY');s.points.add(len(Q)-1)
        for p,q in zip(s.points,Q):p.co=(q[0],q[1],0,1)
        s.use_cyclic_u=True
    c.extrude=max(g/2-bis,.002);c.bevel_depth=bis;c.bevel_resolution=5;c.offset=-bis
    o=bpy.data.objects.new('f',c);bpy.context.collection.objects.link(o);o.rotation_euler=rot or(math.pi/2,0,0);o.location=(0,y,0);o.data.materials.append(m)
    # A malla, para que el degradado use la caja completa de la pieza
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));q=bpy.data.objects.new('f',me);q.matrix_world=o.matrix_world.copy();q.rotation_euler=o.rotation_euler;q.location=o.location;bpy.context.collection.objects.link(q);bpy.data.objects.remove(o)
    for f in me.polygons:f.use_smooth=True
    w=q.modifiers.new('n','WEIGHTED_NORMAL');w.keep_sharp=False
    return q
def redondea(V,r,n=10):
    """Polígono con esquinas redondeadas."""
    S=[];k=len(V)
    for i in range(k):
        p,a,b=Vector(V[i]),Vector(V[i-1]),Vector(V[(i+1)%k]);u,v=(a-p).normalized(),(b-p).normalized();R=r[i] if isinstance(r,(list,tuple)) else r
        if R<=0:S.append(tuple(p));continue
        h=u.angle(v)/2;d=min(R/math.tan(h),(a-p).length*.499,(b-p).length*.499);R=d*math.tan(h);c=p+(u+v).normalized()*(R/math.sin(h));s,e=p+u*d-c,p+v*d-c;A=math.atan2(s.y,s.x);B=math.atan2(e.y,e.x);D=(B-A+math.pi)%math.tau-math.pi
        S+=[(c.x+R*math.cos(A+D*j/n),c.y+R*math.sin(A+D*j/n)) for j in range(n+1)]
    return S
def rect(x,z,w,h,r=.3,inc=0):
    a,b=w/2,h/2;return redondea([(x-a-inc,z-b),(x+a-inc,z-b),(x+a+inc,z+b),(x-a+inc,z+b)],r)
def circ(x,z,r,n=96):return[(x+r*math.cos(math.tau*i/n),z+r*math.sin(math.tau*i/n)) for i in range(n)]
def lam(*a,g=.3,m=None,y=0,bis=.06,**k):return forma(rect(*a,**k),g,m,y,bis)
def esf(x,y,z,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=64,ring_count=32);o=bpy.context.object;o.data.materials.append(m)
    o.rotation_euler=(math.pi/2,0,0)
    for f in o.data.polygons:f.use_smooth=True
    return o
def tubo(P,r,m,ciclo=False,ancho=0):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.use_fill_caps=True;c.extrude=ancho;c.twist_mode='Z_UP' if not ancho else 'MINIMUM'
    s=c.splines.new('POLY');s.points.add(len(P)-1)
    for p,q in zip(s.points,P):p.co=(*q,1)
    s.use_cyclic_u=ciclo;o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o)
    # Se gira la malla para que x,z sean las coordenadas del degradado
    me.transform(Matrix.Rotation(-math.pi/2,4,'X'));q=bpy.data.objects.new('t',me);q.rotation_euler=(math.pi/2,0,0);bpy.context.collection.objects.link(q);me.materials.append(m)
    for f in me.polygons:f.use_smooth=True
    return q
def cil(x,z,r,h,m,y=0,bis=.12):
    P=circ(0,0,r,128);o=forma(P,h,m,0,bis,(0,0,0));o.location=(x,y,z);return o
def raya(x,z,w,h=.13,m=None,y=0,g=.07):return lam(x,z,w,h,h/2*.98,g=g,m=m or sat(BLA,90,.4,.12),y=y,bis=.02)
def pildora(a,b,r,m,y=0):
    tubo([(a[0],y,a[1]),(b[0],y,b[1])],r,m);esf(a[0],y,a[1],r*.999,m);esf(b[0],y,b[1],r*.999,m)

def emblema(t):
    A,B,C=PAL[t];S=sat
    if t=='ley':
        lam(0,.2,3.1,.42,.17,g=1.0,m=S(C,20));lam(0,.56,2.7,.34,.14,g=.86,m=S(B,20))
        for i in range(3):lam(-.86+i*.86,1.32,.44,1.36,.16,g=.44,m=S([A[0],B[0],B[1]],80))
        lam(0,2.06,2.75,.3,.13,g=.86,m=S(B,10));forma(redondea([(-1.55,2.2),(1.55,2.2),(0,3.12)],[.14,.14,.2]),.95,S([A[0],A[1],C[1]],35),0,.07);forma(circ(0,2.52,.17),.1,S(BLA,90),-.5,.03)
    elif t=='seguridad':
        P=[(.72*math.cos(a),0,2.05+.72*math.sin(a)) for a in[math.pi*i/48 for i in range(49)]];tubo([(.72,0,1.3)]+P+[(-.72,0,1.3)],.17,S([A[0],C[0],C[1]],40))
        lam(0,1.06,2.5,1.95,.46,g=.8,m=S([A[0],B[1],C[1]],50));forma(redondea([(-1.25,.09),(.35,.09),(-.2,1.1),(-1.25,1.1)],[.46,.1,.4,.1]),.12,S([A[0],A[1]],70),-.44,.04)
        forma(circ(.12,1.2,.24),.12,S(BLA,90),-.5,.04);lam(.12,.85,.19,.56,.09,g=.12,m=S(BLA,90),y=-.5,bis=.04)
    elif t=='pago':
        lam(.38,2.0,3.0,1.9,.34,g=.14,m=S(C,40),y=.36);lam(-.12,1.35,3.2,2.05,.36,g=.16,m=S([A[0],A[1],B[1]],35),y=0);forma(redondea([(-1.72,1.62),(1.48,1.62),(1.48,2.02),(-1.72,2.02)],.01),.05,S([B[0],B[1]],10),-.09,.01)
        lam(-1.1,1.12,.52,.4,.1,g=.08,m=S(BLA,60),y=-.11,bis=.03);raya(-.72,.66,1.28,y=-.11);o=cil(1.42,.62,.56,.2,S(['#ffe08a','#ff9d4a'],60),-.55,.06);o.rotation_euler=(math.radians(78),0,math.radians(-14))
    elif t in('modelos','empezar'):
        for i,g in enumerate([[C[0],C[1]],[B[0],B[1]],[A[0],A[1]]]):
            o=forma(redondea([(-1.7,0),(0,-1.7),(1.7,0),(0,1.7)],.5),.24,S(g,45),0,.09,(0,0,0));o.location=(0,0,.45+i*.78)
        if t=='empezar':
            for o in list(bpy.context.scene.objects):bpy.data.objects.remove(o)
            forma(circ(0,1.55,1.5),.5,S([A[0],B[0],B[1]],60),0,.14);forma(redondea([(-.5,.82),(.86,1.55),(-.5,2.28)],.2),.34,S(BLA,60),-.36,.08);forma([(1.5*math.cos(a),1.55+1.5*math.sin(a)) for a in[math.radians(195+i*150/40) for i in range(41)]],.12,S([C[0],C[1]],30),-.24,.03)
    elif t in('documento','noticias'):
        n=t=='noticias'
        lam(.55 if not n else .5,1.7,2.0,2.7,.32,g=.2,m=S([B[0],C[1]],60),y=.34);lam(-.22,1.62,2.25,3.0,.34,g=.24,m=S([A[0],A[1],B[1]],60),y=0)
        forma(redondea([(.1,3.12),(.905,3.12),(.905,2.3),(.1,2.3)],[.05,.32,.05,.3]),.1,S(['#ffffff',A[0]],40),-.17,.03)
        if n:lam(-.62,2.28,.95,.86,.18,g=.1,m=S(BLA,60),y=-.17,bis=.04)
        else:raya(-.7,2.62,.8,.2,y=-.16)
        for i,w in enumerate([1.6,1.6,1.05] if n else [1.6,1.6,1.6,1.0]):raya(-.98+w/2,(1.42 if n else 1.95)-i*.4,w,.15,y=-.16)
    elif t=='verificar':
        forma(circ(0,1.62,1.5),.42,S([A[0],A[1],B[1]],60),0,.13);forma([(1.5*math.cos(a),1.62+1.5*math.sin(a)) for a in[math.radians(-60+i*150/40) for i in range(41)]],.12,S([C[0],C[1]],70),-.2,.04)
        k=.2;tubo([(-.7,-.42,1.6),(-.18,-.42,1.06),(.78,-.42,2.18)],k,S(BLA,60));[esf(x,-.42,z,k*.999,S(BLA,60)) for x,z in((-.7,1.6),(-.18,1.06),(.78,2.18))]
    elif t=='agente':
        lam(0,.42,1.7,.75,.34,g=.9,m=S(B,50));lam(0,1.85,2.75,1.95,.66,g=1.05,m=S([A[0],A[1],B[1]],55));forma(redondea([(-1.375,.9),(.2,.9),(-.35,2.82),(-1.375,2.82)],[.62,.1,.5,.62]),.1,S([C[0],A[0]],70),-.55,.04)
        lam(0,1.86,2.0,.98,.44,g=.14,m=S(BLA,60),y=-.64,bis=.05)
        for s in(-1,1):lam(s*.42,1.86,.24,.46,.118,g=.12,m=S(B,80),y=-.74,bis=.04);lam(s*1.5,1.86,.3,.8,.14,g=.5,m=S(C,70))
        tubo([(0,0,2.8),(0,0,3.15)],.06,S(B,90));esf(0,0,3.3,.2,S(C,60))
    elif t=='aprender':
        for i,g in enumerate([[A[0],A[1]],[A[0],B[1]],[B[0],C[1]]]):lam(-1.1+i*1.0,.55+i*.45,1.16,1.1+i*.9,.3,g=.7,m=S(g,65),y=.0-i*.0+(2-i)*-.14)
        esf(1.0,0,3.28,.36,S(NAR,60))
    elif t=='chip':
        for s in(-1,1):
            for i in range(3):
                q=-.72+i*.72;lam(s*1.52,1.62+q,.62,.26,.125,g=.26,m=S(C,20));lam(q,1.62+s*1.52,.26,.62,.125,g=.26,m=S(C,80))
        lam(0,1.62,2.7,2.7,.56,g=.42,m=S([A[0],B[0],B[1]],50),bis=.1);forma(redondea([(-1.35,.27),(.5,.27),(-.3,1.5),(-1.35,1.5)],[.56,.1,.5,.1]),.1,S([A[0],A[1]],70),-.24,.03);lam(0,1.62,1.36,1.36,.34,g=.22,m=S(BLA,60),y=-.36,bis=.07);lam(0,1.62,.6,.6,.18,g=.14,m=S(C,50),y=-.5,bis=.05)
    elif t=='datos':
        for i,g in enumerate([[C[0],C[1]],[B[0],B[1]],[A[0],A[1]]]):cil(0,.5+i*.92,1.42,.78,S([g[0],g[1]],30),0,.2);esf(-.72,-1.17,.5+i*.92,.09,S(BLA,90,.4,.3));lam(.1,.5+i*.92,.5,.12,.058,g=.1,m=S(BLA,90),y=-1.42,bis=.02)
    elif t=='voz':
        for i,(h,g) in enumerate([(.62,C),(1.35,A),(2.15,B),(2.95,A),(1.85,B),(1.05,C)]):lam(-1.5+i*.6,1.62,.46,h,.225,g=.46,m=S([g[0],g[1]] if i%2 else [A[0],B[1]],80),y=0,bis=.12)
    elif t=='bucle':
        P=[(1.85*math.sin(a)/(1+.35*math.cos(a)**2)*1.12,.36*math.cos(a),1.6+1.75*math.sin(a)*math.cos(a)) for a in[math.tau*i/200 for i in range(200)]]
        tubo(P,.33,S([A[0],A[1],B[1],C[1],C[0]],0,.32),True)
    elif t=='ventana':
        lam(.42,1.9,2.9,2.2,.36,g=.14,m=S(C,40),y=.36);lam(-.12,1.45,3.2,2.4,.38,g=.2,m=S([A[0],A[1],B[1]],60));lam(-.12,2.33,3.2,.64,.3,g=.1,m=S(['#ffffff',A[0]],20),y=-.15,bis=.03)
        for i in range(3):forma(circ(-1.38+i*.28,2.33,.085),.06,S([NAR,ROS,VIO][i],60),-.23,.02)
        lam(-.92,1.2,1.1,1.1,.22,g=.1,m=S(BLA,60),y=-.15,bis=.04);[raya(.62,1.55-i*.36,[1.3,1.3,.8][i],.15,y=-.15) for i in range(3)]
    elif t in('arnes','herramientas'):
        for (sx,sz),g in zip(((-1,1),(1,1),(-1,-1),(1,-1)),([A[0],A[1]],[A[1],B[1]],[B[0],B[1]],[C[0],C[1]])):
            if t=='herramientas' and (sx,sz)==(1,1):forma(circ(.78,2.42,.74),.42,S(g,55),0,.12)
            else:lam(sx*.78,1.62+sz*.8,1.46,1.46,.42,g=.42,m=S(g,55),bis=.1)
        if t=='arnes':lam(0,1.62,1.42,1.42,.42,g=.3,m=S(BLA,60),y=-.42,bis=.09);forma(circ(0,1.62,.36),.16,S([A[0],B[1]],60),-.62,.06)
    elif t=='peticion':
        def globo(x,z,w,h,m,y,s):
            l,d,B,T=x-w/2,x+w/2,z-h/2,z+h/2;c=[(l+.62,B),(l+.5,B-.5),(l+1.2,B)] if s<0 else [(d-1.2,B),(d-.5,B-.5),(d-.62,B)]
            forma(redondea([(l,B)]+c+[(d,B),(d,T),(l,T)],[.42,.1,.13,.1,.42,.5,.5]),.3,m,y,.09)
        globo(.52,2.3,2.4,1.5,S([C[0],C[1]],50),.42,1);globo(-.32,1.35,2.8,1.65,S([A[0],A[1],B[1]],40),0,-1);[esf(-1.0+i*.68,-.2,1.35,.17,S(BLA,60,.4,.15)) for i in range(3)]
    elif t=='lecturas':
        for s,g,y in((1,[B[0],C[1]],0),(-1,[A[0],A[1]],0)):
            K=[(.05+1.72*i/24,.27*math.sin(math.pi*min(1,i/24*1.02))) for i in range(25)];P=[(s*x,.42+h) for x,h in K]+[(s*x,2.5+h) for x,h in K[::-1]];forma(P if s>0 else P[::-1],.34,S(g,60 if s<0 else 120),y,.09)
        for i in range(3):raya(-.88,2.15-i*.42,[1.0,1.0,.65][i],.14,y=-.2)
        forma(redondea([(.75,1.5),(.75,2.95),(1.2,2.95),(1.2,1.5),(.975,1.75)],[.03,.08,.08,.03,.02]),.14,S(NAR,70),-.2,.03)
    elif t=='github':
        lam(0,1.6,3.0,2.6,.6,g=.4,m=S([A[0],A[1],B[1]],50),bis=.11);forma(redondea([(-1.5,.3),(.5,.3),(-.3,1.5),(-1.5,1.5)],[.6,.1,.5,.1]),.1,S([C[0],A[0]],70),-.23,.03)
        for s in(-1,1):tubo([(s*.62,-.36,2.12),(s*1.06,-.36,1.6),(s*.62,-.36,1.08)],.12,S(BLA,60));[esf(x,-.36,z,.1199,S(BLA,60)) for x,z in((s*.62,2.12),(s*1.06,1.6),(s*.62,1.08))]
        pildora((-.17,1.02),(.17,2.18),.11,S(BLA,60),-.36)
    elif t=='videos':
        lam(0,1.55,3.2,2.35,.6,g=.4,m=S([A[0],A[1],B[1]],45),bis=.11);forma(redondea([(-1.6,.375),(.7,.375),(-.3,1.5),(-1.6,1.5)],[.6,.1,.5,.1]),.1,S([C[0],A[0]],70),-.23,.03);forma(redondea([(-.42,.92),(.82,1.55),(-.42,2.18)],.17),.26,S(BLA,60),-.4,.08)
    elif t=='arte':
        # Paleta con cuatro colores y un pincel
        P=[(1.75*math.cos(a)*(1+.06*math.sin(2*a)),1.6+1.42*math.sin(a)) for a in[math.tau*i/120 for i in range(120)]]
        forma(P,.3,S(['#ffffff','#dfe6f8'],60),0,.1,hue=[circ(.95,1.05,.3,48)[::-1]])
        for x,z,r,g in((-1.0,1.35,.32,NAR),(-.82,2.12,.33,ROS),(0,2.5,.33,VIO),(.85,2.2,.32,CIE),(-.35,.72,.3,VER)):forma(circ(x,z,r),.2,S(g,60),-.2,.08)
        pildora((.25,1.3),(1.75,2.95),.12,S([B[0],C[1]],45),-.5);pildora((.02,1.05),(.25,1.3),.16,S(BLA,60),-.5);pildora((-.24,.76),(-.02,1.0),.13,S(A,45),-.5)
    elif t=='astro':
        # Planeta con anillo, luna y estrellas
        esf(0,0,1.62,1.12,S([A[0],A[1],B[1]],60))
        P=[(2.05*math.cos(a),1.5*math.sin(a),1.62+.62*math.cos(a)) for a in[math.tau*i/160 for i in range(160)]]
        tubo(P,.13,S([C[0],ROS[0],A[0]],10),True)
        esf(-1.55,-.5,2.75,.3,S(NAR,60));esf(1.5,.2,3.05,.13,S(BLA,60,.4,.3));esf(1.75,-.4,.55,.17,S(CIE,60))
    elif t=='arquitectura':
        # Tres volúmenes con ventanas
        lam(-1.12,1.0,1.1,1.95,.12,g=.95,m=S([A[0],B[0]],75),y=.05,bis=.07);lam(.05,1.62,1.2,3.2,.12,g=1.05,m=S([A[0],B[0],B[1]],75),bis=.07);lam(1.22,.78,1.1,1.5,.12,g=.95,m=S(C,75),y=-.05,bis=.07)
        for i in range(5):
            for j in(-1,1):lam(.05+j*.26,.68+i*.52,.3,.3,.06,g=.08,m=S(BLA,60),y=-.55,bis=.02)
        for i in range(3):
            for j in(-1,1):lam(-1.12+j*.24,.55+i*.5,.27,.27,.06,g=.08,m=S(BLA,60),y=-.45,bis=.02)
        for i in range(2):lam(1.22,.52+i*.48,.7,.22,.07,g=.08,m=S(BLA,60),y=-.55,bis=.02)
    elif t=='medicina':
        # Cruz con pulso y una cápsula
        c,l=.52,1.42;forma(redondea([(-c,1.75-l),(c,1.75-l),(c,1.75-c),(l,1.75-c),(l,1.75+c),(c,1.75+c),(c,1.75+l),(-c,1.75+l),(-c,1.75+c),(-l,1.75+c),(-l,1.75-c),(-c,1.75-c)],[.34,.34,.12,.34,.34,.12,.34,.34,.12,.34,.34,.12]),.55,S([A[0],B[0],B[1]],55),0,.12)
        W=S(BLA,60);Q=[(-1.0,1.75),(-.42,1.75),(-.18,2.2),(.14,1.28),(.38,1.75),(1.0,1.75)]
        for a,b in zip(Q,Q[1:]):pildora(a,b,.075,W,-.4)
        pildora((.85,.42),(1.3,.72),.27,S(C,45),-.7);pildora((1.3,.72),(1.62,.93),.285,S(BLA,45),-.7)
    elif t=='musica':
        # Dos corcheas unidas y una nota pequeña
        for x,z in((-.95,.62),(.85,.95)):o=forma([(.58*math.cos(a),.44*math.sin(a)) for a in[math.tau*i/72 for i in range(72)]],.5,S([A[0],A[1]],50),0,.16,(math.pi/2,-.35,0));o.location=(x,0,z)
        lam(-.5,1.75,.24,2.3,.11,g=.32,m=S([B[0],B[1]],80));lam(1.3,2.08,.24,2.3,.11,g=.32,m=S([B[0],B[1]],80))
        forma(redondea([(-.62,2.4),(1.42,2.73),(1.42,3.3),(-.62,2.97)],.1),.36,S([C[0],B[0],A[1]],20),-.02,.08)
        esf(-1.55,-.3,2.5,.2,S(C,60));esf(1.85,-.3,.5,.16,S(NAR,60))
    if t=='empezar' or t in PAL:pass

def escena(t,v,ancho,mu,sal):
    ico=v=='i';v=0 if ico else int(v);n_[0]=0;bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;emblema(t)
    obs=[o for o in s.objects];bpy.context.view_layer.update();lo=min((o.matrix_world@Vector(c)).z for o in obs for c in o.bound_box)
    e=bpy.data.objects.new('e',None);s.collection.objects.link(e)
    for o in obs:o.parent=e
    base=.0 if ico else [.42,.42,.0][v];e.location=(0,0,base-lo+.01)
    e.rotation_euler=(0,0,math.radians([16,-18,14][v]))
    if t in('modelos',):e.rotation_euler=(0,0,math.radians([4,-6,10][v]))
    if not ico:
        W=sat([FON[v],FON[v]],0,.55,0);P=[(-12,0),(-1,0)]+[(5+4*math.sin(math.radians(q*9)),4-4*math.cos(math.radians(q*9))) for q in range(11)]+[(9,18)]
        vs=[(x,y,z) for x in(-30,30) for y,z in P];n=len(P);me=bpy.data.meshes.new('c');me.from_pydata(vs,[],[(i,i+1,n+i+1,n+i) for i in range(n-1)]);o=bpy.data.objects.new('c',me);s.collection.objects.link(o);me.materials.append(W)
        for f in me.polygons:f.use_smooth=True
        Z=sat(['#f4f5f9','#eceef4'],90,.42,0)
        def zoc(x,y,a,b,h,g=0):o=forma(rect(0,0,a,b,.32),h,Z,0,.07,(0,0,math.radians(g)));o.location=(x,y,h/2)
        if v==0:zoc(0,.1,4.7,2.6,.42,16);zoc(3.7,1.5,2.6,2.2,.9,16);zoc(-3.7,1.9,2.4,2.0,.2,16)
        elif v==1:zoc(0,.1,4.7,2.6,.42,-18);zoc(-3.8,1.6,2.6,2.2,1.05,-18);zoc(3.7,2.0,2.4,2.0,.22,-18)
        else:
            # Paneles translúcidos inclinados, detrás del objeto
            A,B,C=PAL[t]
            for x,z,a,g,y in((-1.9,2.1,3.0,A,2.0),(2.1,2.6,2.7,C,2.7)):
                q=forma(rect(x,z,a,a*1.15,.62,.36),.06,sat(['#ffffff',g[0]],70,.5,.12),y,.02)
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=lin('#f4f6ff');b.inputs[1].default_value=.72
    def luz(x,y,z,tm,en,c='#ffffff'):
        l=bpy.data.lights.new('a','AREA');l.size=tm;l.energy=en;l.color=lin(c)[:3];o=bpy.data.objects.new('a',l);s.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(Vector((0,0,1.4))-o.location).to_track_quat('-Z','Y').to_euler()
    luz(-5,-5,8,5,560,'#fffaf3');luz(6.5,-4,4,6,210,'#eaf0ff');luz(0,5,8.5,5,240)
    c=bpy.data.cameras.new('c');c.lens=62;co=bpy.data.objects.new('c',c);s.collection.objects.link(co);s.camera=co
    el={'modelos':27,'datos':17}.get(t,9 if not ico else 7);d=(13.2 if t in('aprender','chip','agente','modelos') else 12.2) if not ico else 11;at=Vector((0,0,base+1.62 if not ico else 1.62));el=math.radians(el)
    co.location=at+Vector((0,-d*math.cos(el),d*math.sin(el)));co.rotation_euler=(at-co.location).to_track_quat('-Z','Y').to_euler()
    r=s.render;r.engine='CYCLES';y=s.cycles;y.device='CPU';y.samples=mu;y.use_denoising=True;y.denoiser='OPENIMAGEDENOISE';y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.max_bounces=5;y.caustics_reflective=False;y.caustics_refractive=False
    r.resolution_x=ancho;r.resolution_y=ancho if ico else round(ancho*.625);r.film_transparent=ico;s.view_settings.view_transform='Standard';s.view_settings.exposure=-.2
    r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA' if ico else 'RGB';r.filepath=sal;bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    d,a,m=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);os.makedirs(d,exist_ok=True)
    for x in sys.argv[4:]:
        n,v=x.split(':');escena(n,v,a,m,os.path.abspath(f'{d}/{n}-{v}.png'))
