/* Dor crônica — PCDT (Portaria Conjunta SAES/SAPS/SECTICS nº 1, de 22/08/2024) e orientações da SESAB/BA.
   Fonte: https://www.ba.gov.br/saude/publicacoes/patologia/dor-cronica */
import { pedidos as pedAlz } from "../alzheimer/dados.js";

export const LINK_SESAB = "https://www.ba.gov.br/saude/publicacoes/patologia/dor-cronica";
export const PORTARIA = "Portaria Conjunta SAES/SAPS/SECTICS nº 1, de 22 de agosto de 2024";

export const cids = [
  { cod: "R52.1", desc: "Dor crônica intratável" },
  { cod: "R52.2", desc: "Outra dor crônica" },
];

/* "lme" é o texto exato da lista do LME 2026 */
export const apresentacoes = {
  gbp300: { fam: "gbp", nome: "Gabapentina 300 mg", un: "cápsula", grupo: "2", lme: "Gabapentina 300 mg (cápsula)" },
  cod30: { fam: "cod", nome: "Codeína 30 mg", un: "comprimido", grupo: "2", receita30: true, lme: "Codeína 30 mg (comprimido)" },
  cod60: { fam: "cod", nome: "Codeína 60 mg", un: "comprimido", grupo: "2", receita30: true, lme: "Codeína 60 mg (comprimido)" },
  mor10: { fam: "mor", nome: "Morfina 10 mg", un: "comprimido", grupo: "2", receita30: true, lme: "Morfina 10 mg (comprimido)" },
  morlc30: { fam: "mor", nome: "Morfina de liberação controlada 30 mg", un: "cápsula", grupo: "2", receita30: true, lme: "Morfina de liberação controlada 30 mg (cápsula)" },
  met5: { fam: "met", nome: "Metadona 5 mg", un: "comprimido", grupo: "2", receita30: true, lme: "Metadona 5 mg (comprimido)" },
  met10: { fam: "met", nome: "Metadona 10 mg", un: "comprimido", grupo: "2", receita30: true, lme: "Metadona 10 mg (comprimido)" },
};

export const familias = {
  gbp: { nome: "Gabapentina", opioide: false, receita: "Receita de Controle Especial (C1), em 2 vias",
    indicacao: "Adjuvante, principalmente na dor neuropática. Adultos: até 900 mg 3 vezes ao dia (máximo de 3.600 mg/dia), com titulação; reduzir a dose se depuração de creatinina < 79 mL/min." },
  cod: { nome: "Codeína", opioide: true, receita: "Notificação de Receita A (amarela) + receita, 1 medicamento por notificação, até 30 dias",
    indicacao: "Opioide fraco (2º degrau, dor moderada). Adultos: 30 a 60 mg 3 a 4 vezes ao dia (máximo de 360 mg/dia); idosos: iniciar com 15 mg de 4/4 h." },
  mor: { nome: "Morfina", opioide: true, receita: "Notificação de Receita A (amarela) + receita, 1 medicamento por notificação, até 30 dias",
    indicacao: "Opioide forte (3º degrau, dor intensa). Iniciar com liberação imediata, 5 a 30 mg de 4/4 h; a de liberação controlada (30 a 100 mg de 12/12 h) só após definir a dose ideal." },
  met: { nome: "Metadona", opioide: true, receita: "Notificação de Receita A (amarela) + receita, 1 medicamento por notificação, até 30 dias",
    indicacao: "Opioide forte (3º degrau). Adultos: 2,5 a 10 mg de 6/6, 8/8 ou 12/12 h (máximo de 40 mg/dia). Conversão de morfina para metadona (1:5 a 1:12) só por profissional experiente." },
};

const m6 = (v) => Array(6).fill(v);

/* esquemas prontos (editáveis). Opioides: a Notificação A cobre no máximo 30 dias por receita */
export const esquemas = [
  { id: "gbp-tit", fam: "gbp", nome: "Gabapentina — titulação até 300 mg 8/8 h", itens: [
    { ap: "gbp300", pos: "1ª semana: 1 cápsula à noite. 2ª semana: 1 cápsula de 12/12 horas. A partir da 3ª semana: 1 cápsula de 8/8 horas, uso contínuo.", meses: [62, 90, 90, 90, 90, 90] },
  ] },
  ...[[1, 90], [2, 180], [3, 270]].map(([n, q]) => ({ id: `gbp${n}`, fam: "gbp", nome: `Gabapentina ${n * 300} mg 8/8 h`, itens: [
    { ap: "gbp300", pos: `Tomar ${n === 1 ? "1 cápsula" : `${n} cápsulas`} por via oral de 8/8 horas, uso contínuo.`, meses: m6(q) },
  ] })),
  { id: "cod30-6", fam: "cod", nome: "Codeína 30 mg 6/6 h", itens: [
    { ap: "cod30", pos: "Tomar 1 comprimido por via oral de 6/6 horas.", meses: m6(120) },
  ] },
  { id: "cod60-6", fam: "cod", nome: "Codeína 60 mg 6/6 h", itens: [
    { ap: "cod60", pos: "Tomar 1 comprimido por via oral de 6/6 horas.", meses: m6(120) },
  ] },
  { id: "mor10-4", fam: "mor", nome: "Morfina 10 mg 4/4 h", itens: [
    { ap: "mor10", pos: "Tomar 1 comprimido por via oral de 4/4 horas.", meses: m6(180) },
  ] },
  { id: "mor5-4", fam: "mor", nome: "Morfina 5 mg (½ comp.) 4/4 h — idosos", itens: [
    { ap: "mor10", pos: "Tomar ½ comprimido (5 mg) por via oral de 4/4 horas.", meses: m6(90) },
  ] },
  { id: "morlc30", fam: "mor", nome: "Morfina LC 30 mg 12/12 h", itens: [
    { ap: "morlc30", pos: "Tomar 1 cápsula por via oral de 12/12 horas, sem abrir ou mastigar.", meses: m6(60) },
  ] },
  { id: "met5-12", fam: "met", nome: "Metadona 5 mg 12/12 h", itens: [
    { ap: "met5", pos: "Tomar 1 comprimido por via oral de 12/12 horas.", meses: m6(60) },
  ] },
  { id: "met5-8", fam: "met", nome: "Metadona 5 mg 8/8 h", itens: [
    { ap: "met5", pos: "Tomar 1 comprimido por via oral de 8/8 horas.", meses: m6(90) },
  ] },
  { id: "met10-12", fam: "met", nome: "Metadona 10 mg 12/12 h", itens: [
    { ap: "met10", pos: "Tomar 1 comprimido por via oral de 12/12 horas.", meses: m6(60) },
  ] },
  { id: "met10-8", fam: "met", nome: "Metadona 10 mg 8/8 h", itens: [
    { ap: "met10", pos: "Tomar 1 comprimido por via oral de 8/8 horas.", meses: m6(90) },
  ] },
];

/* associações não permitidas pela SESAB */
export const associacoesProibidas = [["mor", "met"], ["cod", "mor"], ["cod", "met"]];

/* exames de monitoramento anual (não há exame laboratorial obrigatório na abertura) */
const PED = ["hemo", "ureia", "creat", "tgo", "tgp", "na", "k"];
export const pedidos = [
  ...pedAlz.filter((p) => PED.includes(p.id)).map((p) => ({ ...p, ref: p.id })),
  { id: "ct", nome: "Dosagem de colesterol total", cod: "0202010295", ref: "lip", grupo: "lab" },
  { id: "hdl", nome: "Dosagem de colesterol HDL", cod: "0202010279", ref: "lip", grupo: "lab" },
  { id: "ldl", nome: "Dosagem de colesterol LDL", cod: "0202010287", ref: "lip", grupo: "lab" },
  { id: "tg", nome: "Dosagem de triglicerídeos", cod: "0202010678", ref: "lip", grupo: "lab" },
];

/* ---------- formulário de acesso (SESAB, atualizado 2025) ---------- */
export const tiposDor = [
  ["nociceptiva", "Dor nociceptiva"], ["neuropatica", "Dor neuropática"], ["nociplastica", "Dor nociplástica"],
  ["mista", "Dor mista"], ["oncologica", "Dor oncológica"], ["oa", "Osteoartrite"],
];
/* LANSS/DN4 obrigatório para nociplástica, nociceptiva, neuropática e oncológica */
export const exigeLanssDn4 = ["nociceptiva", "neuropatica", "nociplastica", "oncologica"];
export const degraus = [["leve", "Dor leve"], ["moderada", "Dor moderada"], ["forte", "Dor de forte intensidade"]];

/* 2.0 terapias prévias por tipo de dor (o formulário pede dose e tempo de uso de cada uma) */
export const terapiasPrevias = {
  nociceptiva: { titulo: "2.1 Dor nociceptiva", itens: ["Ibuprofeno", "Paracetamol", "Codeína", "Morfina", "Metadona"] },
  neuropatica: { titulo: "2.2 Dor neuropática", itens: ["Gabapentina", "Carbamazepina", "Antidepressivos tricíclicos (ADT)", "Inibidores seletivos de recaptação de serotonina e norepinefrina (ISRSN)", "Codeína", "Morfina"] },
  nociplastica: { titulo: "2.3 Dor nociplástica", itens: ["Amitriptilina", "Nortriptilina", "Paracetamol", "Codeína", "Benzodiazepínicos"] },
  mista: { titulo: "2.4 Dor mista", itens: [] },
  oncologica: { titulo: "2.5 Dor oncológica", itens: ["Dipirona", "Paracetamol", "Ácido acetil salicílico", "Ibuprofeno", "Codeína", "Morfina", "Metadona"] },
};

/* ---------- escalas (formulário, páginas 3 a 6) ---------- */
export const descritores = ["Nenhuma dor", "Dor leve", "Dor moderada", "Dor forte", "Pior dor"];

export const lanss = [
  { id: 1, parte: "A", txt: "A sua dor se parece com uma sensação estranha e desagradável na pele? Palavras como “agulhadas”, “choques elétricos” e “formigamento” são as que melhor descrevem estas sensações.",
    nao: "NÃO – Minha dor não se parece com isso", sim: "SIM – Eu tenho este tipo de sensação com frequência", pts: 5 },
  { id: 2, parte: "A", txt: "A sua dor faz com que a cor da pele dolorida mude de cor? Palavras como “manchada” ou “avermelhada ou rosada” descrevem a aparência da sua pele.",
    nao: "NÃO – Minha dor não afeta a cor da minha pele", sim: "SIM – Eu percebi que a dor faz com que minha pele mude de cor", pts: 5 },
  { id: 3, parte: "A", txt: "A sua dor faz com que a pele afetada fique sensível ao toque? [A ocorrência de] Sensações desagradáveis ou dolorosas ao toque leve ou mesmo ao toque da roupa ao vestir-se descrevem esta sensibilidade anormal.",
    nao: "NÃO – Minha dor não faz com que minha pele fique mais sensível", sim: "SIM – Minha pele é mais sensível ao toque nesta área", pts: 3 },
  { id: 4, parte: "A", txt: "A sua dor inicia de repente ou em crises, sem nenhuma razão aparente, quando você está parado, sem fazer nenhum movimento? Palavras como “choques elétricos”, “dor em pontada” ou “dor explosiva” descrevem estas sensações.",
    nao: "NÃO – Minha dor não se comporta desta forma", sim: "SIM – Eu tenho estas sensações com muita frequência", pts: 2 },
  { id: 5, parte: "A", txt: "A sua dor faz com que a temperatura da sua pele na área dolorida mude? Palavras como “calor” e “queimação” descrevem estas sensações.",
    nao: "NÃO – Eu não tenho este tipo de sensação", sim: "SIM – Eu tenho estas sensações com frequência", pts: 1 },
  { id: 6, parte: "B", txt: "ALODINIA — Examine a resposta ao toque leve com algodão sobre a área não dolorida e, a seguir, ao toque da área dolorida. Caso sensações normais forem percebidas no lado não dolorido e, ao contrário, se dor ou sensações desagradáveis (sensação tipo “picada” ou “latejante”) forem percebidas na área afetada, então a alodinia está presente.",
    nao: "NÃO – Sensação normal em ambas as áreas", sim: "SIM – Alodinia somente na área dolorida", pts: 5 },
  { id: 7, parte: "B", txt: "ALTERAÇÃO DO LIMIAR POR ESTÍMULO DE AGULHA (LSA) — Compare a resposta a uma agulha de espessura 23 (cor azul) conectada a uma seringa de 2 mL, sem a parte interna, suavemente colocada nas áreas doloridas da pele e depois nas não doloridas. Se a sensação de agulhada for normal na área não dolorida e diferente na área dolorida (“nenhuma sensação”, “somente toque” ou “dor muito intensa”), há LSA alterado. Se não for percebida em nenhuma área, conecte a parte interna da seringa e repita.",
    nao: "NÃO – Sensação igual em ambas as áreas", sim: "SIM – Limiar por estímulo de agulha alterado no lado dolorido", pts: 3 },
];

export const dn4 = [
  { q: "Questão 1: A sua dor tem uma ou mais das seguintes características?", grupo: "Entrevista com o paciente", itens: ["Queimação", "Sensação de frio dolorosa", "Choque elétrico"] },
  { q: "Questão 2: Há presença de um ou mais dos seguintes sintomas na mesma área da sua dor?", itens: ["Formigamento", "Alfinetada e agulhada", "Adormecimento", "Coceira"] },
  { q: "Questão 3: A dor está localizada numa área onde o exame físico pode revelar uma ou mais das seguintes características?", grupo: "Exame do paciente", itens: ["Hipoestesia ao toque", "Hipoestesia à picada de agulha"] },
  { q: "Questão 4: Na área dolorosa, a dor pode ser causada ou aumentada por:", itens: ["Escovação"] },
];
export const dn4Itens = dn4.flatMap((g) => g.itens);

export const documentos = [
  { id: "ident", nome: "Cópia do documento de identidade e CPF do paciente" },
  { id: "resid", nome: "Cópia do comprovante de residência (paciente ou responsável legal)", nota: "Se em nome de terceiros, preencher o formulário específico da SESAB." },
  { id: "lme", nome: "LME adequadamente preenchido (renovar semestralmente)" },
  { id: "presc", nome: "Prescrição médica — opioides em Notificação de Receita A; gabapentina em Receita de Controle Especial (2 vias)" },
  { id: "ter", nome: "Termo de Esclarecimento e Responsabilidade (TER)" },
  { id: "escalas", nome: "Escalas de dor: EVA ou descritores verbais; LANSS ou DN4 (exceto dor mista e osteoartrite)" },
  { id: "acessoOuRel", nome: "Formulário de acesso OU relatório médico", nota: "Neuropatia diabética no CEDEBA: formulário próprio do CEDEBA." },
];

export const unidades = [
  { regiao: "Capital e Região Metropolitana", nome: "CREASI — Centro de Referência Estadual de Atenção à Saúde do Idoso",
    end: "Av. Antônio Carlos Magalhães, s/nº, Edf. Professor José Maria de Magalhães Netto, Salvador - BA, 41820-000",
    tel: "Farmácia: (71) 3103-6139", horario: "7h às 19h", email: "creasi.farmacia@saude.ba.gov.br", nota: "Dor crônica em geral, exceto neuropatia diabética." },
  { regiao: "Capital e Região Metropolitana", nome: "CEDEBA — Centro de Diabetes e Endocrinologia do Estado da Bahia",
    end: "Av. Antônio Carlos Magalhães, s/nº, Edf. Professor José Maria de Magalhães Netto, Salvador - BA, 41820-000",
    tel: "Farmácia: 3106-6069 / 3106-6040", horario: "8h às 18h", email: "cedeba.farmacia@saude.ba.gov.br", nota: "Somente neuropatia diabética." },
  { regiao: "Interior", nome: "Bases Regionais de Saúde e Núcleos Regionais de Saúde (antigas DIRES)" },
];
