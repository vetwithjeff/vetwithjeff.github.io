# Vet with Jeff

Site de uma página (Astro, estático) da Vet with Jeff. O texto do site fica em `src/content/site.ts`.

## Rodar

```bash
npm install
npm run dev
```

## Testes

```bash
npm test                          # unitários (vitest)
npx playwright install chromium   # uma vez
npm run test:e2e                  # ponta a ponta (playwright)
```

O `test:e2e` sempre faz o build e serve o `dist/` na porta dedicada 4399 (nunca reaproveita o `npm run dev` da 4321).

## Build

```bash
npm run build     # gera dist/
npm run preview   # serve o dist/ localmente
```

## Regenerar a logo

```bash
node scripts/make-logo.mjs "<caminho do LOGO.jpeg>"
```

Isso recria `public/logo.png` (usado pelos testes e pelo JSON-LD) e a cópia `src/assets/logo.png` (processada pelo `astro:assets` no cabeçalho e no rodapé).

## Ícones (favicon e apple-touch-icon)

```bash
node scripts/make-icons.mjs
```

Gera `public/favicon-32.png` (32 px) e `public/apple-touch-icon.png` (180 px, fundo branco) a partir de `public/logo.png`.

## Recorte da foto da bomba TCI

```bash
node scripts/make-crops.mjs "<caminho do BOMBA 2.jpeg original>"
```

Recorta só o visor, o teclado e a seringa da bomba TCI (sem o animal, sem a barra de alerta "Falha AC" e sem o rótulo do fármaco no topo do visor) e grava `src/assets/bomba-tci.jpeg`. A foto original não fica no repositório.

## CRMV

Quando o número do CRMV sair, preencha `site.crmv` em `src/content/site.ts`. A linha aparece sozinha no hero e no rodapé.

Enquanto `site.crmv` for `null`, a página leva `<meta name="robots" content="noindex, nofollow">` e os buscadores não a indexam. Para liberar a indexação, remova o noindex preenchendo `site.crmv`: a tag some sozinha no próximo build.

## Publicar (passos do dono do site)

O repositório precisa ser **público** para usar o GitHub Pages de graça.

1. Crie o repositório no GitHub com o nome exatamente `vetwithjeff.github.io`, na conta `vetwithjeff`, como público.
2. **Antes do primeiro push**, vá em Settings → Pages e escolha "GitHub Actions" como Source. Sem isso o primeiro deploy falha.
3. Troque o remote local: o `origin` atual ainda aponta para o repositório antigo (CodesbyJeff).
   ```bash
   git remote set-url origin https://github.com/vetwithjeff/vetwithjeff.github.io.git
   ```
4. Envie o trabalho para a branch `main` do GitHub. Como o trabalho está em outra branch local (por exemplo `feat/site-v1`) e não existe `main` local, use `<branch-atual>:main` (descubra o nome com `git branch --show-current`):
   ```bash
   git push -u origin <branch-atual>:main
   ```

A cada push em `main` (ou `master`) o workflow `.github/workflows/deploy.yml` roda os testes unitários e os de ponta a ponta (Playwright), faz o build e publica `dist/`. O site fica em https://vetwithjeff.github.io/.
