"""Une lo que deja muros.py en una sola imagen por piel: a la izquierda el color, a la derecha el relieve.
Uso: python empacar.py <carpeta de muros.py>; después, pieles.py."""
import glob,os,sys,numpy as np
from PIL import Image
aqui=os.path.dirname(os.path.abspath(__file__));N=512
for r in sorted(glob.glob(os.path.join(sys.argv[1],'*_color.png'))):
    n=os.path.basename(r)[:-10];c=Image.open(r).convert('RGB').resize((N,N),Image.LANCZOS);h=np.asarray(Image.open(r.replace('_color','_alto')).convert('I'),'f4');h=Image.fromarray(h/65535).resize((N,N),Image.LANCZOS)
    o=Image.new('RGB',(2*N,N));o.paste(c,(0,0));o.paste(Image.fromarray((np.clip(np.asarray(h),0,1)*255+.5).astype('uint8')),(N,0));o.save(os.path.join(aqui,n+'.webp'),quality=94,method=6);print(n,os.path.getsize(os.path.join(aqui,n+'.webp'))//1024,'KB')
