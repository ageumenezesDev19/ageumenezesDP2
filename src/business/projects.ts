export type Project = {
  /** Also the address: /business#id opens the page on it. */
  id: string;
  title: string;
  /** What fits on its button on a phone, when the title does not. */
  short?: string;
  text: string;
  group: "sistema" | "site";
  /** The first frame of the video, or a still. 16:10, like the frame it goes in. */
  poster: string;
  /** Silent loop. */
  video?: string;
  /** The same film staged for a phone, 6:5. */
  tall?: { poster: string; video: string };
  link?: string;
  /** Under a film that is not of the real thing. */
  sample?: string;
  /** Made to be tried out, not for a client: the page says so beside the link. */
  demo?: boolean;
};

/** The page draws whatever is here: adding, removing or reordering needs no other change. */
export const projects: Project[] = [
  {
    id: "crm",
    title: "CRM de estoque e pedidos",
    short: "CRM",
    text: "Sistema que mais de 15 funcionários de uma empresa de varejo usam todo dia para abastecer mais de 30 lojas por semana. Otimizei a tela de pedidos para o celular, e o tempo de preenchimento de cada pedido caiu pela metade.",
    group: "sistema",
    poster: "/business/projetos/crm.webp",
    video: "/business/projetos/crm.mp4",
    tall: { poster: "/business/projetos/crm-cel.webp", video: "/business/projetos/crm-cel.mp4" },
    sample: "Vídeo de demonstração. O sistema real fica em sigilo.",
  },
  {
    id: "exacta",
    title: "Exacta",
    text: "Aplicativo para fechar valores exatos. O usuário informa o total, e o Exacta mostra quais produtos do estoque usar e a quantidade de cada um.",
    group: "sistema",
    poster: "/business/projetos/exacta.webp",
    video: "/business/projetos/exacta.mp4",
    tall: { poster: "/business/projetos/exacta-cel.webp", video: "/business/projetos/exacta-cel.mp4" },
  },
  {
    id: "cortex",
    title: "Cortex",
    text: "Busca com IA para computador. O usuário pergunta, e o Cortex responde mostrando a fonte dos dados, mesmo que seja uma foto ou um print.",
    group: "sistema",
    poster: "/business/projetos/cortex.webp",
    video: "/business/projetos/cortex.mp4",
    tall: { poster: "/business/projetos/cortex-cel.webp", video: "/business/projetos/cortex-cel.mp4" },
  },
  {
    id: "casa-avenca",
    title: "Casa Avenca",
    text: "Para salão de beleza. A cliente marca o horário sozinha, e ele já aparece na agenda da equipe.",
    group: "site",
    poster: "/business/projetos/casa-avenca.webp",
    video: "/business/projetos/casa-avenca.mp4",
    tall: { poster: "/business/projetos/casa-avenca-cel.webp", video: "/business/projetos/casa-avenca-cel.mp4" },
    link: "https://casa-avenca.vercel.app",
    demo: true,
  },
  {
    id: "sete-pratos",
    title: "Sete Pratos",
    text: "Para restaurante com prato do dia. O cliente pede ou reserva a mesa, e a cozinha acompanha tudo no painel.",
    group: "site",
    poster: "/business/projetos/sete-pratos.webp",
    video: "/business/projetos/sete-pratos.mp4",
    tall: { poster: "/business/projetos/sete-pratos-cel.webp", video: "/business/projetos/sete-pratos-cel.mp4" },
    link: "https://restaurante-sete-pratos.vercel.app",
    demo: true,
  },
  {
    id: "concha-cheia",
    title: "Concha Cheia",
    text: "Para buffet e marmita. O cliente monta a marmita do jeito dele, e a cozinha confere item por item.",
    group: "site",
    poster: "/business/projetos/concha-cheia.webp",
    video: "/business/projetos/concha-cheia.mp4",
    tall: { poster: "/business/projetos/concha-cheia-cel.webp", video: "/business/projetos/concha-cheia-cel.mp4" },
    link: "https://restaurante-concha-cheia.vercel.app",
    demo: true,
  },
];
