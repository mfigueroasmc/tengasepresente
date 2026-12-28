"""Cambia el dorado por celeste luminoso y el crema por gris claro en las imágenes de escena.py. Uso: tono.py ORIGEN DESTINO"""
import cv2,numpy as np,glob,os,sys
def tono(a):
    h=cv2.cvtColor(a.astype(np.float32)/255,cv2.COLOR_BGR2HSV);H,S,V=cv2.split(h)
    calido=np.clip((H-8)/8,0,1)*np.clip((82-H)/14,0,1)        # solo naranjos y amarillos
    fuerte=np.clip((S-.30)/.22,0,1)                             # metal; lo demás es fondo crema
    H2=np.where(calido>.02,196-(H-38)*.35,H)
    S2=S*(1-calido)+calido*(fuerte*S*.86+(1-fuerte)*S*.10)
    V2=V*(1-calido)+calido*(fuerte*np.clip(V*1.12+.04,0,1)+(1-fuerte)*V*.975)
    return (np.clip(cv2.cvtColor(cv2.merge([H2.astype(np.float32),S2.astype(np.float32),V2.astype(np.float32)]),cv2.COLOR_HSV2BGR),0,1)*255).astype(np.uint8)
if __name__=='__main__':
    os.makedirs(sys.argv[2],exist_ok=True)
    for f in glob.glob(sys.argv[1]+'/*.png'):cv2.imwrite(sys.argv[2]+'/'+os.path.basename(f),tono(cv2.imread(f)))
