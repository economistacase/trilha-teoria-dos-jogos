# Trilha de Teoria dos Jogos 🎲

**Autoria:** Raimundo Casé — Economista

Uma trilha de aprendizagem **interativa** sobre Teoria dos Jogos para pessoas curiosas — sem pré-requisitos e sem fórmulas. Aprende-se **jogando**: Dilema do Prisioneiro, cobrança de pênalti contra uma IA, árvore de decisão, tragédia dos comuns, jogos repetidos, sinalização e uma negociação climática final.

Site 100% estático (HTML + CSS + JavaScript puro, sem build), pronto para o **GitHub Pages**.

---

## Conteúdo da trilha

| Módulo | Tema | Atividades |
|---|---|---|
| **0 · Abertura** | O que é Teoria dos Jogos? | Desafio relâmpago (conta do restaurante), cards de conceitos, primeira matriz, vídeos, quiz |
| **1 · Básico** | As Regras do Jogo | Dilema do Prisioneiro vs. máquina (delação ou guerra de preços), estratégia dominante, jogos de coordenação, quiz |
| **2 · Intermediário** | Antecipando o Outro | Equilíbrio de Nash, simulador de pênalti com IA que aprende, jogo sequencial com indução reversa, tragédia dos comuns (lago), estudo de caso de vacinação, quiz |
| **3 · Avançado Aplicado** | Estratégia no Mundo Real | Jogos repetidos contra 5 perfis de IA + torneio de Axelrod, sinalização (feirão de carros), compromisso crível ("queimar os navios"), Desafio Final com Perfil Estratégico, quiz |

**Gamificação:** pontos, 15 medalhas, níveis (Curioso → Mestre dos Jogos), barra de progresso geral, desbloqueio sequencial de módulos — tudo salvo no `localStorage` do navegador e, com a planilha conectada, também na conta da pessoa (login por e-mail + código). Em **Conquistas** há um “Modo livre” (libera tudo, útil para professores) e o botão para apagar o progresso.

---

## Como rodar no seu computador

O site usa módulos JavaScript (`import`/`export`), que **não funcionam abrindo o `index.html` com duplo clique** (o navegador bloqueia arquivos `file://`). Use qualquer servidor local:

```bash
# Opção 1 — Python (já vem no Windows/macOS/Linux na maioria das máquinas)
python -m http.server 8000
# depois abra http://localhost:8000

# Opção 2 — Node.js
npx serve .

# Opção 3 — VS Code
# instale a extensão "Live Server" e clique em "Go Live"
```

---

## Estrutura do projeto

```
/
├── index.html              # casca da aplicação (cabeçalho é montado via JS)
├── manifest.webmanifest    # base para instalar como app (PWA)
├── .nojekyll               # evita o processamento Jekyll do GitHub Pages
├── assets/
│   ├── css/
│   │   ├── tokens.css      # 🎨 cores, fontes, raios, sombras (identidade visual)
│   │   ├── base.css        # layout geral, páginas, responsivo
│   │   ├── components.css  # botões, matriz de payoff, quiz, vídeos, avisos
│   │   └── sims.css        # elementos das simulações
│   └── img/icon.svg
├── integracoes/google-sheets/Codigo.gs  # script que grava os cadastros na sua planilha
├── data/                   # ✏️ TODO O CONTEÚDO EDITÁVEL FICA AQUI
│   ├── config.js           # cadastro: URL da planilha, opções dos campos
│   ├── modules.js          # módulos, etapas e textos de cada etapa
│   ├── videos.js           # links dos vídeos (YouTube)
│   ├── matrices.js         # matrizes de payoff
│   ├── quizzes.js          # perguntas dos quizzes
│   ├── simulations.js      # números, regras e textos das simulações
│   ├── cases.js            # estudo de caso (vacinação) e Desafio Final
│   └── achievements.js     # medalhas, níveis e pontuação
└── js/
    ├── main.js             # ponto de entrada
    ├── router.js           # rotas por hash (#/modulo/modulo1/2)
    ├── core/               # lógica pura, SEM interface (reaproveitável em app)
    │   ├── storage.js      # persistência (localStorage → trocável)
    │   ├── registration.js # cadastro e envio de eventos para a planilha
    │   ├── store.js        # estado do progresso + eventos
    │   ├── trail.js        # regras de desbloqueio e progresso
    │   └── gameTheory.js   # melhores respostas, Nash, estratégia mista, indução reversa
    ├── ui/                 # componentes reutilizáveis
    │   ├── payoffMatrix.js # matriz 2x2/3x3 interativa
    │   ├── quiz.js         # quiz com feedback por alternativa
    │   ├── videoCard.js    # card de vídeo responsivo
    │   ├── gameTree.js     # árvore de decisão
    │   ├── blocks.js       # transforma os blocos de data/modules.js em interface
    │   ├── toast.js        # avisos de medalha
    │   └── dom.js          # utilitário para criar elementos
    ├── sims/               # uma simulação por arquivo (carregadas sob demanda)
    └── pages/              # trilha, etapa do módulo, conquistas
```

**Regra de ouro:** para mudar *conteúdo*, mexa só em `/data`. Para mudar *visual*, mexa em `assets/css/tokens.css`.

---

## Como editar o conteúdo

### 🎬 Trocar ou adicionar vídeos — `data/videos.js`

Cada vídeo tem um `youtubeId`: é o código que aparece no link do YouTube.

| Link | `youtubeId` |
|---|---|
| `https://www.youtube.com/watch?v=AltnwpraC9c` | `AltnwpraC9c` |
| `https://youtu.be/AltnwpraC9c` | `AltnwpraC9c` |
| `https://www.youtube.com/shorts/AltnwpraC9c` | `AltnwpraC9c` |

```js
modulo1: [
  {
    id: "m1-vid-2",                 // qualquer identificador único
    title: "Título que aparece no card",
    channel: "Nome do canal",
    youtubeId: "COLE_O_ID_AQUI",    // ← troque aqui
    duration: "5 min",
    language: "PT-BR",
    summary: "Uma frase sobre o vídeo."
  }
]
```

- Para adicionar um vídeo, copie um bloco `{ ... }` e cole na lista do módulo.
- Enquanto o `youtubeId` começar com `SEU_`, `COLE_`, `TODO` ou `XXX`, o card mostra “🎬 Vídeo em breve”.
- O vídeo só é carregado quando a pessoa clica na miniatura (página mais leve).
- Confira se cada vídeo continua disponível e permite incorporação; alguns canais desativam o player externo e alguns vídeos saem do ar. Um teste rápido: abra `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=ID` no navegador. Se aparecer o título do vídeo, está tudo certo; se aparecer erro, troque o vídeo.
- **Vídeo em outro idioma:** acrescente `subtitles: true` no bloco. O player já abre com a legenda em português ligada, se o vídeo tiver uma. Antes, confira no YouTube (⚙️ → Legendas) se existe legenda em português feita pelo canal, e não só a "traduzida automaticamente".

### ❓ Quizzes — `data/quizzes.js`
Cada pergunta tem `question`, `correctId` e `options` (cada uma com `id`, `text` e `feedback`). O feedback de **todas** as alternativas aparece depois da resposta, então explique por que cada uma está certa ou errada.

### 🧮 Matrizes — `data/matrices.js`
Use `payoffA`/`payoffB` (números) para o cálculo e `labelA`/`labelB` para o texto exibido. A interface **calcula sozinha** as melhores respostas e o Equilíbrio de Nash; se o campo `isNash` estiver diferente do cálculo, aparece um aviso no console do navegador (F12) — útil para revisar o conteúdo.

### 📚 Textos e etapas — `data/modules.js`
Cada etapa é uma lista de **blocos** (`lead`, `text`, `concepts`, `examples`, `callout`, `matrix`, `sim`, `case`, `videos`, `quiz`). O topo do arquivo documenta cada tipo. Use `required: true` para exigir que a atividade seja feita antes de liberar o botão “Concluir etapa”.

Exemplo — adicionar uma matriz a uma etapa existente:
```js
{ type: "matrix", id: "m3-mat-1", mode: "explore" }      // explorar livremente
{ type: "matrix", id: "m2-mat-2", mode: "findNash", required: true } // desafio: achar os equilíbrios
```

### 🎮 Simulações — `data/simulations.js`
Ajuste números (rodadas, chances da IA, payoffs, estoque do lago, carros do feirão…) e textos sem tocar no código. A lógica de cada uma está em `js/sims/`.

### 🏅 Medalhas e pontuação — `data/achievements.js`

> Os textos aceitam HTML simples (`<strong>`, `<em>`). Como são inseridos diretamente na página, use apenas conteúdo próprio e confiável.

---

## Cadastro de usuários (planilha Google)

Antes de acessar a trilha, cada pessoa preenche um cadastro: **nome, e-mail, formação, área, ocupação** (obrigatórios), **instituição, cidade/UF, como conheceu** (opcionais), aceite de novidades e o **consentimento LGPD** (obrigatório).

**Login por e-mail + código.** Quem já tem cadastro clica em **“Já tenho cadastro”**, digita o e-mail e recebe um **código de 6 dígitos** (vale 10 minutos). Não há senha. Ao entrar, o progresso salvo na conta volta: dá para começar no computador e continuar no celular. Regras de segurança: no máximo 5 tentativas por código, 1 pedido por minuto e 5 por hora para cada e-mail. Um cadastro novo com um e-mail que já existe **não sobrescreve nada**: o site leva a pessoa para o login.

Os dados vão para uma **planilha Google sua**, em duas abas criadas automaticamente:

| Aba | O que registra |
|---|---|
| **Cadastros** | **uma linha por pessoa (e-mail)**. Quando a pessoa edita os dados, a linha dela é atualizada. As colunas “Última atualização”, “Nº de envios” e “Outros IDs” mostram o histórico. |
| **Progresso** | módulo concluído, trilha concluída e o Perfil Estratégico do Desafio Final, com a pontuação |
| **Contas** | a chave de acesso de cada pessoa e o progresso salvo (JSON). É usada pelo login. Pode consultar, mas **não edite à mão**. |

### Ligar a planilha (uma vez, ~5 minutos)

1. Crie uma planilha nova no [Google Sheets](https://sheets.new) (ex.: “Trilha – Cadastros”).
2. No menu da planilha: **Extensões → Apps Script**.
3. Apague o código de exemplo e cole todo o conteúdo de [`integracoes/google-sheets/Codigo.gs`](integracoes/google-sheets/Codigo.gs). Clique em 💾 **Salvar**.
4. Clique em **Implantar → Nova implantação**. Na engrenagem ⚙️, escolha **App da Web** e configure:
   - **Executar como:** *Eu*
   - **Quem pode acessar:** *Qualquer pessoa*
5. Clique em **Implantar** e autorize com sua conta Google. Se aparecer “O Google não verificou este app”, clique em **Avançado → Acessar (não seguro)**. É o seu próprio script.
6. Copie a **URL do app da Web** (termina em `/exec`) e cole em [`data/config.js`](data/config.js):
   ```js
   endpoint: "https://script.google.com/macros/s/XXXXXXXX/exec",
   ```
7. Publique (`git add . && git commit -m "Liga cadastro" && git push`). Faça um cadastro de teste no site; a linha aparece na aba **Cadastros** em segundos.

8. **Autorize o envio dos códigos de login:** no editor do Apps Script, escolha a função `autorizarEmail` na lista do topo e clique em **▶ Executar**. Aceite a permissão “Enviar e-mail como você”. Você recebe um e-mail de teste.

> **Atualizar o script** (ex.: depois de uma melhoria no `Codigo.gs`): no Apps Script, substitua todo o código pelo novo e salve. Se a nova versão pedir uma permissão nova (como o envio de e-mails), rode `autorizarEmail` uma vez. Depois vá em **Implantar → Gerenciar implantações → ✏️ Editar → Versão: “Nova versão” → Implantar**. A URL continua a mesma, então não é preciso mexer no site.
>
> **Juntar cadastros duplicados antigos:** no editor do Apps Script, escolha a função `mesclarDuplicados` na lista do topo e clique em **▶ Executar** (uma vez só). Ela mantém uma linha por e-mail, com os dados mais recentes.

### Observações

- **Enquanto `endpoint` estiver vazio**, o cadastro funciona normalmente, mas fica só no navegador da pessoa e nada é enviado.
- Em `data/config.js` você também pode desligar o cadastro (`required: false`), desligar o registro de progresso (`trackProgress: false`), informar um e-mail de contato para pedidos de exclusão (`contactEmail`) e editar as opções das listas.
- A pessoa pode ver e editar os próprios dados na página **Conquistas → Seu cadastro**. Lá também ficam o botão **Sair** e, para quem se cadastrou antes do login existir, o botão **Confirmar e-mail**, que ativa o salvamento do progresso na conta.
- **Limite de e-mails:** uma conta Gmail comum envia cerca de **100 e-mails por dia** pelo Apps Script (Google Workspace: ~1.500). Só o login por código gasta essa cota. Cadastro, progresso e acesso normal não gastam. Se a cota acabar, o site avisa “tente novamente amanhã”, e quem já está conectado continua usando normalmente.
- Os códigos ficam guardados no servidor só como *hash*, por 10 minutos. A chave de acesso fica no navegador da pessoa e na aba **Contas**. Se você apagar a linha de alguém em **Contas**, o próximo login cria uma chave nova; o progresso salvo dessa pessoa se perde, mas o do navegador dela é reenviado.
- É um “portão leve”: como o site é estático, quem tiver conhecimento técnico consegue pular o cadastro. Para saber quem acessa, isso é suficiente. Pelo mesmo motivo, a URL do script fica visível no código, e alguém poderia enviar dados falsos para a planilha. O script limita o tamanho dos textos e neutraliza fórmulas.
- **LGPD:** o formulário pede consentimento explícito e exibe um aviso de privacidade. A **Política de Privacidade** completa fica em `#/privacidade` (link no rodapé e no cadastro; abre mesmo sem cadastro). Ela será exigida pelas lojas quando virar app. O texto fica em [`js/pages/privacy.js`](js/pages/privacy.js): ao mudar algo, atualize a data no topo do arquivo. O rodapé traz também o aviso de conteúdo educativo. Guarde a planilha com acesso restrito e atenda pedidos de exclusão quando receber.

---

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `trilha-teoria-dos-jogos`).
2. Envie os arquivos do projeto. Pelo terminal, dentro da pasta:
   ```bash
   git init
   git add .
   git commit -m "Trilha de Teoria dos Jogos"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/trilha-teoria-dos-jogos.git
   git push -u origin main
   ```
   > O `.gitignore` já impede o envio dos PDFs, `.doc`, `.pps` e rascunhos da raiz — esses arquivos de referência **não devem** ir para um site público (são pesados e podem ter direitos autorais).
3. No GitHub: **Settings → Pages → Build and deployment → Source: “Deploy from a branch”**, escolha `main` e a pasta `/ (root)`, clique em **Save**.
4. Em 1–2 minutos o site estará em `https://SEU-USUARIO.github.io/trilha-teoria-dos-jogos/`.

Todas as rotas usam `#` (ex.: `#/modulo/modulo2/3`), então funcionam no GitHub Pages sem configuração extra e sem erro 404 ao recarregar.

Para atualizar depois: edite os arquivos, `git add .`, `git commit -m "..."` e `git push`.

---

## Rumo ao app (PWA / Capacitor)

A arquitetura já separa lógica e interface:

- **`js/core/`** não usa DOM: estado, regras de desbloqueio e cálculos de Teoria dos Jogos podem ser reaproveitados em qualquer interface.
- **`js/core/storage.js`** é o único ponto que toca o `localStorage`, com interface assíncrona (`load/save/clear`). Para Capacitor, troque a implementação por `@capacitor/preferences` sem mexer no resto.
- Toda interação é por **clique/toque** (nada depende de *hover*), com áreas de toque grandes e layout responsivo.
- Já existe um `manifest.webmanifest`. Para virar PWA instalável offline, falta adicionar um *service worker* que faça cache dos arquivos.

---

## Autoria, créditos e referências

Criado por **Raimundo Casé — Economista**.


Exemplos inspirados em resultados clássicos: Dilema do Prisioneiro, pontos focais de Thomas Schelling, torneios de Robert Axelrod, governança de recursos comuns de Elinor Ostrom e estudos empíricos sobre cobranças de pênalti. Os vídeos pertencem aos seus respectivos canais e são apenas incorporados pelo player do YouTube.
