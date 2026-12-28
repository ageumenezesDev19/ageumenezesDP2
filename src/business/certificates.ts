export type Certificate = {
  /** Also its pictures: certificados/id.webp, and id-mini.webp for the row. */
  id: string;
  name: string;
  school: string;
  /** Where whoever issued it confirms it. */
  check: string;
  /** Standing up, unlike the others. */
  upright?: boolean;
};

const rocketseat = (id: string, name: string, code: string): Certificate => ({
  id,
  name,
  school: "Rocketseat",
  check: `https://app.rocketseat.com.br/certificates/${code}`,
});

/** The ones that look different come first: those of the same school are all alike. */
export const certificates: Certificate[] = [
  { id: "ingles", name: "Inglês C2", school: "EF SET", check: "https://cert.efset.org/SX7Km7", upright: true },
  { id: "laravel", name: "Laravel, 71 horas", school: "Udemy", check: "https://ude.my/UC-7db6bc3c-e5e5-48b7-8906-ba729e5edae9" },
  rocketseat("react-50h", "React, 50 horas", "e112b51a-2095-4bed-88e3-fae1968c7d1f"),
  { id: "trybe", name: "Fundamentos da web", school: "Trybe", check: "https://www.credential.net/b94dcdea-0ce4-4d09-9f81-30ff1a2f5bc2" },
  rocketseat("front-e-back", "Front-end e back-end", "3edf6d14-80b2-43f4-80ac-fbc8b914d3c5"),
  rocketseat("node", "Node.js", "db707fea-8be4-4f4c-99d7-cc8db1c377a1"),
  rocketseat("next-avancado", "Next.js avançado", "ed97e7df-1b3f-4093-a446-54ee248ad05f"),
  rocketseat("http", "HTTP e performance", "3130aae6-a644-4008-832d-4b5e286b1789"),
  rocketseat("devops", "Cultura DevOps", "70597075-77ff-45cd-8e90-87b1b8b4b635"),
  rocketseat("design-system", "Design system", "2c851f04-fb90-4e39-8a2b-73846866cdfa"),
  rocketseat("ddd", "DDD no Node.js", "588aee1f-e0bd-4bde-b7fc-8c74f654ea47"),
  rocketseat("next", "Next.js", "efc27c9f-d0a2-42c3-8ef0-bb15b9d57714"),
  rocketseat("hooks", "Hooks do React", "c1b73d6a-e6d6-4338-81dc-fe78390e8743"),
  rocketseat("react", "React", "3f1adae6-8a84-4cd4-b37c-9842cae73693"),
];
