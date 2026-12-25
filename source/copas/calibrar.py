"""Lleva las copas de copas.py al tamaño y al tono medio con que el juego está calibrado.

python3 source/copas/calibrar.py CARPETA_CON_LOS_PNG

dist/brillo.js y los tintes de dist/arborizacion.js cuentan con el color medio de cada casilla del
atlas: aquí se conserva, y lo que cambia es la forma y el detalle de las hojas.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

# Lado en píxeles y color medio lineal de cada casilla.
CASILLAS = {
    'simple': (504, .0765, .1442, .0319),
    'pinnada': (504, .0745, .1461, .0312),
    'ancha': (504, .0854, .1549, .0333),
    'aguja': (152, .0887, .1512, .0645),
    'colgante': (152, .1683, .2184, .0851),
    'palmeada': (152, .1533, .2131, .1419),
}
LUZ = np.array([.2126, .7152, .0722])
for nombre, (lado, *medio) in CASILLAS.items():
    im = Image.open(Path(sys.argv[1])/f'{nombre}.png').convert('RGBA')
    v = np.asarray(im).astype(float)/255
    # Se reduce en lineal y con el color multiplicado por el alfa, para que el borde no arrastre negro.
    capas = [np.asarray(Image.fromarray(c.astype(np.float32)).resize((lado, lado), Image.LANCZOS)) for c in
             [v[..., k]**2.2*v[..., 3] for k in range(3)]+[v[..., 3]]]
    alfa = np.clip(capas[3], 0, 1)
    color = np.clip(np.dstack(capas[:3]), 0, None)/np.maximum(alfa, .02)[..., None]
    lleno = alfa > .34
    for _ in range(6):
        color = color*(np.array(medio)/color[lleno].mean(0))
        # Los tonos altos se comprimen: ninguna hoja queda lavada.
        color = color/(1+np.maximum(0, (color@LUZ)[..., None]-.35))
    # El color de las hojas sigue bajo el borde transparente: sin halos oscuros en los niveles lejanos.
    color = np.where(alfa[..., None] > .02, color, color[lleno].mean(0))
    sale = np.dstack([np.clip(color, 0, 1)**(1/2.2), alfa])
    Image.fromarray((sale*255+.5).astype(np.uint8), 'RGBA').save(
        Path(__file__).with_name(f'{nombre}.webp'), quality=82, alpha_quality=90, method=6, exact=True)
    print(nombre, 'cobertura %.2f' % lleno.mean(), 'color medio', color[lleno].mean(0).round(3))
