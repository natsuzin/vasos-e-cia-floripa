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

| Quero mudar                            | Arquivo                                                |
| -------------------------------------- | ------------------------------------------------------ |
| Telefone, Instagram, cidade            | `src/configuracao/empresa.ts`                          |
| Velocidade da planta crescendo         | `src/configuracao/animacoes.ts`                        |
| Itens do menu                          | `src/configuracao/navegacao.ts`                        |
| Plantas                                | `src/dados/plantas.ts`                                 |
| Cores de vaso                          | `src/dados/vasos.ts`                                   |
| Textos da Tina e do Márcio             | `src/dados/vendedores.ts`                              |
| Cidades da entrega                     | `src/dados/cidades.ts`                                 |
| Cores, fontes e espaçamentos           | `src/estilos/variaveis.css`                            |
| Quanto o vaso fica cortado na abertura | `--parte-cortada`, em `src/secoes/Abertura.module.css` |

## Pastas

```
src/
  componentes/   peças reutilizáveis (botão, cabeçalho, prévia do vaso)
  configuracao/  constantes do site
  dados/         conteúdo (plantas, vasos, cidades)
  estilos/       variáveis e estilos globais
  ganchos/       hooks
  secoes/        as partes da página, na ordem do App.tsx
  utilitarios/   funções pequenas
tools/           scripts que preparam as fotos
```

## Incluir uma planta

1. Salve a foto sem fundo em `tools/recortes/nome-da-planta.png`.
2. Aplique o efeito de tinta e o contorno verde:

   ```bash
   pip install -r tools/requirements.txt
   python tools/efeito_tinta.py
   ```

3. Inclua a planta em `src/dados/plantas.ts`. O `id` é o nome do arquivo.

A força do efeito fica no começo de `tools/efeito_tinta.py`, em
`INTENSIDADE_PINTURA` e `INTENSIDADE_TRACO`.

Para a planta aparecer também no "Monte seu vaso", informe a posição da boca do
vaso em `BOCAS`, no arquivo `tools/preparar_montador.py`, rode esse script e mude
`disponivelNoMontador` para `true`.

## Como funciona a abertura

O vaso (`vaso.webp`) fica dentro do retângulo e é cortado na borda de baixo. As
folhas (`folhas-1.webp` a `folhas-6.webp`) ficam em outra camada, que passa por
cima da seção seguinte. Todas as imagens têm o mesmo tamanho e o vaso no mesmo
lugar. Para usar mais etapas, inclua os arquivos e mude `totalDeEtapas`.
