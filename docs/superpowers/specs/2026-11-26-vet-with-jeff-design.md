# Vet with Jeff: design do site

Data: 2026-11-26. Status: aguardando aprovação.

## Intenção

Site de uma página para o médico veterinário Jeff (anestesiologia veterinária), feito como se fosse lançado após a formatura e o registro no CRMV (previsão do usuário: 2028). Serve como vitrine e canal de captação: o visitante entende em segundos quem é o Jeff, vê provas de competência técnica e chama no WhatsApp.

**Por quê:** o Jeff chega à formatura com identidade visual e site prontos. A anestesia é um nicho, e um site com foco claro nela diferencia ele de um "veterinário genérico".

## Público (suposição, a confirmar)

- Principal: cirurgiões e clínicas de Natal e região que querem um anestesista de confiança.
- Secundário: tutores.

## Objetivo, não-objetivos, anti-objetivos

**Objetivos**
- Um objetivo único: o visitante chamar no WhatsApp (botão e formulário curto que abre o WhatsApp com a mensagem pronta).
- Transmitir precisão técnica (TIVA, TCI) com calor humano.
- Carregar rápido e aparecer em buscas locais ("anestesista veterinário Natal").

**Não-objetivos (por enquanto)**
- Blog, loja, ebook, área de cursos, login, painel, agendamento online.
- Múltiplas páginas. Tudo em uma página com âncoras.

**Anti-objetivos (seria fracasso mesmo funcionando)**
- Cara de template de clínica, com pata, cachorro sorrindo de banco de imagem e azul genérico.
- Animação que trava no celular ou atrapalha a leitura.
- Prometer o que o CRMV não permite em publicidade.

## Referências visuais (vistas no navegador)

- Rafael Fraga: títulos enormes em caixa alta com acento em serifa itálica, barra de progresso de scroll, faixa que atravessa a frase ao rolar, cursor circular, formulário já na primeira tela.
- Enrico Deiana: tipografia gigante de revista como visual, itálico misturado com negrito pesado.
- Adham Dannaway: ideia de conceito pessoal no hero.
- Decisão do usuário: layout "A" (letra gigante), fundo branco, texto preto, verde como destaque.

## Direção visual

- Base branca (#FFFFFF), texto #0E0E0E.
- Verde: #14532D (principal), #E4EFE6 (fundo suave), #86C79A (detalhes e sublinhado). Os valores vêm do mockup aprovado e podem ser afinados no build.
- Tipografia: Instrument Serif (títulos, com itálico verde nas palavras-chave) e Manrope (texto). Autohospedadas, sem pedir fonte ao Google em runtime.
- ~~O verde do retrato vira bloco de cor da página.~~ Substituído em 2026-11-26 (ver "Decisões do usuário"): o cartão do hero passa a usar a foto de procedimento, sem o retrato de fundo verde.
- A logo (mancha preta, pata branca, fonte manuscrita) fica no topo e no rodapé. Preciso de versão SVG ou PNG com fundo transparente.

## Estrutura da página

1. Topo fixo: logo, âncoras (Sobre, Anestesia, Como trabalho, Dúvidas), botão WhatsApp.
2. Hero: etiqueta, título "Anestesia segura do começo ao fim" (provisório), subtítulo, botões, retrato em cartão com etiqueta flutuante "TIVA · TCI", nome e CRMV.
3. Faixa verde de provas: TIVA, LAAV, TCI (números e siglas que contam ao entrar na tela).
4. Frase de impacto em letra gigante que desliza ao rolar (inspirada no Rafael).
5. Como trabalho: quatro passos numerados (avaliação, protocolo, procedimento, recuperação).
6. Precisão: foto das bombas TCI com um mostrador que "sobe" de 0 até 3,70 ug/ml.
7. Sobre o Jeff: formação, ligas, cursos (TIVAVET, RCP, fluidoterapia, urgência) e a história de bombeiro que também programa.
8. Dúvidas (FAQ) e contato final: botão e formulário curto.
9. Rodapé: contatos, CRMV, redes.

O conteúdo de texto é provisório e será escrito em português do Brasil durante o plano.

## Animação (decisão do usuário: marcante)

- Rolagem suave, barra de progresso verde no topo.
- Hero: título entra linha por linha, "segura" ganha sublinhado que se desenha, retrato com leve parallax.
- Faixa de provas: contagem ao entrar.
- Frase gigante: palavras deslizam com o scroll.
- Passos: linha verde se desenha e os números entram em sequência.
- Bombas: mostrador estilo monitor contando até a dose.
- Desktop: cursor circular e botões magnéticos.
- Regras: só `transform` e `opacity`. Respeitar `prefers-reduced-motion` (desliga tudo e deixa o conteúdo visível). Sem cursor personalizado em tela de toque. O conteúdo precisa estar legível sem JavaScript.

## Abordagens consideradas

- **A) Astro, página estática.** Escolhida pelo usuário. Páginas prontas, rápidas, boas para busca local. Aceita GSAP e animações normalmente.
- B) React + Vite: mais familiar, pior para busca e carregamento inicial.
- C) Next.js: resolve a busca, mas é pesado demais para uma página.

Stack decidida pelo builder dentro da escolha A: Astro, TypeScript, GSAP com ScrollTrigger, Lenis para a rolagem suave, CSS com variáveis para os tokens.

## Decisões do usuário

- Começar do zero. A pasta foi esvaziada e só o `.git` ficou.
- Astro, claro com preto e verde, layout A, animações marcantes.
- Fotos e retrato podem ser usados como se o Jeff já fosse formado.
- Fotos (decisão do usuário, 2026-11-26, após a primeira versão): a primeira foto do site (cartão do hero) passa a ser a foto de procedimento `WhatsApp Image 2026-11-26 at 10.17.10.jpeg` (equipe sob o foco cirúrgico, paciente coberto pelo campo, sem animal visível), no lugar do retrato de jaleco. Nas fotos das bombas deve aparecer a bomba **TCI**, e **não o animal**: recorte da `BOMBA 2.jpeg` só com a bomba em modo TCI na seção Precisão, e a `BOMBA.jpeg` (pilha de bombas, sem animal) na seção Sobre. A tela da bomba mostra o nome do fármaco ("Propofol 1%") e "dogs": o usuário decide se mantém.
- Nome no site: **Vet with Jeff** (marca), no hero e na logo. Nada de "Dr. Jefferson Lima".
- Logo: a `LOGO.jpeg` da pasta de imagens (mancha preta, pata branca, fonte manuscrita). Usar exatamente ela. O builder gera uma versão PNG/SVG com fundo transparente a partir do JPEG (1024 px); se a vetorização ficar serrilhada, pede um arquivo melhor.
- Autorização dos colegas e supervisores que aparecem nas fotos: feita. As fotos de procedimento (pasta "Depende do CFMV CRMV") podem entrar. Resta verificar com o CRMV-RN o que a publicidade permite mostrar.
- Telefone (84) 9 9413-9093 e e-mail vetwithjeff@gmail.com.br do currículo: confirmados.
- Hospedagem: o código será enviado para o GitHub da conta vetwithjeff. Publicar via GitHub Pages com GitHub Actions. O remote atual (CodesbyJeff) será trocado pelo usuário.

## Minhas suposições (marcadas como calls minhas)

- Cidade-alvo: Natal e região (vem do currículo: UNP e Natal Pet Center).
- WhatsApp e e-mail: usar os do currículo, (84) 9 9413-9093 e vetwithjeff@gmail.com.br, a confirmar.
- Formulário sem backend: monta a mensagem e abre o `wa.me`.
- Cursor personalizado e botões magnéticos só em desktop.
- Na seção Sobre, o nome completo vem do currículo ("Jefferson Luis P. de Lima Filho"), a confirmar.

## Pendências do usuário

1. Número do CRMV (campo em branco no rodapé até sair) e regras de publicidade do CRMV-RN a verificar.
2. Atualizar o currículo (ainda diz conclusão em 2028).

Resolvidas: nome do site, logo, autorização das fotos, telefone, e-mail, domínio e fotos das bombas.

## Domínio e fotos (decisões finais)

- **Domínio:** `vetwithjeff.github.io`, na raiz. O repositório precisa se chamar `vetwithjeff.github.io` na conta vetwithjeff. Astro: `site: "https://vetwithjeff.github.io"`, sem `base`. Se o repositório tiver outro nome, o `base` muda (suposição minha de que o usuário confirmou esse endereço).
- **Fotos das bombas:** as que o usuário tem são as atuais (`BOMBA.jpeg`, `BOMBA 2.jpeg`, de 900 a 1200 px). Não há originais melhores. Uso em tamanho pequeno ou médio (cartões e a seção Precisão), nunca em tela cheia. Nada de ampliar além do tamanho nativo.

## Fica a critério do builder

Estrutura de componentes, workflow do GitHub Actions para o Pages, textos finais, texto alternativo das imagens, otimização de imagens, teste em celular e acessibilidade (contraste, foco visível, teclado).
