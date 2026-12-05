# Testador de teclado

Aplicação web para testar teclados físicos em tempo real. Funciona offline, sem
servidor, build, bibliotecas externas ou instalação de dependências.

## Como usar

1. Abra [index.html](./index.html) diretamente em um navegador moderno.
2. Selecione o layout e o tamanho do teclado. Estão disponíveis ABNT2, ANSI
   dos Estados Unidos, ISO do Reino Unido e ISO de Portugal, nos tamanhos 100%,
   TKL e 60%. Alterar a seleção reinicia o teste.
3. Pressione e solte as teclas físicas. A interface indica quais estão
   pressionadas, quais já foram testadas e quais apresentam possível defeito.
4. Acompanhe a última tecla, o total de pressionamentos, as teclas simultâneas
   e o recorde. Use **Resetar teste** para começar novamente e **Tema** para
   alternar entre os modos escuro e claro.

O teste identifica teclas por posição física (`KeyboardEvent.code`); a legenda
exibida não altera o idioma configurado no sistema. `Tab` também navega entre
os controles. Enquanto um seletor estiver em foco, suas teclas de operação
controlam o seletor; clique fora dele para retomar o teste dessas teclas.
Teclas como `Win` e `Fn` e alguns atalhos podem ser interceptados pelo sistema
operacional ou navegador. Teclados compactos podem variar entre fabricantes.

### Chattering

Um intervalo inferior a 50 ms entre a soltura e um novo pressionamento da mesma
tecla indica **possível** chattering, não um diagnóstico definitivo. O alerta
aparece por até cinco segundos; a tecla fica laranja e permanece na lista de
chattering.

Para retirar uma tecla da lista, pressione e solte-a cinco vezes consecutivas,
aguardando pelo menos 50 ms após cada soltura antes de pressioná-la novamente.
Um novo intervalo inferior a 50 ms reinicia a contagem dessa tecla. Ao perder o
foco, as contagens de recuperação são reiniciadas porque eventos podem não ter
sido recebidos. O reset e a troca de layout ou tamanho limpam o teste.

## Arquitetura

```text
index.html                         Estrutura e controles
css/style.css                      Estilos, temas e responsividade
js/main.js                         Layouts, eventos e diagnóstico
assets/                            Recursos reservados
docs/INITIAL_SPEC.md               Especificação funcional e técnica
docs/add-keyboard-layout/SKILL.md  Guia para adicionar layouts
.github/agents/front-end.agent.md  Instruções do agente de front-end
```

O HTML carrega CSS e JavaScript por caminhos relativos. Toda a execução ocorre
no navegador; não há backend nem persistência dos dados da sessão.

### Layout e renderização

Em [js/main.js](./js/main.js), `keys`, `addKey` e `addRow` definem o layout
base com coordenadas e dimensões em unidades de tecla. `labels` contém as
legendas dos demais padrões. `renderKeyboard` adapta e filtra as teclas para
o layout e tamanho selecionados, cria os elementos e os associa aos códigos
físicos no mapa `elements`.

Em [css/style.css](./css/style.css), as propriedades `--x`, `--y`, `--w` e
`--h` definem a posição e o tamanho de cada tecla, com uma unidade base de
48 px. `resizeKeyboard` ajusta a escala à largura e altura disponíveis;
`ResizeObserver`, quando disponível, acompanha alterações no espaço do painel.
Mantenha as dimensões da renderização e da escala consistentes.

### Eventos e estado

Os eventos `keydown` e `keyup` atualizam o destaque, as métricas e o estado
da sessão. `pressed` acompanha teclas pressionadas e ignora repetições
automáticas; `lastReleased` guarda os instantes de soltura medidos com
`performance.now()`. `chatterKeys` mantém a contagem de recuperação por
tecla, e `recoveryPending` identifica pressionamentos normais ainda não
soltos. A perda de foco limpa os estados pressionados e reinicia as contagens
de recuperação. `resetTest` limpa os dados do teste; `changeLayout` executa
esse reset antes de renderizar a nova seleção.

## Como desenvolver

- Consulte a [especificação](./docs/INITIAL_SPEC.md) e as demais tarefas em
  [docs/](./docs/) antes de alterar o comportamento.
- Edite HTML, CSS e JavaScript puros nos arquivos existentes. Preserve a
  abertura direta de `index.html`, a operação offline e a acessibilidade.
- Para adicionar um layout, siga o [guia de layouts](./docs/add-keyboard-layout/SKILL.md):
  confirme o padrão físico e use `event.code`, não a legenda, como identificador.
- Ao alterar coordenadas ou dimensões, confira os três tamanhos, o encaixe
  visual e a escala em janelas largas e estreitas. Preserve o layout ABNT2.
- Não adicione frameworks ou dependências sem autorização.

### Testes automatizados

Com Node.js 18 ou superior, execute a suíte usando o test runner nativo:

```sh
node --test tests/main.test.js
```

Os testes exercitam os eventos de teclado, métricas, reset, chattering e perda
de foco com um DOM simulado. A aplicação continua sem dependências nem etapa de
build; depois de alterar a interface, confira também manualmente no navegador:

1. Pressionamento e soltura, teclas simultâneas, repetição, última tecla e reset.
2. Troca de layout e tamanho, incluindo o reset do estado, e perda de foco.
3. Chattering em mais de uma tecla: alerta temporário, marcação laranja,
   recuperação após cinco pressionamentos normais e reinício da contagem
   quando houver novo chattering.
4. Tema, navegação por teclado, controles e visualização em diferentes tamanhos
   de janela. Confirme as limitações do navegador e do teclado físico utilizado.
