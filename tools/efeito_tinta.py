"""Aplica um efeito leve de tinta e o contorno verde nas fotos recortadas.

Uso:
    python tools/efeito_tinta.py

Lê os PNGs sem fundo de `tools/recortes` e grava os WebPs em
`public/imagens/plantas`. Para incluir uma planta, basta colocar o recorte
na pasta e rodar o comando de novo.
"""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
PASTA_RECORTES = RAIZ / "tools" / "recortes"
PASTA_SAIDA = RAIZ / "public" / "imagens" / "plantas"

ALTURA_PADRAO = 900
QUALIDADE_WEBP = 84

# Quanto maior, mais "pintada" fica a foto (0 = foto original, 1 = só tinta).
INTENSIDADE_PINTURA = 0.7
# Força dos traços escuros nas bordas internas (0 = sem traço).
INTENSIDADE_TRACO = 0.38
COR_TRACO = (18, 52, 34)

LARGURA_CONTORNO = 13
# Folga em volta do recorte para o contorno não ser cortado.
MARGEM = 3 * LARGURA_CONTORNO
COR_CONTORNO = (143, 208, 145)


def carregar_recorte(caminho: Path, altura: int = ALTURA_PADRAO) -> np.ndarray:
    imagem = Image.open(caminho).convert("RGBA")
    largura = round(imagem.width * altura / imagem.height)
    return np.array(imagem.resize((largura, altura), Image.LANCZOS))


def adicionar_margem(imagem: np.ndarray, margem: int = MARGEM) -> np.ndarray:
    return cv2.copyMakeBorder(
        imagem, margem, margem, margem, margem, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)
    )


def suavizar_como_pintura(rgb: np.ndarray) -> np.ndarray:
    """Junta tons parecidos em manchas, preservando as bordas."""
    pintura = rgb.copy()
    for _ in range(3):
        pintura = cv2.bilateralFilter(pintura, 9, 36, 7)
    return cv2.edgePreservingFilter(pintura, flags=1, sigma_s=18, sigma_r=0.25)


def extrair_traco(rgb: np.ndarray) -> np.ndarray:
    """Devolve um mapa de 0 a 1 em que 1 é traço de nanquim."""
    cinza = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
    borda_fina = cv2.GaussianBlur(cinza, (0, 0), 1.3)
    borda_larga = cv2.GaussianBlur(cinza, (0, 0), 2.2)
    diferenca = borda_fina - 0.975 * borda_larga
    papel = np.where(diferenca > 0.002, 1, 1 + np.tanh(45 * (diferenca - 0.002)))
    return 1 - cv2.GaussianBlur(papel.astype(np.float32), (0, 0), 0.7).clip(0, 1)


def aplicar_tinta(rgba: np.ndarray) -> np.ndarray:
    rgb, alfa = rgba[..., :3], rgba[..., 3]
    pintura = suavizar_como_pintura(rgb).astype(np.float32)
    mistura = rgb * (1 - INTENSIDADE_PINTURA) + pintura * INTENSIDADE_PINTURA
    traco = (extrair_traco(rgb) * INTENSIDADE_TRACO)[..., None]
    resultado = mistura * (1 - traco) + np.array(COR_TRACO, np.float32) * traco
    return np.dstack([resultado.clip(0, 255).astype(np.uint8), alfa])


def mascara_contorno(alfa: np.ndarray, largura: int = LARGURA_CONTORNO) -> np.ndarray:
    tamanho = 2 * largura + 1
    pincel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (tamanho, tamanho))
    expandida = cv2.dilate((alfa > 90).astype(np.uint8) * 255, pincel)
    fechada = cv2.morphologyEx(expandida, cv2.MORPH_CLOSE, pincel)
    bordas, _ = cv2.findContours(fechada, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    preenchida = cv2.drawContours(np.zeros_like(fechada), bordas, -1, 255, cv2.FILLED)
    suave = cv2.GaussianBlur(preenchida, (0, 0), 4).astype(np.float32)
    return ((suave - 112) * 8).clip(0, 255).astype(np.uint8)


def aplicar_contorno(rgba: np.ndarray) -> np.ndarray:
    alfa = rgba[..., 3:].astype(np.float32) / 255
    contorno = mascara_contorno(rgba[..., 3])
    rgb = rgba[..., :3] * alfa + np.array(COR_CONTORNO, np.float32) * (1 - alfa)
    return np.dstack([rgb.astype(np.uint8), np.maximum(contorno, rgba[..., 3])])


def area_visivel(imagem: np.ndarray) -> tuple[slice, slice]:
    """Recorte (linhas, colunas) sem a sobra transparente em volta."""
    linhas, colunas = np.where(imagem[..., 3] > 0)
    return slice(linhas.min(), linhas.max() + 1), slice(colunas.min(), colunas.max() + 1)


def estilizar(caminho: Path) -> np.ndarray:
    recorte = adicionar_margem(carregar_recorte(caminho))
    imagem = aplicar_contorno(aplicar_tinta(recorte))
    return imagem[area_visivel(imagem)]


def salvar(imagem: np.ndarray, caminho: Path) -> None:
    caminho.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(imagem).save(caminho, quality=QUALIDADE_WEBP, method=6)


def main() -> None:
    for recorte in sorted(PASTA_RECORTES.glob("*.png")):
        saida = PASTA_SAIDA / f"{recorte.stem}.webp"
        imagem = estilizar(recorte)
        salvar(imagem, saida)
        print(f"{saida.name}: {imagem.shape[1]}x{imagem.shape[0]}")


if __name__ == "__main__":
    main()
