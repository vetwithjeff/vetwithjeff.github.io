# Vet with Jeff Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar o site de uma página "Vet with Jeff" (anestesiologia veterinária), claro com preto e verde, com animações de scroll marcantes, em `https://vetwithjeff.github.io`.

**Architecture:** Astro gera HTML estático (todo o conteúdo legível sem JavaScript). Os textos e constantes ficam em `src/content/site.ts`. Funções puras testáveis ficam em `src/lib/`. As animações são scripts TypeScript em `src/scripts/` (GSAP + ScrollTrigger + Lenis) que só *melhoram* o HTML já visível, e ficam desligadas com `prefers-reduced-motion`.

**Tech Stack:** Astro, TypeScript, GSAP (ScrollTrigger), Lenis, CSS com variáveis, Vitest (unidade), Playwright (e2e), sharp (imagens), GitHub Actions + GitHub Pages. Node 20+ (suposição minha: o spec não fixa versão).

**Spec:** `docs/superpowers/specs/2026-11-26-vet-with-jeff-design.md`

## Global Constraints

- Idioma do site: português do Brasil. Cidade-alvo: Natal e região.
- Nome/marca: **Vet with Jeff**. Nada de "Dr. Jefferson Lima". Na seção Sobre: "Jefferson Luis P. de Lima Filho" (a confirmar).
- Cores: branco `#FFFFFF`, texto `#0E0E0E`, verde `#14532D`, verde suave `#E4EFE6`, verde de detalhe `#86C79A`.
- Fontes: Instrument Serif (títulos, itálico verde nas palavras-chave) e Manrope (texto). Autohospedadas via `@fontsource`, sem chamada ao Google em runtime.
- Logo: usar exatamente `LOGO.jpeg` (arquivo original da logo, fornecido pelo dono), gerando PNG com fundo transparente. Sem redesenhar.
- Contato: telefone (84) 9 9413-9093 (`5584994139093` no `wa.me`), e-mail `vetwithjeff@gmail.com.br`. Objetivo único: WhatsApp.
- Domínio: `site: "https://vetwithjeff.github.io"`, sem `base`. Repositório da conta vetwithjeff deve se chamar `vetwithjeff.github.io`.
- CRMV: número ainda não existe. Sem número, a linha do CRMV não aparece (nunca imprimir "null" ou vazio).
- Animação: só `transform` e `opacity`; respeitar `prefers-reduced-motion`; sem cursor personalizado em tela de toque; conteúdo legível sem JavaScript.
- Fotos: as de bomba têm 900 a 1200 px; usar em tamanho pequeno ou médio, nunca em tela cheia nem acima do tamanho nativo. Fotos de procedimento (pasta "Depende do CFMV CRMV") autorizadas pelo usuário.
- Não-objetivos: blog, loja, ebook, login, agendamento, múltiplas páginas.
- Textos finais são provisórios (copy dos mockups); ficam todos em `src/content/site.ts`.
- Não fazer push, nem trocar o remote (o usuário faz).

## Review Focus

1. **JavaScript desligado:** todas as seções e o texto aparecem (nada fica com `opacity: 0` sem script). Teste na Task 6.
2. **`prefers-reduced-motion`:** sem animação, e os contadores mostram o valor final (3,70; siglas completas). Teste na Task 6.
3. **Formulário do WhatsApp com entrada estranha:** nome vazio, acento, `&`, `#`, texto longo. A URL precisa ficar válida e a mensagem completa. Teste na Task 2.
4. **CRMV nulo:** o rodapé não mostra "null"/"undefined". Teste na Task 5.
5. **Tela de 320 px:** sem rolagem horizontal (etiqueta flutuante do hero e faixa verde). Teste na Task 9.

---

## File Structure

```
package.json, astro.config.mjs, tsconfig.json, vitest.config.ts, playwright.config.ts, .gitignore
scripts/make-logo.mjs                 gera public/logo.png transparente a partir do JPEG
src/content/site.ts                   constantes e copy (única fonte dos textos)
src/lib/whatsapp.ts                   buildWhatsAppUrl
src/lib/format.ts                     formatDose
src/styles/tokens.css, global.css     variáveis e base
src/layouts/Base.astro                head, SEO, JSON-LD, fontes
src/components/                       Header, Hero, Proof, Statement, Process, Precision, About, Faq, Contact, Footer (.astro)
src/pages/index.astro                 monta as seções
src/assets/                           fotos otimizadas por astro:assets
src/scripts/motion.ts                 init geral (Lenis, GSAP, gate de movimento)
src/scripts/animations/*.ts           uma animação por arquivo
tests/unit/*.test.ts, tests/e2e/*.spec.ts
.github/workflows/deploy.yml
```

---

### Task 1: Base do projeto, tokens e layout

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/pages/index.astro`, `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces: `Base.astro` com props `{ title: string; description: string }` e `<slot />`; classes/variáveis CSS dos tokens: `--ink`, `--green-900`, `--green-100`, `--green-300`, `--white`, `--font-serif`, `--font-sans`.

- [ ] **Step 1: Escrever o teste e2e de fumaça** em `tests/e2e/smoke.spec.ts`: abre `/`, espera `document.title` contendo "Vet with Jeff", um `<h1>` visível e `html[lang="pt-BR"]`.
- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test tests/e2e/smoke.spec.ts` → FAIL (sem projeto/servidor).
- [ ] **Step 3: Criar o projeto Astro** (TypeScript estrito) na pasta atual, preservando `.git` e `docs/`. Instalar `gsap`, `lenis`, `@fontsource/instrument-serif`, `@fontsource/manrope`, `sharp`, e dev `vitest`, `@playwright/test`. `astro.config.mjs` com `site: "https://vetwithjeff.github.io"`. Playwright inicia `npm run preview` na `webServer`. `.gitignore` inclui `node_modules`, `dist`, `.astro`, `.superpowers`.
- [ ] **Step 4: Implementar `tokens.css`** com os valores exatos das Global Constraints e `Base.astro` (fontes importadas, `lang="pt-BR"`, meta viewport, `<title>`/description por props).
- [ ] **Step 5: Rodar** `npm run build && npx playwright test` → PASS.
- [ ] **Step 6: Commit** na branch `feat/site-v1` (`git checkout -b feat/site-v1` antes): `feat: scaffold astro, tokens e layout base`.

---

### Task 2: Conteúdo e funções puras (WhatsApp, dose)

**Files:**
- Create: `src/content/site.ts`, `src/lib/whatsapp.ts`, `src/lib/format.ts`
- Test: `tests/unit/whatsapp.test.ts`, `tests/unit/format.test.ts`

**Interfaces:**
- Produces: `site` (objeto `as const`) com `brand`, `phoneE164: "5584994139093"`, `email`, `city`, `crmv: string | null` (valor `null`), `url`, e os textos de cada seção; `buildWhatsAppUrl(input: { name?: string; caseType?: string; message?: string }): string`; `formatDose(value: number): string`.

- [ ] **Step 1: Escrever os testes.**
  - `whatsapp.test.ts`: (a) `buildWhatsAppUrl({})` começa com `https://wa.me/5584994139093?text=` e o texto decodificado não está vazio (mensagem padrão); (b) `{ name: "Ana & Cia #1", caseType: "Cirurgia" }` → `decodeURIComponent` do `text` contém `Ana & Cia #1` e `Cirurgia`, e a URL não contém `&` nem `#` crus depois de `?text=`; (c) nome com acentos ("José Lúcio") sobrevive ao ida e volta; (d) `message` de 2000 caracteres não é cortada.
  - `format.test.ts`: `formatDose(3.7) === "3,70"`, `formatDose(0) === "0,00"`, `formatDose(12.345) === "12,35"`.
- [ ] **Step 2: Rodar** `npx vitest run` → FAIL (módulos inexistentes).
- [ ] **Step 3: Implementar** `buildWhatsAppUrl` com `encodeURIComponent` e uma mensagem padrão em pt-BR quando faltar nome; `formatDose` com `toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })`. Preencher `site.ts` com os textos provisórios dos mockups e `crmv: null`.
- [ ] **Step 4: Rodar** `npx vitest run` → PASS.
- [ ] **Step 5: Commit:** `feat: conteudo do site e funcoes de whatsapp e dose`.

---

### Task 3: Logo e fotos

**Files:**
- Create: `scripts/make-logo.mjs`, `public/logo.png`, `src/assets/foto-jeff.png`, `src/assets/bomba-1.jpeg`, `src/assets/bomba-2.jpeg`
- Test: `tests/unit/logo.test.ts`

**Interfaces:**
- Produces: `public/logo.png` (fundo transparente, mancha preta + pata e texto brancos preservados); assets importáveis por `astro:assets`.

- [ ] **Step 1: Escrever o teste** `logo.test.ts` com `sharp`: o pixel (0,0) de `public/logo.png` tem alpha 0 e o pixel central da mancha preta tem alpha 255 e RGB < 40.
- [ ] **Step 2: Rodar** → FAIL (arquivo não existe).
- [ ] **Step 3: Implementar `scripts/make-logo.mjs`** que lê `LOGO.jpeg` (arquivo original da logo, fornecido pelo dono) (caminho como argumento de linha de comando), torna o branco do fundo externo transparente (limiar por flood-fill a partir das bordas, sem apagar o branco da pata e do texto, que ficam dentro da mancha) e grava `public/logo.png`. Se a borda ficar serrilhada, anotar e pedir arquivo melhor ao usuário.
- [ ] **Step 4: Copiar as fotos** `FOTO.png`, `BOMBA.jpeg`, `BOMBA 2.jpeg` da pasta de imagens para `src/assets/` com os nomes acima.
- [ ] **Step 5: Rodar** `node scripts/make-logo.mjs "<caminho do LOGO.jpeg>"` e `npx vitest run` → PASS; abrir o PNG e conferir visualmente sobre fundo branco e verde.
- [ ] **Step 6: Commit:** `feat: logo transparente e fotos`.

---

### Task 4: Header, Hero e formulário de contato

**Files:**
- Create: `src/components/Header.astro`, `src/components/Hero.astro`, `src/components/Contact.astro`, `src/scripts/contact-form.ts`
- Modify: `src/pages/index.astro`
- Test: `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: `site`, `buildWhatsAppUrl` (Task 2), logo e foto (Task 3), `Base.astro` (Task 1).
- Produces: âncoras `#sobre`, `#anestesia`, `#como-trabalho`, `#duvidas`, `#contato`; atributos `data-reveal` (blocos), `data-hero-line` (cada linha do título), `data-hero-underline` (sublinhado de "segura"), `data-parallax` (retrato), `data-badge` (etiqueta flutuante). `contact-form.ts` liga o `<form id="contact-form">` ao `wa.me`.

- [ ] **Step 1: Escrever o teste e2e** `hero.spec.ts`: o `<h1>` contém "segura"; o link do botão principal tem `href` que começa com `https://wa.me/5584994139093`; preencher nome "Ana & Cia", escolher "Cirurgia" e submeter chama `window.open` (interceptado) com URL cujo `text` decodificado contém "Ana & Cia"; os links do menu levam às âncoras existentes.
- [ ] **Step 2: Rodar** → FAIL.
- [ ] **Step 3: Implementar** Header (logo, âncoras, botão WhatsApp), Hero (layout A do mockup aprovado: etiqueta, título com `<em>` verde em "segura", subtítulo, dois botões, retrato em cartão com etiqueta "TIVA · TCI"; bloco do CRMV só quando `site.crmv` existir) e Contact (formulário curto: nome, tipo de caso, mensagem opcional; fica sempre com um link `wa.me` normal como alternativa sem JS).
- [ ] **Step 4: Rodar** `npx playwright test tests/e2e/hero.spec.ts` → PASS.
- [ ] **Step 5: Commit:** `feat: header, hero e contato via whatsapp`.

---

### Task 5: Seções de conteúdo, SEO e rodapé

**Files:**
- Create: `src/components/Proof.astro`, `Statement.astro`, `Process.astro`, `Precision.astro`, `About.astro`, `Faq.astro`, `Footer.astro`
- Modify: `src/pages/index.astro`, `src/layouts/Base.astro` (JSON-LD, canonical, Open Graph)
- Test: `tests/e2e/sections.spec.ts`

**Interfaces:**
- Consumes: `site` (Task 2), assets (Task 3), âncoras da Task 4.
- Produces: atributos de animação: `data-count` + `data-count-final="…"` (Proof), `data-statement-word` (Statement), `data-step`, `data-step-line` (Process), `data-dose` com `data-dose-target="3.7"` (Precision), `data-reveal` (demais blocos).

- [ ] **Step 1: Escrever o teste e2e** `sections.spec.ts`: existem as seções com ids `sobre`, `anestesia`, `como-trabalho`, `duvidas`, `contato`; Process tem 4 passos numerados; FAQ tem pelo menos 5 perguntas abríveis por teclado (`<details>`); o texto "null" e "undefined" não aparece em `document.body.innerText`; com `site.crmv === null` não existe a palavra "CRMV" no rodapé; `<script type="application/ld+json">` é JSON válido com `@type` "VeterinaryCare" e o telefone; o canonical é `https://vetwithjeff.github.io/`.
- [ ] **Step 2: Rodar** → FAIL.
- [ ] **Step 3: Implementar as sete seções** conforme a estrutura do spec (faixa verde TIVA/LAAV/TCI; frase gigante; 4 passos; Precisão com a foto da bomba e o mostrador "3,70 ug/ml" já em texto final; Sobre com formação, ligas, cursos TIVAVET/RCP/fluidoterapia/urgência e a história de bombeiro que também programa; FAQ com perguntas de cirurgiões e tutores; rodapé com contatos). Todo texto vem de `site.ts`. No Footer, o CRMV é condicional.
- [ ] **Step 4: Rodar** `npm run build && npx playwright test` → PASS.
- [ ] **Step 5: Commit:** `feat: secoes de conteudo, seo e rodape`.

---

### Task 6: Base de movimento (rolagem suave, progresso, gates)

**Files:**
- Create: `src/scripts/motion.ts`, `src/scripts/animations/progress.ts`, `src/scripts/animations/reveal.ts`
- Modify: `src/layouts/Base.astro` (carregar `motion.ts`; classe `js` no `<html>` só quando o script roda), `src/styles/global.css`
- Test: `tests/unit/motion.test.ts`, `tests/e2e/motion.spec.ts`

**Interfaces:**
- Produces: `shouldAnimate(win: { matchMedia: (q: string) => { matches: boolean } }): boolean` (false com `prefers-reduced-motion: reduce`); `isCoarsePointer(win): boolean`; `initMotion(): void`. CSS: o estado inicial oculto de `[data-reveal]` só vale sob `html.js`, nunca sem a classe.

- [ ] **Step 1: Escrever os testes.** Unidade: `shouldAnimate` retorna `false` quando `matchMedia("(prefers-reduced-motion: reduce)").matches` é `true` e `true` caso contrário; `isCoarsePointer` idem para `(pointer: coarse)`. E2e: (a) com JavaScript desligado (`javaScriptEnabled: false`) todo `[data-reveal]` tem `opacity` 1 e o texto do h1 está visível; (b) com `reducedMotion: "reduce"` não existe a barra de progresso animada, todo `[data-reveal]` está visível e os elementos `data-count`/`data-dose` já mostram o valor final; (c) em modo normal a barra `#progress` existe e a largura muda ao rolar.
- [ ] **Step 2: Rodar** → FAIL.
- [ ] **Step 3: Implementar** `shouldAnimate`/`isCoarsePointer`; `initMotion` só liga Lenis, ScrollTrigger e as animações se `shouldAnimate` for verdadeiro; `progress.ts` desenha a barra verde de 3 px no topo ligada ao scroll; `reveal.ts` faz fade/subida de `[data-reveal]`. Adicionar a classe `js` ao `<html>` somente em `initMotion` quando animando.
- [ ] **Step 4: Rodar** `npx vitest run && npx playwright test tests/e2e/motion.spec.ts` → PASS.
- [ ] **Step 5: Commit:** `feat: base de movimento com gates de acessibilidade`.

---

### Task 7: Animações das seções

**Files:**
- Create: `src/scripts/animations/hero.ts`, `counters.ts`, `statement.ts`, `process.ts`, `dose.ts`, `cursor.ts`, `magnetic.ts`
- Modify: `src/scripts/motion.ts` (registrar cada uma)
- Test: `tests/e2e/animations.spec.ts`

**Interfaces:**
- Consumes: `formatDose` (Task 2), `shouldAnimate`/`isCoarsePointer`/`initMotion` (Task 6), os atributos `data-*` das Tasks 4 e 5.
- Produces: cada módulo exporta `init(): void`.

- [ ] **Step 1: Escrever o teste e2e** `animations.spec.ts` (modo normal, desktop): (a) após rolar até a faixa de provas, o texto de `[data-count]` termina igual a `data-count-final`; (b) após rolar até Precisão, `[data-dose]` termina em "3,70" (formato `formatDose`); (c) o sublinhado do hero termina com largura total; (d) existe `#cursor` em desktop e **não existe** com `isMobile: true`/`hasTouch: true`; (e) nenhuma animação usa propriedades que não sejam `transform`/`opacity` (inspeciona `gsap` via `window.__motionLog`, preenchido só em modo de teste).
- [ ] **Step 2: Rodar** → FAIL.
- [ ] **Step 3: Implementar as sete animações** conforme o spec: título do hero entra linha por linha e o sublinhado se desenha, retrato com parallax leve; contagem ao entrar na faixa de provas; palavras da frase gigante deslizam com o scroll (`scrub`); linha verde e números dos passos em sequência; mostrador de dose de 0 até `data-dose-target` formatado com `formatDose`; cursor circular e botões magnéticos só quando `!isCoarsePointer`.
- [ ] **Step 4: Rodar** `npx playwright test tests/e2e/animations.spec.ts` → PASS; conferir visualmente em desktop e celular (emulado), 60 fps sem engasgo na rolagem.
- [ ] **Step 5: Commit:** `feat: animacoes de rolagem das secoes`.

---

### Task 8: Deploy no GitHub Pages

**Files:**
- Create: `.github/workflows/deploy.yml`, `README.md`

**Interfaces:**
- Produces: workflow que roda em push na `main`: `npm ci`, `npm run build`, `vitest`, publica `dist/` no Pages.

- [ ] **Step 1: Escrever o workflow** usando `actions/checkout`, `actions/setup-node` (Node 20), `actions/upload-pages-artifact` e `actions/deploy-pages`, com permissões `pages: write` e `id-token: write`; roda `npx vitest run` antes do build.
- [ ] **Step 2: Escrever o README** (pt-BR): como rodar, testar, gerar a logo, e as instruções para o usuário: criar o repositório `vetwithjeff.github.io` na conta vetwithjeff, trocar o remote, ativar Pages com "GitHub Actions".
- [ ] **Step 3: Verificar** `npm run build` e conferir que `dist/index.html` tem `https://vetwithjeff.github.io/` no canonical e que nenhum caminho de asset começa com `/vet-with-jeff` (sem `base`).
- [ ] **Step 4: Commit:** `chore: deploy no github pages`. (Sem push: o usuário faz.)

---

### Task 9: QA final

**Files:**
- Create: `tests/e2e/responsive.spec.ts`, `tests/e2e/a11y.spec.ts`

- [ ] **Step 1: Escrever os testes e2e.** `responsive.spec.ts`: em viewports 320, 375, 768 e 1440 de largura, `document.documentElement.scrollWidth <= window.innerWidth` (sem rolagem horizontal) e o botão principal do hero é visível sem rolar. `a11y.spec.ts`: todas as imagens têm `alt` (decorativas com `alt=""`), há exatamente um `<h1>`, o foco por Tab passa pelo menu, botão do hero e itens do FAQ com contorno visível, e o contraste texto/fundo dos botões verdes é ≥ 4,5:1 (calculado a partir dos tokens).
- [ ] **Step 2: Rodar** `npx playwright test` → ajustar o que falhar até PASS.
- [ ] **Step 3: Rodar Lighthouse** (mobile) na página de preview e anotar: desempenho, acessibilidade, SEO. Meta (suposição minha): ≥ 90 / ≥ 95 / ≥ 95. Se desempenho ficar abaixo, reduzir peso das fotos e do JS das animações.
- [ ] **Step 4: Commit:** `test: qa responsivo e acessibilidade`.

---

## Self-Review

- **Cobertura do spec:** estrutura de 9 blocos (Tasks 4–5), tokens/fontes (1), logo (3), animações listadas (6–7), WhatsApp e formulário sem backend (2, 4), SEO local/JSON-LD (5), GitHub Pages (8), CRMV condicional (5), reduced-motion/toque/sem-JS (6–7), mobile (9). Pendências do usuário (CRMV, currículo) não são tarefas de código.
- **Consistência de nomes:** `buildWhatsAppUrl`, `formatDose`, `shouldAnimate`, `isCoarsePointer`, `initMotion` e os atributos `data-*` são definidos antes de serem consumidos.
- **Proporção:** o plano descreve decisões, assinaturas e testes; corpos de função e CSS ficam com o implementador.
- **Lacuna conhecida:** a vetorização da logo depende da qualidade do JPEG; a Task 3 registra o plano B (pedir arquivo melhor).
