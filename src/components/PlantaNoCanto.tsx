import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PLANTA_DO_BOTAO } from '@/config/animacoes';
import { caminhoDaImagem } from '@/utils/imagens';
import { juntarClasses } from '@/utils/classes';
import estilos from './PlantaNoCanto.module.css';

const ALTURA_DE_REFERENCIA = 48;
/** Espaço em volta do botão onde as folhas podem aparecer. */
const SOBRA = 80;

interface Foto {
  arquivo: string;
  /** Onde fica o pé da peça, em % da imagem: é o ponto de apoio ao abrir. */
  pe: [number, number];
}

interface Peca {
  foto: Foto;
  /** Onde nasce o pé, contado do centro da ponta direita do botão. */
  x: number;
  y: number;
  /** Quanto a foto gira, em graus, no sentido do relógio. */
  giro: number;
  altura: number;
  /** Vez de abrir, a partir de 0. */
  ordem: number;
}

const COSTELA_1: Foto = { arquivo: 'monstera/folha-1.webp', pe: [50, 22] };
const COSTELA_2: Foto = { arquivo: 'monstera/folha-2.webp', pe: [50, 22] };
const FOLHA: Foto = { arquivo: 'bougainvillea/folha.webp', pe: [44, 98] };
// O pé das flores fica abaixo da imagem, para elas saírem inteiras do botão.
const FLOR_1: Foto = { arquivo: 'bougainvillea/flor-1.webp', pe: [50, 122] };
const FLOR_2: Foto = { arquivo: 'bougainvillea/flor-2.webp', pe: [50, 125] };

/** Peças de cada planta, de trás para a frente. */
const PLANTAS: Record<typeof PLANTA_DO_BOTAO, Peca[]> = {
  costela: [
    { foto: COSTELA_2, x: 6, y: -7, giro: -122, altura: 35, ordem: 3 },
    { foto: COSTELA_1, x: -26, y: 9, giro: 16, altura: 31, ordem: 4 },
    { foto: COSTELA_1, x: 9, y: -1, giro: -84, altura: 47, ordem: 1 },
    { foto: COSTELA_2, x: -9, y: 9, giro: -9, altura: 44, ordem: 2 },
    { foto: COSTELA_1, x: 5, y: 7, giro: -46, altura: 56, ordem: 0 },
  ],
  buganvilia: [
    { foto: FOLHA, x: 2, y: -8, giro: 8, altura: 27, ordem: 0 },
    { foto: FOLHA, x: 6, y: 8, giro: 141, altura: 28, ordem: 1 },
    { foto: FOLHA, x: -12, y: 11, giro: 206, altura: 27, ordem: 2 },
    { foto: FLOR_2, x: 2, y: 5, giro: 162, altura: 22, ordem: 5 },
    { foto: FLOR_1, x: 5, y: 3, giro: 108, altura: 34, ordem: 4 },
    { foto: FLOR_1, x: 3, y: -2, giro: 47, altura: 38, ordem: 3 },
  ],
};

/** Recorte que esconde tudo o que estiver atrás do botão, em forma de pílula. */
function recortarBotao(largura: number, altura: number) {
  const raio = altura / 2;
  const fora = `M${-SOBRA} ${-SOBRA}H${largura + SOBRA}V${altura + SOBRA}H${-SOBRA}Z`;
  const botao =
    `M${raio} 0H${largura - raio}A${raio} ${raio} 0 0 1 ${largura - raio} ${altura}` +
    `H${raio}A${raio} ${raio} 0 0 1 ${raio} 0Z`;
  return `path(evenodd, "${fora}${botao}")`;
}

/** Planta que sai de trás do elemento pai quando o mouse passa por ele. */
export function PlantaNoCanto() {
  const canto = useRef<HTMLSpanElement>(null);
  const [{ largura, altura }, setMedidas] = useState({ largura: 0, altura: 0 });

  useEffect(() => {
    const pai = canto.current?.parentElement;
    if (!pai) return;

    const observador = new ResizeObserver(() =>
      setMedidas({ largura: pai.offsetWidth, altura: pai.offsetHeight }),
    );
    observador.observe(pai);
    return () => observador.disconnect();
  }, []);

  const pecas = PLANTAS[PLANTA_DO_BOTAO];
  const proporcao = altura / ALTURA_DE_REFERENCIA;

  return (
    <span
      className={juntarClasses(estilos.canto, estilos[PLANTA_DO_BOTAO])}
      ref={canto}
      style={{ clipPath: recortarBotao(largura, altura) }}
      aria-hidden="true"
    >
      {pecas.map(({ foto, x, y, giro, altura: alturaDaPeca, ordem }) => (
        <img
          key={ordem}
          className={estilos.peca}
          src={caminhoDaImagem(foto.arquivo)}
          alt=""
          style={
            {
              left: largura - altura / 2 + x * proporcao,
              top: altura / 2 + y * proporcao,
              height: alturaDaPeca * proporcao,
              translate: `${-foto.pe[0]}% ${-foto.pe[1]}%`,
              transformOrigin: `${foto.pe[0]}% ${foto.pe[1]}%`,
              '--giro': `${giro}deg`,
              '--ordem': ordem,
              '--volta': pecas.length - 1 - ordem,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}
