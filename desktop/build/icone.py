"""Desenha o ícone do aplicativo (tiras de recorte sobre fundo preto) e gera icon.icns."""
import struct, io, sys
from PIL import Image, ImageDraw

PRETO, OFF, LIMA, LARANJA, ROXO, CINZA = '#1f1d1e', '#f4f2ed', '#d7df22', '#f15831', '#665faa', '#57534f'
S = 4               # supersampling
N = 1024 * S

def tira(largura, altura, cor, barras):
    """Uma tira de papel: fundo off-white, borda colorida à esquerda e 'palavras' em barras."""
    t = Image.new('RGBA', (largura, altura), OFF)
    d = ImageDraw.Draw(t)
    d.rectangle([0, 0, 26 * S, altura], fill=cor)
    x = 62 * S
    d.rectangle([x, 26 * S, x + 70 * S, 38 * S], fill='#a09b95')            # rótulo
    for w in barras:                                                          # palavras
        d.rounded_rectangle([x, 62 * S, x + w * S, 96 * S], radius=4 * S, fill=PRETO)
        x += (w + 22) * S
    return t

base = Image.new('RGBA', (N, N), (0, 0, 0, 0))
d = ImageDraw.Draw(base)
m = 100 * S
d.rounded_rectangle([m, m, N - m, N - m], radius=186 * S, fill=PRETO)

camada = Image.new('RGBA', (N, N), (0, 0, 0, 0))
pecas = [
    (tira(430 * S, 124 * S, LIMA, [150, 120]), -5, (196, 250)),
    (tira(520 * S, 124 * S, LARANJA, [110, 190, 80]), 3, (300, 428)),
    (tira(400 * S, 124 * S, ROXO, [170, 90]), -3, (226, 620)),
]
for img, ang, (x, y) in pecas:
    r = img.rotate(ang, resample=Image.BICUBIC, expand=True)
    camada.alpha_composite(r, (x * S, y * S))

# As tiras não saem do quadrado arredondado.
mascara = Image.new('L', (N, N), 0)
ImageDraw.Draw(mascara).rounded_rectangle([m, m, N - m, N - m], radius=186 * S, fill=255)
base = Image.composite(Image.alpha_composite(base, camada), base, mascara)

# Estrela de quatro pontas (✦) em lima, no canto.
d = ImageDraw.Draw(base)
cx, cy, R, r = 742 * S, 266 * S, 74 * S, 20 * S
pts = []
import math
for i in range(8):
    a = math.pi / 4 * i - math.pi / 2
    rad = R if i % 2 == 0 else r
    pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
d.polygon(pts, fill=LIMA)

icone = base.resize((1024, 1024), Image.LANCZOS)
icone.save(sys.argv[1] + '/icon.png')

def png(tam):
    b = io.BytesIO(); icone.resize((tam, tam), Image.LANCZOS).save(b, 'PNG'); return b.getvalue()
blocos = b''
for tipo, tam in [(b'icp4', 16), (b'icp5', 32), (b'icp6', 64), (b'ic07', 128), (b'ic08', 256), (b'ic09', 512), (b'ic10', 1024),
                  (b'ic11', 32), (b'ic12', 64), (b'ic13', 256), (b'ic14', 512)]:
    dados = png(tam)
    blocos += tipo + struct.pack('>I', len(dados) + 8) + dados
open(sys.argv[1] + '/icon.icns', 'wb').write(b'icns' + struct.pack('>I', len(blocos) + 8) + blocos)
print('ícone pronto')
