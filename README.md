# Vasos & Cia Floripa

Site da Vasos & Cia Floripa, feito com React, TypeScript e Vite.

## Como rodar

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev
```

| Comando           | O que faz                                |
| ----------------- | ---------------------------------------- |
| `npm run dev`     | Abre o site em modo de desenvolvimento   |
| `npm run build`   | Confere os tipos e gera o site em `dist` |
| `npm run preview` | Abre a versão gerada pelo build          |
| `npm run lint`    | Procura problemas no código              |
| `npm run format`  | Formata os arquivos                      |

## Onde mudar cada coisa

| Quero mudar                            | Arquivo                                                  |
| -------------------------------------- | -------------------------------------------------------- |
| Telefone, redes sociais, cidade        | `src/config/empresa.ts`                                  |
| Velocidade da planta crescendo         | `src/config/animacoes.ts`                                |
| Folhas da planta da abertura           | `src/plant3d/folhas.ts`                                  |
| Itens do menu                          | `src/config/navegacao.ts`                                |
| Plantas                                | `src/data/plantas.ts`                                    |
| Modelos e cores de vaso                | `src/data/vasos.ts`                                      |
| Tamanhos dos vasos                     | `src/data/tamanhos.ts`                                   |
| Etapas do "Como funciona"              | `src/data/etapas.ts`                                     |
| Avaliações                             | `src/data/avaliacoes.ts`                                 |
| Textos de cuidados                     | `src/data/cuidados.ts`                                   |
| Textos da Tina e do Marcio             | `src/data/vendedores.ts`                                 |
| Cidades da entrega                     | `src/data/cidades.ts`                                    |
| Cores, fontes e espaçamentos           | `src/styles/variaveis.css`                               |
| Aquarela do fundo da abertura          | `public/images/textures/aquarela.webp`                   |
| Quanto o vaso fica cortado na abertura | `--parte-cortada`, em `src/sections/Abertura.module.css` |

## Pastas

```
src/
  components/    peças reutilizáveis (botão, cabeçalho, logo)
  config/        constantes do site
  data/          conteúdo (plantas, vasos, cidades)
  styles/        variáveis e estilos globais
  hooks/         hooks
  pages/         página inicial, quem somos e cuidados
  entries/       liga cada página ao seu arquivo .html
  plant3d/       a costela-de-adão que nasce na abertura
  plants3d/      as plantas em 3D que passam para o lado
  pots3d/        os vasos em 3D que passam para o lado
  show3d/        o desfile, igual para plantas e vasos
  sections/      as partes da página, na ordem de pages/Inicio.tsx
  utils/         funções pequenas
tools/           scripts que preparam as fotos
```

## Incluir uma planta

1. Salve a foto sem fundo em `tools/cutouts/nome-da-planta.png`.
2. Aplique o efeito de tinta e o contorno verde:

   ```bash
   pip install -r tools/requirements.txt
   python tools/efeito_tinta.py
   ```

3. Escreva os cuidados dela em `src/data/cuidados.ts`. A chave é o nome do arquivo.
4. Inclua a planta em `src/data/plantas.ts`, com essa mesma chave no `id`. Se as duas
   não baterem, `npm run build` avisa.

A força do efeito fica no começo de `tools/efeito_tinta.py`, em
`INTENSIDADE_PINTURA` e `INTENSIDADE_TRACO`.

## Avaliações do Google

Copie as avaliações reais do perfil da loja para `src/data/avaliacoes.ts`, alternando
uma com foto e uma sem foto. As fotos ficam em `public/images/reviews`, em pé, na
proporção 5:8. A nota, o total e o link ficam em `src/config/empresa.ts`.

No computador, a fila anda com a rolagem da página. A velocidade é `FILA_DE_AVALIACOES`,
em `src/config/animacoes.ts`. No celular, ela corre com o dedo.

## Textos que surgem

Títulos e descrições surgem na primeira vez em que entram na tela. Para um bloco novo
ter o efeito, ponha `data-surgir` nele: cada item de dentro surge na sua vez. Com
`data-surgir="depois"`, o bloco só começa após o bloco anterior, como os passos do "Como
funciona". Os tempos ficam em `ENTRADA_DOS_TEXTOS`, em `src/config/animacoes.ts`.

## Passagem entre as seções

No computador, assim que a próxima seção começa a aparecer, a página desliza sozinha até ela, tanto
descendo quanto subindo. Seções maiores que a tela rolam livres até o fim. Quem rola
durante a passagem navega livre, e a seção se encaixa quando a rolagem para. No
celular, a página rola livre, sem esse efeito. Os tempos ficam em `PASSAGEM_DE_SECAO`, no `animacoes.ts`, e a lógica em `usePassagemDeSecao`.

## Entrega

A caminhonete (`Caminhonete`) atravessa as cidades de `src/data/cidades.ts` enquanto
a seção chega à tela, e volta quando a página volta para a seção anterior.
O ritmo é `PASSEIO_DA_ENTREGA`, em `src/config/animacoes.ts`. As plantas da caçamba são as
fotos de `public/images/plants` sem o contorno, escolhidas em `CARGA`, no próprio componente.
Para incluir outra planta, use `tools/truck/plantas.html`.

A carroceria e a roda, em `public/images/truck`, saem de `tools/truck/foto.png`. Para trocar o
carro, use uma foto de lado com fundo transparente, ajuste as medidas no começo de
`exportar.html`, rode `python3 -m http.server` na raiz do projeto e abra
`localhost:8000/tools/truck/exportar.html`.

## Logo

No topo da página a logo do cabeçalho começa grande e encolhe com a rolagem. O
tamanho inicial é `--logo-grande`, em `src/styles/variaveis.css`. Ela é o componente
`LogoAnimada`, feito de três imagens: a base, o arco dourado e os traços.

Use o componente `Logo`. A versão `simples` é para fundos claros, como o
cabeçalho. A versão `placa` já vem com fundo claro e é para fundos escuros, como o rodapé.

Fênix, costela-de-adão, buganvília, hibisco, ráfia, cheflera, pata-de-elefante e iuca foram
recortadas das fotos da Tina.

## Plantas em 3D

Na página inicial, as plantas são montadas folha por folha em `src/plants3d/especies.ts`.
Cada espécie tem as cores dos materiais e uma função que coloca caules e folhas. A montagem
roda em segundo plano (`modelarEmSegundoPlano.ts`) para não travar a página. A folha da
costela-de-adão usa a foto de uma folha real, e as da
espada-de-são-jorge, da iuca, da fênix, da areca, da ráfia, da dracena e do lírio são pintadas por cálculo em `sombreadores.ts`.

As outras folhas usam peles de verdade: folhas recortadas das fotos da loja e endireitadas, reunidas
em `textures/peles.webp`. A lista de recortes fica em `tools/skins/exportar.html`, que também
gera o arquivo, e a de quem usa cada uma, em `src/plants3d/peles.ts`. A casca da buganvília vem de `tools/bark/exportar.html`.

Embaixo aparecem, alternados, dois vasos da loja: o marmorizado cinza e o cônico granito
claro, com as cores de `src/data/vasos.ts`. A parede some em degradê para baixo. O campo
`vaso` de cada espécie escolhe o modelo.

Na página de cuidados e na prévia dela, na página inicial, cada planta aparece dentro de um vaso
inteiro, com os mesmos modelos da seção de vasos. As plantas da prévia são as `ESCOLHIDAS` de
`src/sections/PreviaDeCuidados.tsx`. Quem combina os dois é `src/plants3d/animarPlantasNosVasos.ts`, e a escolha do
vaso e da cor de cada planta fica em `src/data/vasosDasPlantas.ts`. Sem 3D no aparelho, aparece
a foto de `public/images/plants`.

Para incluir uma planta, crie a espécie nesse arquivo com o mesmo `id` de `plantas.ts`. O
ritmo do desfile é `DESFILE_DE_PLANTAS`, em `animacoes.ts`, e a parte comum com os vasos fica
em `src/show3d`.

Em aparelhos sem 3D aparece a foto da planta, sem vaso, de `public/images/bare-plants`. Para
gerar essa foto, inclua a linha de corte em `tools/linhas_da_base.json` e rode:

```bash
python tools/plantas_sem_vaso.py
```

## Tamanhos dos vasos

O botão "Ver tamanhos", na seção de vasos, abre a página `tamanhos.html`. As medidas ficam em
`src/data/tamanhos.ts`, em centímetros. Cada grupo usa o formato de um modelo de `vasos.ts`,
esticado até ficar com a altura e a boca de verdade, e todos aparecem na mesma escala. O tamanho
na tela é `--cm`, em `src/pages/Tamanhos.module.css`. Os vasos são os mesmos em 3D da página
inicial, desenhados uma vez só por `src/pots3d/retratarVasos.ts`. Nessa página a rolagem é
livre, sem a passagem entre seções.

## Vasos em 3D

Os vasos são desenhados na hora. Só as manchas do marmorizado vêm de uma foto
(`textures/marmore.webp`). Cada modelo em `src/data/vasos.ts` tem a
forma (altura, raios da base até a boca, contorno e relevo) e as cores. Cada cor tem o
próprio `fundo`, que é a cor do painel quando aquele vaso está no centro.

- Para incluir uma cor, acrescente um item em `cores`.
- Para incluir um modelo, copie um parecido e mude os `raios` e a `altura`.
- O balanço e a velocidade da troca ficam em `DESFILE_DE_VASOS`, no `animacoes.ts`.
- Relevos, luz e acabamentos ficam em `src/pots3d/sombreadores.ts`.

## Como funciona a abertura

O vaso (`vaso.webp`) fica dentro do retângulo e é cortado na borda de baixo. A
costela-de-adão é desenhada em 3D, em tempo real, num canvas que fica em outra
camada e passa por cima da seção seguinte.

- `folhas.ts`: posição, tamanho e inclinação de cada folha, na ordem em que nascem.
- `fotosDasFolhas.ts`: as fotos das duas folhas usadas na planta.
- `sombreadores.ts`: como a folha se desenrola e recebe luz e sombra.
- `calcularFolha.ts`: a forma de cada folha em cada instante do crescimento.
- `webgl.ts`: programas, malhas e texturas da placa de vídeo.
- `criarPlanta.ts`: junta tudo e desenha a planta.
- `criarPedrinhas.ts`: faz as pedrinhas caírem no vaso.
- `animarPlanta.ts`: faz o tempo andar, com `criarRepeticao.ts`.

A variável `--cena` vai de 0 a 1 junto com a planta e controla a câmera e a luz no
CSS. Quem pede menos movimento no sistema vê a planta já adulta e parada. Sem
WebGL 2, aparece a imagem `costela-de-adao.webp`.

As fotos das folhas (`folha-1.webp` e `folha-2.webp`) vêm de imagens CC0, de uso
livre: [Free Monstera leaf image](https://www.rawpixel.com/image/5915701) e
[Leaf Of Monstera](https://www.rawpixel.com/image/5965448).

A cena abre só com a terra, e as pedrinhas de argila caem enquanto a planta cresce. O
ritmo delas é `PEDRINHAS`, em `src/config/animacoes.ts`. As imagens são renders em 3D
feitos para o site, com a luz vindo do mesmo lado que a da planta. A terra usa um material
CC0 do [Poly Haven](https://polyhaven.com/a/farm_soil).

- `vaso.webp`: o vaso de polietileno só com terra.
- `pedrinhas-soltas.webp`: cada pedrinha separada, na ordem em que caem.
- `posicoesDasPedrinhas.json`: onde cada uma pousa. Foi gerado junto com as imagens.
- `pedrinhas.webp`: todas no lugar, que é como a cena termina.

A planta que sai de trás do botão do WhatsApp é escolhida em `PLANTA_DO_BOTAO`, no
`animacoes.ts`: `costela` ou `buganvilia`. A costela usa as mesmas fotos acima. A
buganvília (`images/bougainvillea/`) também vem de
fotos CC0: [miolo das flores](https://www.inaturalist.org/observations/210698413) e
[pétalas e folha](https://www.inaturalist.org/observations/193660118).
