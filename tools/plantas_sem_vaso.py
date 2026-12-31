"""Tira o vaso das fotos recortadas e deixa só a planta, com a aparência real.

Uso:
    python tools/plantas_sem_vaso.py

Lê os PNGs sem fundo de `tools/cutouts` e grava os WebPs em
`public/images/bare-plants`. A linha em que cada planta é cortada fica em
`tools/linhas_da_base.json`: pontos (x, y) da esquerda para a direita, medidos em
relação à altura do recorte. O que está abaixo da linha some.
"""

import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
PASTA_RECORTES = RAIZ / "tools" / "cutouts"
PASTA_SAIDA = RAIZ / "public" / "images" / "bare-plants"
LINHAS = RAIZ / "tools" / "linhas_da_base.json"

ALTURA_MAXIMA = 1000
QUALIDADE_WEBP = 88


def apagar_abaixo_da_linha(rgba: np.ndarray, linha: list[list[float]]) -> np.ndarray:
    altura, largura = rgba.shape[:2]
    xs, ys = np.array(linha).T * altura
    limite = np.interp(np.arange(largura), xs, ys)[None, :]
    linhas = np.arange(altura)[:, None]
    # Some em poucos pixels, para o corte não ficar seco.
    suavidade = max(2.0, altura * 0.006)
    visivel = np.clip((limite - linhas) / suavidade, 0, 1)
    resultado = rgba.copy()
    resultado[..., 3] = (rgba[..., 3] * visivel).astype(np.uint8)
    return resultado


def limpar_borda(rgba: np.ndarray) -> np.ndarray:
    """Encolhe um pouco o recorte, que traz um fio claro do fundo da foto."""
    alfa = rgba[..., 3].astype(np.float32) / 255
    resultado = rgba.copy()
    resultado[..., 3] = (np.clip((alfa - 0.35) / 0.5, 0, 1) * 255).astype(np.uint8)
    return resultado


def tirar_pedacos_soltos(rgba: np.ndarray, area_minima: float = 0.0015) -> np.ndarray:
    alfa = rgba[..., 3]
    total, nomes, medidas, _ = cv2.connectedComponentsWithStats(
        (alfa > 40).astype(np.uint8), connectivity=8
    )
    resultado = rgba.copy()
    for indice in range(1, total):
        if medidas[indice, cv2.CC_STAT_AREA] < area_minima * (alfa > 40).sum():
            resultado[..., 3][nomes == indice] = 0
    return resultado


def centro_da_base(alfa: np.ndarray) -> float:
    """Onde a planta toca o chão, de 0 (esquerda) a 1 (direita)."""
    faixa = alfa[int(alfa.shape[0] * 0.97) :] > 60
    return float(np.where(faixa)[1].mean() / alfa.shape[1])


def main() -> None:
    PASTA_SAIDA.mkdir(parents=True, exist_ok=True)
    for nome, linha in json.loads(LINHAS.read_text()).items():
        rgba = np.array(Image.open(PASTA_RECORTES / f"{nome}.png").convert("RGBA"))
        rgba = apagar_abaixo_da_linha(limpar_borda(rgba), linha)
        imagem = Image.fromarray(tirar_pedacos_soltos(rgba))
        imagem = imagem.crop(imagem.getchannel("A").getbbox())
        imagem.thumbnail((ALTURA_MAXIMA, ALTURA_MAXIMA), Image.LANCZOS)
        imagem.save(PASTA_SAIDA / f"{nome}.webp", quality=QUALIDADE_WEBP, method=6)
        base = centro_da_base(np.array(imagem)[..., 3])
        print(f"{nome}: {imagem.width}x{imagem.height}, base em {base:.2f}")


if __name__ == "__main__":
    main()
