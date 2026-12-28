export const name = "Ageu Menezes";
export const role = "Software Engineer";
export const pitch =
  "Faço sites e sistemas para empresas. Se quer um site novo ou tem algo aí que ainda é feito na mão, me chama que a gente conversa.";

const greeting = "Oi, Ageu! Vi a sua página e queria conversar.";
export const whatsapp = `https://wa.me/5588981524177?text=${encodeURIComponent(greeting)}`;
export const email = "ageu@ageumenezes.dev";
export const linkedin = "https://www.linkedin.com/in/ageu-m-costa-307852197/";
export const github = "https://github.com/ageumenezesDev19";

/** The sentence of the fractal: over the window with its code, and over the mark. */
export const triangle =
  "Partes pequenas e bem definidas, somadas, formam algo grande. Um sistema é como esse fractal: por fora, cabe na palma da mão; por dentro, o potencial é ilimitado.";

/**
 * `short` is the sentence on the opening. The card goes on from there: who it is for, how each
 * part works and where on this page it can be seen. `id` is also an address: /business#integracoes.
 */
export type Area = {
  id: string;
  title: string;
  short: string;
  lead: string;
  who: string;
  includes: { name: string; how: string }[];
  /** `picture` is the project it shows, when `to` is not one. */
  examples: { to: string; label: string; note?: string; picture?: string }[];
};

export const areas: Area[] = [
  {
    id: "fazer-sites",
    title: "Sites",
    short: "Faço sites completos: responsivos, rápidos no celular, preparados para o Google, com pedido ou agendamento online e painel administrativo.",
    lead: "Sites com pedido e agendamento",
    who: "Para salão, restaurante, clínica, loja e quem mais vende ou atende com hora marcada.",
    includes: [
      { name: "Agendamento", how: "O cliente escolhe o serviço, o profissional e o dia. Só aparecem os horários que estão livres." },
      { name: "Pedido pelo site", how: "Ele monta o pedido, escolhe entrega ou retirada e acompanha o preparo pelo celular." },
      { name: "Painel da equipe", how: "A equipe acompanha os pedidos e a agenda do dia pelo painel, onde também altera preços, fotos e horários." },
      { name: "Google e WhatsApp", how: "Abre rápido no celular, é preparado para a busca e mostra foto e título quando alguém manda o link." },
    ],
    examples: [
      { to: "casa-avenca", label: "Casa Avenca" },
      { to: "sete-pratos", label: "Sete Pratos" },
      { to: "concha-cheia", label: "Concha Cheia" },
    ],
  },
  {
    id: "sistemas",
    title: "Sistemas e CRM",
    short: "Desenvolvo sistemas sob medida: clientes, estoque, pedidos e relatórios integrados, com acesso por cargo, histórico e exportação em Excel e PDF.",
    lead: "Sistemas sob medida",
    who: "Para empresa que ainda controla pedido, estoque e cliente em planilha, caderno ou WhatsApp.",
    includes: [
      { name: "Pedidos", how: "A equipe registra os pedidos pelo celular e acompanha cada etapa até a aprovação." },
      { name: "Estoque", how: "Cada pedido aprovado atualiza o estoque, com registro de entradas, saídas e transferências." },
      { name: "Relatórios", how: "Crio os relatórios que a empresa precisa acompanhar, com filtros por período e exportação em Excel ou PDF." },
      { name: "Clientes", how: "A equipe consulta o histórico de pedidos e o valor gasto por cada cliente." },
    ],
    examples: [
      { to: "crm", label: "CRM", note: "Mais de 15 usuários" },
      { to: "casa-avenca", label: "Casa Avenca", note: "Agenda e equipe" },
      { to: "sete-pratos", label: "Sete Pratos", note: "Reservas e pedidos" },
      { to: "concha-cheia", label: "Concha Cheia", note: "Pedidos e cozinha" },
    ],
  },
  {
    id: "aplicativos",
    title: "Aplicativos",
    short: "Crio aplicativos para celular e computador, alinhados à operação da sua empresa, com opção de uso offline e dados salvos na nuvem ou no próprio aparelho.",
    lead: "Aplicativos para computador e celular",
    who: "Para empresa que precisa de uma ferramenta própria, para a equipe ou para os clientes.",
    includes: [
      { name: "Feito para a sua empresa", how: "Cada aplicativo é feito para uma tarefa da empresa, como conferir o estoque, registrar uma entrega ou fechar um cálculo." },
      { name: "Computador e celular", how: "Funciona no navegador do computador e do celular. Se fizer sentido, crio também a versão nativa para Windows, macOS, Android ou iOS." },
      { name: "Funciona offline", how: "Se a internet cair, o aplicativo continua abrindo e salvando o trabalho." },
      { name: "Onde ficam os dados", how: "Os dados podem ficar no próprio aparelho ou na nuvem, com backup nas duas opções." },
    ],
    examples: [
      { to: "exacta", label: "Exacta", note: "Cálculo de valores exatos" },
      { to: "cortex", label: "Cortex", note: "Busca com IA em textos, fotos e arquivos" },
    ],
  },
  {
    id: "integracoes",
    title: "Integrações",
    short: "Conecto por API as ferramentas que a sua empresa já usa, como WhatsApp, meios de pagamento e planilhas, sem você precisar trocar de sistema.",
    lead: "Integração entre as ferramentas da empresa",
    who: "Para quem copia a mesma informação de um programa para o outro.",
    includes: [
      { name: "WhatsApp", how: "O cliente recebe no WhatsApp a confirmação do pedido, o lembrete do horário e o aviso de retirada." },
      { name: "Pagamento", how: "O cliente paga com Pix ou cartão no próprio pedido, que é atualizado quando o pagamento é confirmado." },
      { name: "Planilhas", how: "O sistema importa as planilhas da empresa e exporta os relatórios em Excel." },
      { name: "Outros sistemas", how: "Se o seu programa de vendas, de nota ou de entrega tiver API, dá para ligar os dois." },
    ],
    examples: [{ to: "crm", label: "CRM de estoque e pedidos", note: "Lê e gera planilhas" }],
  },
  {
    id: "seguranca",
    title: "Dados e segurança",
    short: "Cuido da segurança em cada camada: login protegido, 2FA, acesso por perfil, pedidos e pagamentos seguros, backup, LGPD e revisão contra falhas.",
    lead: "Proteção dos dados da empresa",
    who: "Faz parte de todo projeto que guarda cadastro, pedido ou pagamento.",
    includes: [
      { name: "Login", how: "Limito as tentativas de acesso, guardo as senhas protegidas no banco e ofereço 2FA como opção." },
      { name: "Acesso por perfil", how: "Cada funcionário acessa as telas do seu cargo, e a gerência altera esse acesso quando ele muda de função." },
      { name: "Pedidos e pagamentos", how: "Preço e pagamento são conferidos no servidor, então ninguém altera o valor pelo navegador." },
      { name: "Backup e LGPD", how: "Faço cópia automática dos dados, guardo o mínimo necessário e reviso as falhas antes de publicar." },
    ],
    examples: [{ to: "por-dentro", label: "CRM de estoque e pedidos", note: "Acesso por cargo", picture: "crm" }],
  },
  {
    id: "automacao",
    title: "Automação e IA",
    short: "Automatizo tarefas repetitivas e integro IA ao atendimento e à administração: busca em documentos, leitura de texto em fotos e respostas com fontes validadas pela empresa.",
    lead: "IA com os dados da sua empresa",
    who: "Para tarefa repetida, documento espalhado e pergunta que chega igual todo dia.",
    includes: [
      { name: "Perguntas e respostas", how: "A pessoa pergunta em português e recebe a resposta com o documento de onde ela saiu." },
      { name: "Busca em fotos", how: "O texto de cupons, notas e prints também aparece na busca." },
      { name: "Tarefas automáticas", how: "Automatizo a soma de pedidos, vendas e estoque, com as divergências marcadas para conferência." },
      { name: "Limite da IA", how: "A IA responde com base nos documentos da empresa e avisa quando não encontra a informação. Todo o histórico de respostas fica guardado para a administração conferir." },
    ],
    examples: [{ to: "cortex", label: "Cortex", note: "Busca com IA em textos, fotos e arquivos" }],
  },
];

/** Beside the title: what the three letters stand for. A phone only has room for the meaning. */
export const crm = { name: "Customer Relationship Management", meaning: "Gestão do relacionamento com o cliente" };

/** Under the screens, so nobody takes them for the ones of a client. */
export const sample = "Telas de exemplo. O sistema de cada cliente fica em sigilo.";

/** The confidential system as a workflow, never whose it is. `calls` name the button that leads to each next step. */
export const layers = [
  {
    title: "Pedidos",
    lead: "Registro e aprovação",
    calls: ["Ver o histórico", "Ver o rascunho", "Ver a aprovação"],
    steps: [
      "A equipe registra o pedido pelo celular.",
      "O histórico mostra a quantidade do pedido anterior.",
      "O rascunho fica salvo se o envio for interrompido.",
      "A gerência confere as quantidades e aprova.",
    ],
  },
  {
    title: "Estoque",
    lead: "Controle por depósito",
    calls: ["Ver a saída", "Ver a transferência", "Ver o registro"],
    steps: [
      "Cada depósito pode ter o saldo separado por produto.",
      "As quantidades aprovadas saem do estoque.",
      "A equipe pode ter a capacidade de transferir produtos entre depósitos diferentes.",
      "Cada movimentação é registrada com data e motivo.",
    ],
  },
  {
    title: "Relatórios",
    lead: "Dados reunidos para consulta",
    calls: ["Ver os filtros", "Ver as divergências", "Ver o arquivo"],
    steps: [
      "Pedidos, vendas e estoque alimentam os relatórios.",
      "Os filtros mudam o período e a ordem de agrupamento das informações.",
      "As divergências aparecem destacadas.",
      "O arquivo pode ser gerado em Excel e PDF, ou passado direto para a impressão.",
    ],
  },
  {
    title: "Acesso",
    lead: "Permissões por cargo",
    calls: ["Ver as permissões", "Ver os bloqueios", "Ver a mudança de cargo"],
    steps: [
      "Cada funcionário tem o próprio usuário e senha.",
      "O cargo define o que pode ser visto e alterado.",
      "As áreas sem permissão ficam bloqueadas.",
      "Se ocorrer uma mudança, a gerência pode alterar o cargo e atualizar as permissões.",
    ],
  },
  {
    title: "Testes",
    lead: "Metodologia de testes",
    calls: ["Ver os tipos de teste", "Ver o teste com robô", "Ver a publicação"],
    steps: [
      "Durante o desenvolvimento de qualquer projeto, cada atualização é testada antes de ir ao ar.",
      "Cada tipo de teste verifica uma parte: cálculos, telas, segurança e uso.",
      "O robô é um desses testes e usa o sistema como uma pessoa. No CRM, montei mais de 30 testes automatizados.",
      "A atualização é publicada quando todos os testes passam.",
    ],
  },
];

export const about = [
  "Sou programador freelancer. Vim do audiovisual e depois migrei para a programação, juntando o código com o lado visual de que eu já gostava.",
  "Hoje me dedico a aprimorar, de forma contínua, os meus conhecimentos e as entregas para os meus clientes. É o caso do sistema de uma empresa de varejo, em que conduzo o desenvolvimento junto com um dev back-end, do planejamento à implementação, para que a equipe possa acompanhar e entregar os produtos toda semana para várias redes e mais de 30 lojas.",
  "Também tive a oportunidade de atuar dentro de algumas lojas e conhecer a rotina delas de perto. Lá, tarefas manuais que levavam uma hora e meia passaram a levar meia hora com um programa que eu fiz.",
  "Gosto desse trabalho mão na massa, de ver o problema de perto e resolver. E em qualquer projeto, você fala direto comigo, da primeira conversa à entrega.",
];

export const facts = [
  { label: "Atendo", value: "Brasil todo, 100% remoto" },
  { label: "Idiomas", value: "Português e inglês" },
  { label: "Fora do trabalho", value: "Filmes, jogos, música, sci-fi e natureza" },
];

/** Told by the mark: each stretch of the way divides the triangle once more. */
export const path = [
  {
    when: "2021",
    title: "Trybe",
    text: "Formação intensiva em desenvolvimento web.",
    focus: "Fundamentos",
    skills: ["HTML", "CSS", "JavaScript", "Git e GitHub", "Unix e Bash", "Testes unitários"],
  },
  {
    when: "2022",
    title: "Primeiros clientes",
    text: "Sites e sistemas como freelancer.",
    focus: "Front-end",
    skills: ["React", "TypeScript", "Sass", "Layout responsivo", "Consumo de APIs", "Testes com Jest"],
  },
  {
    when: "2024",
    title: "Rocketseat",
    text: "Cursos de React, Next.js e Node.js, com 11 certificados.",
    focus: "Full-stack",
    skills: ["Next.js", "Node.js", "APIs REST", "PostgreSQL", "Prisma", "DDD"],
  },
  {
    when: "2026",
    title: "CRM no varejo",
    text: "Estoque e pedidos, com mais de 15 pessoas usando todo dia.",
    focus: "Arquitetura e IA",
    skills: ["Contratos de API", "TDD e Playwright", "LLMs e RAG", "Busca híbrida", "Avaliação de LLMs", "Python"],
  },
  {
    when: "Hoje",
    title: "Produtos próprios",
    text: "Exacta e Cortex, do desenho à publicação.",
    focus: "Cybersecurity & cloud",
    skills: ["OWASP Top 10", "Pentest", "Controle de acesso", "AWS e IAM", "Docker e CI/CD", "Vercel e Supabase"],
  },
];

export const closing =
  "Primeiro a gente conversa sobre como o trabalho é feito hoje e o que precisa melhorar. Depois eu te apresento três opções, com o valor e o prazo de cada uma, para escolher a que fizer mais sentido.";
/** The line right above the button. */
export const invite = "Me chama e vamos conversar. Respondo em até um dia útil.";
