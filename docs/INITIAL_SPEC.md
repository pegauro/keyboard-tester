# Especificação Técnica: Web App Testador de Teclas (Layout ABNT2)

## 1. Visão Geral do Projeto
Desenvolver uma aplicação web SPA (Single Page Application) leve, responsiva e 100% offline (HTML5, CSS3 e JavaScript Vanilla) para testar o funcionamento físico e lógico de teclados em tempo real. O foco deve ser latência zero, feedback visual imediato e diagnóstico de possíveis falhas como *ghosting*, *chattering* (duplo clique involuntário) e teclas travadas.

---

## 2. Requisitos Funcionais (Core)

### 2.1. Layouts e tamanhos
Oferecer os padrões **ABNT2 (Brasil)**, **ANSI (Estados Unidos)**, **ISO (Reino Unido)** e **ISO (Portugal)** nos tamanhos 100%, TKL e 60%. O padrão inicial é ABNT2 100%. A troca de padrão ou tamanho reinicia o teste, incluindo teclas pressionadas e histórico. Nos tamanhos compactos, as disposições e funções secundárias podem variar entre fabricantes.

No tamanho 100%, o teclado ABNT2 é dividido em seus 4 blocos físicos:
1. **Bloco Principal (Alfanumérico + Modificadores):**
   - Tecla `Ç`, acentos (`´`, `~`), tecla `Enter` em formato de **"L" invertido**.
   - `Shift` esquerdo curto (`1.25u`) com a tecla `\` / `|` (`IntlBackslash`) imediatamente ao lado.
   - Tecla `/` / `?` (`IntlRo`) posicionada imediatamente à esquerda do `Shift` direito.
2. **Linha Superior (Funções):**
   - `Esc` + grupos `F1–F4`, `F5–F8`, `F9–F12` + `PrtSc`, `ScrLk`, `Pause`.
3. **Bloco de Navegação:**
   - `Ins`, `Home`, `PgUp`, `Del`, `End`, `PgDn` + Setas Direcionais (`↑`, `↓`, `←`, `→`).
4. **Teclado Numérico (Numpad):**
   - Completo (`NumLock`, `/`, `*`, `-`, `+`, `Enter`, `0`–`9`, `.` e `,`).

* **Mapeamento Físico (`event.code`):** Utilizar obrigatoriamente `KeyboardEvent.code` como identificador principal das teclas na interface para garantir que a tecla física correspondente acenda com precisão, independentemente do idioma configurado no sistema operacional.
* **Referências:** [códigos e disposições físicas W3C](https://www.w3.org/TR/uievents-code/), [teclado Reino Unido](https://learn.microsoft.com/en-us/globalization/keyboards/kbduk) e [teclado português](https://learn.microsoft.com/en-us/globalization/keyboards/kbdpo).

### 2.2. Estados Visuais das Teclas
Cada tecla renderizada deve possuir 3 estados visuais claramente distintos:
1. **Inativa (Padrão):** Tecla ainda não pressionada na sessão atual.
2. **Pressionada Agora (`keydown`):** Destaque vibrante (ex: azul elétrico ou verde neon) com efeito físico de afundamento (`transform: translateY(2px)`).
3. **Testada / Validada (`keyup`):** Mantém uma cor persistente diferente da inativa (ex: verde suave ou cinza azulado) indicando que a tecla respondeu corretamente.

### 2.3. Painel de Diagnóstico em Tempo Real
Exibir um painel superior com métricas atualizadas instantaneamente a cada evento:
* **Última Tecla Pressionada:** Exibir `event.key`, `event.code` e `event.keyCode`.
* **Teclas Simultâneas (Anti-Ghosting / Rollover):** Contador dinâmico mostrando quantas teclas estão pressionadas simultaneamente neste exato momento + o recorde máximo atingido na sessão.
* **Detector de Chattering (Duplo Clique Defeituoso):** Medir o intervalo em milissegundos (`performance.now()`) entre o `keyup` e o próximo `keydown` da mesma tecla. Se o intervalo for menor que **50ms**, exibir um alerta visual destacando possível defeito (*chattering*) naquela tecla.
* **Contador Total:** Número total de pressionamentos registrados na sessão.

### 2.4. Controles e Comportamento
* **Bloqueio de Atalhos do Navegador:** Usar `event.preventDefault()` para impedir que teclas como `Tab`, `Alt`, `F1`–`F12`, `Space`, `ArrowUp/Down` e `ContextMenu` acionem funções padrão do navegador durante o teste. *(Incluir uma nota discreta na interface informando que teclas exclusivas do sistema operacional como `Win` ou `Fn` podem ser interceptadas pelo SO).*
* **Botão "Resetar Teste":** Limpa o estado de todas as teclas testadas, zera os contadores e limpa o histórico.
* **Som de Clique Mecânico (Toggle):** Botão para ativar/desativar um som de clique sintetizado via **Web Audio API** (sem arquivos externos `.mp3`/`.wav`) a cada `keydown`.
* **Alternador de Tema:** Suporte a *Dark Mode* (padrão) e *Light Mode*.

---

## 3. Especificações de Interface e UX
* **Proporções Reais:** Utilizar CSS Grid / Flexbox respeitando as proporções físicas padrão das teclas (`1u`, `1.25u`, `1.5u`, `1.75u`, `2u`, `2.25u`, `6.25u` para Barra de Espaço e `2u` vertical para `+` e `Enter` do Numpad).
* **Fita de Histórico:** Uma barra horizontal discreta exibindo as últimas 15 teclas pressionadas em sequência.
* **Responsividade:** Ajustar automaticamente a escala do teclado em telas menores (`transform: scale()` calculado via JS ou unidades relativas) para manter o formato íntegro sem quebrar linhas.

---

## 4. Restrições Técnicas para o Agente
* Organizar a aplicação em `index.html`, `css/style.css` e `js/main.js`, mantendo a abertura direta no navegador sem necessidade de servidor ou ferramentas de *build* (sem Node.js, Vite ou Webpack).
* Zero bibliotecas ou frameworks externos (100% HTML, CSS e JS nativos).
* Código limpo, modular e comentado em português.