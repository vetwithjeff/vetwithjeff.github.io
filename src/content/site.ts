// Textos provisorios em pt-BR; o dono vai refinar.
export const site = {
  brand: "Vet with Jeff",
  phoneE164: "5584994139093",
  phoneDisplay: "(84) 9 9413-9093",
  email: "vetwithjeff@gmail.com.br",
  city: "Natal e região",
  url: "https://vetwithjeff.github.io",
  crmv: null as string | null,
  crmvLabel: "CRMV-RN",
  // Redes sociais do rodape: {label, href}. Vazio = nada e renderizado.
  social: [] as { label: string; href: string }[],
  title: "Vet with Jeff | Anestesia veterinária em Natal e região",
  description:
    "Anestesia veterinária em Natal e região: anestesia total intravenosa para cirurgiões e clínicas.",
  logoAlt: "Vet with Jeff",
  headerCta: "WhatsApp",
  navLabel: "Principal",
  nav: [
    { label: "Sobre", href: "#sobre" },
    { label: "Anestesia", href: "#anestesia" },
    { label: "Como trabalho", href: "#como-trabalho" },
    { label: "Dúvidas", href: "#duvidas" },
  ],
  hero: {
    chip: "Anestesia veterinária · Natal e região",
    titleLines: ["Anestesia", "segura do", "começo ao fim."],
    accentWord: "segura",
    subtitle:
      "Anestesia individualizada para cães e gatos, com monitoração contínua e acompanhamento até a recuperação.",
    primaryCta: "Chamar no WhatsApp",
    secondaryCta: "Como funciona",
    badge: "TIVA · TCI",
    badgeNote: "bombas de infusão e monitorização",
    imageAlt: "Equipe veterinária durante um procedimento cirúrgico, sob o foco cirúrgico",
  },
  proofLabel: "Formação e foco",
  proof: [
    { label: "TIVA", caption: "Curso de anestesia total intravenosa" },
    { label: "LAAV", caption: "Liga acadêmica de anestesiologia veterinária" },
    { label: "TCI", caption: "Infusão alvo-controlada" },
  ],
  statement:
    "Cada paciente tem o seu próprio ritmo, e a anestesia precisa acompanhá-lo.",
  process: {
    title: "Como eu trabalho",
    steps: [
      { title: "Avaliação", text: "Conheço o histórico, examino o paciente e avalio o risco anestésico antes de qualquer decisão." },
      { title: "Protocolo", text: "Monto o plano anestésico sob medida, da medicação pré-anestésica à indução, e combino tudo com o cirurgião." },
      { title: "Procedimento", text: "Acompanho os sinais vitais e o plano anestésico o tempo todo, para manter o paciente nem superficial, nem profundo demais." },
      { title: "Recuperação", text: "Acompanho o despertar e o controle da dor durante a recuperação anestésica." },
    ],
  },
  precision: {
    label: "Precisão",
    title: "Precisão que se vê",
    intro:
      "TIVA é a anestesia total intravenosa: o paciente é mantido anestesiado apenas com fármacos aplicados na veia, por bombas de infusão, sem gás anestésico.",
    compare: [
      {
        title: "Infusão manual",
        text: "Eu defino a dose. A concentração do fármaco no sangue é uma consequência, e quem ajusta as taxas ao longo do procedimento sou eu.",
      },
      {
        title: "Infusão alvo-controlada (TCI)",
        text: "Eu defino a concentração-alvo e a bomba calcula as variações de dose para mantê-la, com base em um modelo farmacocinético.",
      },
    ],
    compareNote:
      "Cada modo tem indicações e limites, como o peso e a idade do paciente. A escolha é feita caso a caso, depois da avaliação pré-anestésica.",
    doseCaption: "Exemplo de concentração-alvo exibida no visor da bomba (µg/mL).",
    doseTarget: 3.7,
    doseUnit: "µg/mL",
    imageAlt: "Bomba de infusão em modo TCI (infusão alvo-controlada) exibindo a concentração-alvo",
  },
  about: {
    label: "Sobre",
    coursesTitle: "Cursos e atualização",
    leaguesTitle: "Ligas acadêmicas",
    educationTitle: "Formação e estágio",
    imageAlt: "Bombas de infusão empilhadas usadas na anestesia intravenosa",
    fullName: "Jefferson Luis P. de Lima Filho",
    role: "Médico-veterinário · Anestesia veterinária",
    paragraphs: [
      "Sou médico-veterinário com foco em anestesia e atendo clínicas e cirurgiões em Natal e região. O que me move é a anestesia intravenosa: planejar o protocolo junto com o cirurgião, acompanhar o paciente do início ao fim do procedimento e cuidar do despertar.",
      "Estudei Medicina Veterinária na Universidade Potiguar (UNP). Pelo caminho, participei das Ligas Acadêmicas de Anestesiologia Veterinária e de Clínica, Cirurgia e Anestesiologia de Grandes Animais, fiz estágio em clínica de pequenos animais e estudei a anestesia total intravenosa no curso TIVAVET.",
      "Antes e ao lado da veterinária, sou bombeiro militar no Corpo de Bombeiros do Rio Grande do Norte: comecei como guarda-vidas, no Grupamento de Busca e Salvamento Aquático, e hoje trabalho como desenvolvedor no setor de tecnologia da corporação. A rotina de emergência e o trabalho com sistemas me deixaram atento a protocolo, conferência e detalhe, o mesmo cuidado que levo para a sala cirúrgica.",
    ],
    courses: [
      "Anestesia total intravenosa — TIVAVET (2025)",
      "RCP, diretrizes 2024 — Uninassau (2025)",
      "Fluidoterapia em cães e gatos (2024)",
      "Urgência e emergência na rotina clínica de cães e gatos (2024)",
    ],
    leagues: [
      "LAAV — Liga Acadêmica de Anestesiologia Veterinária",
      "LACCAGA — Liga Acadêmica de Clínica, Cirurgia e Anestesiologia de Grandes Animais",
    ],
    education: [
      "Medicina Veterinária — Universidade Potiguar (UNP)",
      "Estágio em clínica de pequenos animais — Natal Pet Center (100 h, 2024)",
    ],
  },
  faqTitle: "Dúvidas frequentes",
  faq: [
    {
      q: "Você atende em clínicas e hospitais?",
      a: "Sim. Posso acompanhar o procedimento na estrutura da sua clínica. Fale comigo para combinarmos os detalhes.",
    },
    {
      q: "Como agendo a anestesia para uma cirurgia?",
      a: "Chame no WhatsApp com o tipo de procedimento e a data prevista. Respondo para alinharmos a avaliação.",
    },
    {
      q: "Preciso de exames antes?",
      a: "Depende do paciente e do procedimento. Na avaliação eu indico o que for necessário.",
    },
    {
      q: "Quanto tempo de jejum o pet precisa?",
      a: "O tempo de jejum é definido na avaliação, conforme espécie, idade e condição clínica.",
    },
    {
      q: "Pets idosos ou com doenças podem ser anestesiados?",
      a: "Toda anestesia envolve riscos. Na avaliação pré-anestésica eu identifico esses riscos e ajusto o protocolo a eles.",
    },
    {
      q: "Como é a recuperação?",
      a: "Acompanho o despertar e o controle da dor durante a recuperação anestésica.",
    },
    {
      q: "O que é TIVA?",
      a: "Anestesia total intravenosa: a anestesia é mantida só com fármacos aplicados na veia, por bombas de infusão. É uma das técnicas possíveis; a escolha depende do paciente e do procedimento.",
    },
    {
      q: "O que é TCI e quando ela não se aplica?",
      a: "Infusão alvo-controlada: eu defino a concentração-alvo do fármaco e a bomba calcula as variações de dose por um modelo farmacocinético. Há limites, como peso e idade do paciente, então nem todo caso se beneficia dela.",
    },
  ],
  contact: {
    title: "Vamos conversar sobre o seu caso",
    subtitle: "Conte um pouco e eu respondo pelo WhatsApp.",
    nameLabel: "Seu nome",
    caseTypeLabel: "Tipo de caso",
    caseTypePlaceholder: "Selecione",
    caseTypes: ["Cirurgia", "Procedimento ambulatorial", "Outro"],
    messageLabel: "Mensagem (opcional)",
    submitLabel: "Enviar pelo WhatsApp",
    directLabel: "Ou chame direto",
  },
} as const satisfies Record<string, unknown>;

export type SiteContent = typeof site;
