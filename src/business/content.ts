export const name = "Ageu Menezes";
export const role = "Software Engineer";
export const pitch =
  "Faço sites e sistemas para empresas. Se tem algo aí que ainda é feito na mão, me chama que a gente conversa.";

const greeting = "Oi, Ageu! Vi a sua página e queria conversar sobre um projeto.";
export const whatsapp = `https://wa.me/5588981524177?text=${encodeURIComponent(greeting)}`;
export const email = "ageu@ageumenezes.dev";
export const linkedin = "https://www.linkedin.com/in/ageu-m-costa-307852197/";

/** `short` is the sentence on the opening; `brief` is the line under the window in the card. */
export type Area = { title: string; short: string; brief: string; tools: string };

export const areas: Area[] = [
  {
    title: "Sites",
    short: "Seu cliente abre no celular, acha o que quer e já te chama.",
    brief: "Seu cliente acha o que quer e te chama.",
    tools: "React, Next.js, TypeScript",
  },
  {
    title: "Sistemas e CRM",
    short: "Clientes, estoque, pedidos e relatórios num lugar só, sem planilha espalhada.",
    brief: "Clientes, estoque e pedidos num lugar só.",
    tools: "Node.js, planilhas e PDF",
  },
  {
    title: "Aplicativos",
    short: "Um aplicativo no celular ou no computador, feito para a rotina da sua equipe.",
    brief: "No celular ou no computador da equipe.",
    tools: "React Native, Tauri",
  },
  {
    title: "Integrações",
    short: "Você digita uma vez só, e os sistemas que já usa trocam a informação entre si.",
    brief: "Você digita uma vez só.",
    tools: "APIs REST",
  },
  {
    title: "Dados e segurança",
    short: "Os dados do negócio ficam organizados, e cada pessoa vê só o que é dela.",
    brief: "Cada pessoa vê só o que é dela.",
    tools: "PostgreSQL, Supabase",
  },
  {
    title: "Automação e IA",
    short: "A tarefa repetida roda sozinha, e você acha a resposta dentro dos seus documentos.",
    brief: "A tarefa repetida roda sozinha.",
    tools: "Busca em documentos, LLMs",
  },
];

/** Beside the title: what the three letters stand for. A phone only has room for the meaning. */
export const crm = { name: "Customer Relationship Management", meaning: "Gestão do relacionamento com o cliente" };

/** The confidential system as a workflow, never whose it is. `calls` name the button that leads to each next step. */
export const layers = [
  {
    title: "Pedidos",
    lead: "Da loja até a aprovação",
    calls: ["Ver a sugestão", "Ver o rascunho", "Ver a aprovação"],
    steps: [
      "Na loja, a pessoa conta o que tem na prateleira e preenche pelo celular.",
      "O sistema mostra o último pedido e já sugere quanto pedir de cada produto.",
      "Fechou sem querer? O rascunho continua lá, do ponto em que parou.",
      "A equipe recebe, ajusta a quantidade se precisar e aprova.",
    ],
  },
  {
    title: "Estoque",
    lead: "Cada entrada e cada saída",
    calls: ["Ver o pedido dar baixa", "Ver a transferência", "Ver o histórico"],
    steps: [
      "Cada depósito tem o seu saldo, produto por produto.",
      "O pedido aprovado já desconta do depósito escolhido.",
      "Faltou num e sobrou no outro? A transferência é feita na mesma tela.",
      "Entrada, saída e transferência ficam no histórico, com data.",
    ],
  },
  {
    title: "Relatórios",
    lead: "Os números já vêm somados",
    calls: ["Ver os filtros", "Ver o que não bate", "Ver o arquivo pronto"],
    steps: [
      "O sistema junta sozinho os pedidos, as vendas e o estoque.",
      "Você escolhe o período e como quer ver: por loja ou por produto.",
      "O que não bate aparece marcado, para alguém conferir.",
      "Sai em Excel ou PDF, pronto para imprimir ou mandar.",
    ],
  },
  {
    title: "Acesso",
    lead: "Cada cargo abre a sua parte",
    calls: ["Ver o que ela abre", "Ver o que fica fechado", "Ver a troca de cargo"],
    steps: [
      "Cada pessoa entra com o próprio usuário e senha.",
      "O cargo diz quais telas ela abre e o que ela pode mudar.",
      "O que não é do cargo dela fica fechado.",
      "Mudou de função? A gerência troca o cargo e o acesso muda junto.",
    ],
  },
  {
    title: "Testes",
    lead: "Um robô usando o sistema",
    calls: ["Ver o pedido de teste", "Ver quando dá erro", "Ver o resultado"],
    steps: [
      "Ele abre o sistema no navegador e entra com uma conta.",
      "Faz um pedido, aprova e confere se o estoque baixou.",
      "Se algo dá errado, guarda a foto da tela com o erro.",
      "No fim, apaga o que criou. Montei mais de 30 testes assim.",
    ],
  },
];

export const about = [
  "Sou programador freelancer. Vim do audiovisual e depois migrei para a programação, juntando o código com o lado visual de que eu já gostava.",
  "Hoje me dedico a aprimorar, de forma contínua, os meus conhecimentos e as entregas para os meus clientes. É o caso do sistema de uma empresa de varejo, que desenvolvo e mantenho do planejamento à implementação, para que a equipe possa acompanhar e entregar os produtos toda semana para várias redes e mais de 30 lojas.",
  "Também tive a oportunidade de atuar dentro de algumas lojas e conhecer a rotina delas de perto. Lá, tarefas manuais que levavam uma hora e meia passaram a levar meia hora com um programa que eu fiz.",
  "Gosto desse trabalho mão na massa, de ver o problema de perto e resolver. E em qualquer projeto, você fala direto comigo, da primeira conversa à entrega.",
];

export const facts = [
  { label: "Atendo", value: "Brasil todo, 100% remoto" },
  { label: "Idiomas", value: "Português e inglês" },
  { label: "Fora do trabalho", value: "Filmes, jogos e ficção científica" },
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
    text: "Estoque e pedidos, com 15 pessoas usando todo dia.",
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

export const closing = "Eu te mando a proposta com o valor fechado, você testa cada etapa e ainda tem 30 dias de garantia.";
