---
name: add-keyboard-layout
description: Orienta a adição de um layout físico de teclado ao testador, preservando o layout existente e os diagnósticos.
---

# Adicionar um layout de teclado

Use esta skill quando for solicitado adicionar suporte a um layout físico de
teclado. Não implemente um layout apenas por carregar esta skill.

## Antes de começar

1. Leia as especificações aplicáveis em `docs/`, `index.html`,
   `css/style.css` e `js/main.js`. A especificação inicial prevê apenas ABNT2;
   uma solicitação explícita de novo layout amplia esse requisito.
2. Identifique o padrão, idioma, tamanho e disposição física solicitados.
   Confirme quais teclas e proporções devem aparecer. Se esses detalhes ou o
   comportamento de seleção e troca de layout forem ambíguos, pergunte antes
   de implementar; não presuma que layouts com o mesmo nome são idênticos.
3. Consulte fontes confiáveis para posições, legendas e códigos físicos; não
   confunda o caractere produzido pelo sistema com a posição física da tecla.

## Implementação

1. Preserve o ABNT2 existente e reutilize a renderização e os diagnósticos.
   Hoje `js/main.js` define `keys` por meio de `addKey` e `addRow`, cria
   elementos com `data-code` e associa códigos a elementos no mapa `elements`.
   Adapte essa estrutura somente na medida necessária para suportar o novo
   layout e a seleção solicitada.
2. Defina cada tecla pela posição e proporções físicas, sua legenda e seu
   `KeyboardEvent.code`. Garanta códigos únicos dentro de cada layout e
   mantenha `event.code` como identificador, independentemente do idioma do
   sistema. Não invente códigos para teclas que o navegador não expõe.
3. Preserve formatos especiais e evite sobreposições ou cortes. As coordenadas
   atuais usam unidades de 48 px; as dimensões de `.keyboard` e os cálculos de
   `resizeKeyboard` precisam corresponder ao layout exibido, inclusive em
   telas pequenas.
4. Se houver troca de layout, mantenha DOM, mapa de elementos, dimensões,
   identificações acessíveis e estado coerentes. Defina com o usuário o
   comportamento do teste e das teclas pressionadas durante a troca quando
   não estiver especificado. Não acumule elementos ou listeners duplicados.
5. Preserve os estados visualmente distintos, a última tecla, os contadores,
   reset, temas e alerta de chattering inferior a 50 ms, exibido por até 5
   segundos, com lista e marcação laranja até 5 testes normais consecutivos
   ou o reset. Mantenha os controles
   acessíveis e os avisos sobre limitações do navegador e do sistema operacional.
6. Atualize as especificações ou a documentação diretamente afetadas. Use
   HTML, CSS e JavaScript puros, mantenha o funcionamento offline ao abrir
   `index.html` e não adicione dependências sem autorização.

## Validação

- Confira posições, legendas, dimensões e códigos do novo layout e teste o
  ABNT2 para detectar regressões.
- Verifique `keydown` e `keyup`, teclas simultâneas, repetição, chattering,
  última tecla, reset e perda de foco. Quando houver seleção, teste também a
  troca entre layouts e a troca com teclas pressionadas.
- Verifique a escala em telas largas e estreitas, ambos os temas, controles
  por teclado e abertura direta do arquivo local. Informe testes não executados
  e limitações de teclas interceptadas pelo sistema operacional.
- Não crie commits nem envie alterações sem ordem explícita do usuário.
