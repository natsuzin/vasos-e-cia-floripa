"""Prepara as plantas da seção "Monte seu vaso".

Uso:
    python tools/preparar_montador.py

Para cada planta grava dois arquivos em `public/imagens/montador`:
    <planta>.webp          foto com o vaso em tom neutro
    <planta>-mascara.webp  área do vaso, que o site pinta com a cor escolhida
"""

from dataclasses import dataclass

import cv2
import numpy as np

from efeito_tinta import (
    ALTURA_PADRAO,
    MARGEM,
    PASTA_RECORTES,
    RAIZ,
    adicionar_margem,
    aplicar_contorno,
    aplicar_tinta,
    area_visivel,
    carregar_recorte,
    salvar,
)

PASTA_SAIDA = RAIZ / "public" / "imagens" / "montador"
BRILHO_NEUTRO = 0.82
CONTRASTE_NEUTRO = 0.85


@dataclass(frozen=True)
class BocaDoVaso:
    """Elipse da argila (a boca do vaso), em pixels do recorte original."""

    centro_x: float
    centro_y: float
    raio_x: float
    raio_y: float
    topo: float
    """Altura em que a borda de trás do vaso começa a aparecer."""


BOCAS = {
    "lirio-da-paz": BocaDoVaso(314, 926, 202, 58, 926),
    "espada-de-sao-jorge": BocaDoVaso(178, 856, 152, 52, 796),
    "dracena": BocaDoVaso(578, 1240, 180, 60, 1170),
    "ficus-trancado": BocaDoVaso(214, 1510, 158, 68, 1470),
    "tuia": BocaDoVaso(206, 718, 164, 58, 650),
}


def mascara_do_vaso(rgba: np.ndarray, boca: BocaDoVaso, escala: float) -> np.ndarray:
    altura, largura = rgba.shape[:2]
    y, x = np.mgrid[:altura, :largura].astype(np.float32)
    x, y = (x - MARGEM) / escala, (y - MARGEM) / escala
    distancia = np.hypot(
        (x - boca.centro_x) / boca.raio_x, (y - boca.centro_y) / boca.raio_y
    )
    r, g, b = (rgba[..., canal].astype(np.int16) for canal in range(3))
    folha = g > np.maximum(r, b) + 6
    tronco = (r > b + 14) & (y < boca.centro_y)
    vaso = (rgba[..., 3] > 60) & (distancia > 1) & (y > boca.topo) & ~folha & ~tronco
    vaso |= (rgba[..., 3] > 60) & (y > boca.centro_y + boca.raio_y * 1.6)
    pincel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    limpa = cv2.morphologyEx(vaso.astype(np.uint8) * 255, cv2.MORPH_OPEN, pincel)
    limpa = cv2.morphologyEx(limpa, cv2.MORPH_CLOSE, pincel)
    return cv2.GaussianBlur(limpa, (0, 0), 1.2)


def neutralizar_vaso(rgba: np.ndarray, mascara: np.ndarray) -> np.ndarray:
    """Tira a cor do vaso e guarda só luz e textura."""
    cinza = cv2.cvtColor(rgba[..., :3], cv2.COLOR_RGB2GRAY)
    cinza = cv2.bilateralFilter(cinza, 9, 14, 6).astype(np.float32)
    mediana = np.median(cinza[mascara > 200])
    luz = (BRILHO_NEUTRO * (cinza / mediana) ** CONTRASTE_NEUTRO * 255).clip(0, 255)
    peso = (mascara.astype(np.float32) / 255)[..., None]
    rgb = rgba[..., :3] * (1 - peso) + luz[..., None] * peso
    return np.dstack([rgb.astype(np.uint8), rgba[..., 3]])


def main() -> None:
    for planta, boca in BOCAS.items():
        caminho = PASTA_RECORTES / f"{planta}.png"
        altura_original = cv2.imread(str(caminho), cv2.IMREAD_UNCHANGED).shape[0]
        escala = ALTURA_PADRAO / altura_original
        recorte = adicionar_margem(carregar_recorte(caminho))
        mascara = mascara_do_vaso(recorte, boca, escala)
        foto = aplicar_contorno(aplicar_tinta(neutralizar_vaso(recorte, mascara)))
        vazio = np.zeros_like(mascara)
        area = area_visivel(foto)
        salvar(foto[area], PASTA_SAIDA / f"{planta}.webp")
        salvar(
            np.dstack([vazio, vazio, vazio, mascara])[area],
            PASTA_SAIDA / f"{planta}-mascara.webp",
        )
        print(planta)


if __name__ == "__main__":
    main()
