/* Dislipidemia: prevenção de eventos cardiovasculares e pancreatite — PCDT (Portaria Conjunta SCTIE/SAES/MS nº 8, de 30/07/2019)
   e orientações da SESAB/BA. Fonte: https://www.ba.gov.br/saude/publicacoes/patologia/dislipidemia */
import { pedidos as pedAlz } from "../alzheimer/dados.js";

export const LINK_SESAB = "https://www.ba.gov.br/saude/publicacoes/patologia/dislipidemia";
export const PORTARIA = "Portaria Conjunta SCTIE/SAES/MS nº 8, de 30 de julho de 2019";

export const cids = [
  { cod: "E78.0", desc: "Hipercolesterolemia pura" },
  { cod: "E78.1", desc: "Hipertrigliceridemia pura" },
  { cod: "E78.2", desc: "Hiperlipidemia mista" },
  { cod: "E78.3", desc: "Hiperquilomicronemia" },
  { cod: "E78.4", desc: "Outras hiperlipidemias" },
  { cod: "E78.5", desc: "Hiperlipidemia não especificada" },
  { cod: "E78.6", desc: "Deficiências de lipoproteínas" },
  { cod: "E78.8", desc: "Outros distúrbios do metabolismo de lipoproteínas" },
];

/* "lme" é o texto exato da lista do LME 2026 */
export const apresentacoes = {
  ator10: { fam: "ator", nome: "Atorvastatina 10 mg", un: "comprimido", grupo: "2", lme: "Atorvastatina 10 mg (comprimido)" },
  ator20: { fam: "ator", nome: "Atorvastatina 20 mg", un: "comprimido", grupo: "2", lme: "Atorvastatina 20 mg (comprimido)" },
  ator40: { fam: "ator", nome: "Atorvastatina 40 mg", un: "comprimido", grupo: "2", lme: "Atorvastatina 40 mg (comprimido)" },
  ator80: { fam: "ator", nome: "Atorvastatina 80 mg", un: "comprimido", grupo: "2", lme: "Atorvastatina 80 mg (comprimido)" },
  beza400: { fam: "beza", nome: "Bezafibrato 400 mg (desintegração lenta)", un: "comprimido", grupo: "2", lme: "Bezafibrato 400 mg (comprimido de desintegração lenta)" },
  feno200: { fam: "feno", nome: "Fenofibrato 200 mg", un: "cápsula", grupo: "2", lme: "Fenofibrato 200 mg (cápsula)" },
};

export const familias = {
  ator: { nome: "Atorvastatina", termo: "Atorvastatina", classe: "estatina", indicacao: "Estatina: prevenção de eventos cardiovasculares. Dose de 10 a 80 mg/dia, em dose única, de preferência à noite." },
  beza: { nome: "Bezafibrato", termo: "Bezafibrato", classe: "fibrato", indicacao: "Fibrato: pacientes sem indicação de estatina e com triglicerídeos acima de 500 mg/dL (prevenção de pancreatite). Tomar pela manhã, afastado da estatina." },
  feno: { nome: "Fenofibrato", termo: "Fenofibrato", classe: "fibrato", indicacao: "Fibrato: pacientes sem indicação de estatina e com triglicerídeos acima de 500 mg/dL (prevenção de pancreatite). Tomar pela manhã, afastado da estatina." },
};

const m6 = (v) => Array(6).fill(v);

/* esquemas prontos (editáveis) */
export const esquemas = [
  ...[10, 20, 40, 80].map((mg) => ({ id: `ator${mg}`, fam: "ator", nome: `Atorvastatina ${mg} mg à noite`, itens: [
    { ap: `ator${mg}`, pos: "Tomar 1 comprimido por via oral 1 vez ao dia, à noite, uso contínuo.", meses: m6(30) },
  ] })),
  { id: "beza400", fam: "beza", nome: "Bezafibrato 400 mg pela manhã", itens: [
    { ap: "beza400", pos: "Tomar 1 comprimido por via oral 1 vez ao dia, pela manhã, após o café, uso contínuo.", meses: m6(30) },
  ] },
  { id: "feno200", fam: "feno", nome: "Fenofibrato 200 mg pela manhã", itens: [
    { ap: "feno200", pos: "Tomar 1 cápsula por via oral 1 vez ao dia, pela manhã, junto com a refeição, uso contínuo.", meses: m6(30) },
  ] },
];

/* exames para abertura (validade em meses). para: "todos" ou famílias; fertil: só para mulher com potencial gestacional */
export const exames = [
  { id: "lip", nome: "Colesterol total e frações (HDL, LDL) e triglicerídeos", val: 6, para: "todos" },
  { id: "cpk", nome: "CPK", val: 3, para: "todos" },
  { id: "tp", nome: "Tempo de protrombina", val: 3, para: "todos" },
  { id: "tsh", nome: "TSH", val: 6, para: "todos" },
  { id: "gli", nome: "Glicemia", val: 3, para: "todos" },
  { id: "tgp", nome: "ALT/TGP", val: 3, para: "todos" },
  { id: "tgo", nome: "AST/TGO", val: 3, para: "todos" },
  { id: "creat", nome: "Creatinina", val: 3, para: ["beza", "feno"] },
  { id: "bhcg", nome: "Beta-HCG", val: 1, para: "todos", fertil: true, nota: "mulher com potencial gestacional — validade de 30 dias no formulário" },
];

/* pedidos de exame — códigos SIGTAP editáveis na tela (confira no SIGTAP) */
const daAlz = (id) => pedAlz.find((p) => p.id === id);
export const pedidos = [
  { id: "ct", nome: "Dosagem de colesterol total", cod: "0202010295", ref: "lip", grupo: "lab" },
  { id: "hdl", nome: "Dosagem de colesterol HDL", cod: "0202010279", ref: "lip", grupo: "lab" },
  { id: "ldl", nome: "Dosagem de colesterol LDL", cod: "0202010287", ref: "lip", grupo: "lab" },
  { id: "tg", nome: "Dosagem de triglicerídeos", cod: "0202010678", ref: "lip", grupo: "lab" },
  { id: "cpk", nome: "Dosagem de creatinofosfoquinase (CPK)", cod: "0202010325", ref: "cpk", grupo: "lab" },
  { id: "tp", nome: "Determinação de tempo e atividade da protrombina (TAP)", cod: "0202020142", ref: "tp", grupo: "lab" },
  { ...daAlz("tsh") },
  { ...daAlz("gli") },
  { ...daAlz("tgo") },
  { ...daAlz("tgp") },
  { ...daAlz("creat") },
  { id: "bhcg", nome: "Dosagem de gonadotrofina coriônica humana (Beta-HCG)", cod: "0202060217", ref: "bhcg", grupo: "lab" },
];

/* ---------- formulário de acesso (modelo abril/2026) ---------- */
export const fatoresDM = [["has", "HAS"], ["tab", "Tabagismo"], ["hf", "História familiar de DAC precoce em parentes de 1º grau (antes dos 55 anos para homens e dos 65 anos para mulheres)"]];
export const aterosclerose = [
  "IAM ou revascularização miocárdica",
  "Cineangiocoronariografia anormal",
  "Angina com evidência de isquemia à ergometria, cintilografia ou ecocardiografia de estresse",
  "Isquemia cerebral em exames de imagem (TC ou RNM de crânio)",
  "Doença arterial periférica (claudicação intermitente ou história de revascularização)",
  "Acidente isquêmico transitório com aterosclerose em território carotídeo à ultrassonografia ou em arteriografia; ou histórico de endarterectomia prévia",
];
/* Quadro 1 — critérios diagnósticos de hipercolesterolemia familiar (OMS). grupo: só conta o maior ponto do grupo */
export const quadroHF = [
  { sec: "HISTÓRICO FAMILIAR" },
  { id: "f1", txt: "Familiar de primeiro grau com doença aterosclerótica prematura (homens com menos de 55 anos e mulheres com menos de 60 anos)", pts: 1, grupo: "fam" },
  { id: "f2", txt: "Familiar de primeiro grau com LDL-C acima do percentil 95", pts: 1, grupo: "fam" },
  { id: "f3", txt: "Familiar de primeiro grau com xantoma tendinoso ou arco córneo", pts: 2, grupo: "fam" },
  { id: "f4", txt: "Criança (menores de 18 anos) com LDL-C acima do percentil 95", pts: 2, grupo: "fam" },
  { sec: "HISTÓRIA CLÍNICA" },
  { id: "c1", txt: "Paciente com doença arterial coronariana prematura (homens com menos de 55 anos e mulheres com menos de 60 anos)", pts: 2, grupo: "cli" },
  { id: "c2", txt: "Paciente com doença arterial cerebral ou periférica prematura (homens com menos de 55 anos e mulheres com menos de 60 anos)", pts: 1, grupo: "cli" },
  { sec: "EXAME FÍSICO" },
  { id: "e1", txt: "Xantoma tendinoso", pts: 6, grupo: "exf" },
  { id: "e2", txt: "Arco córneo antes dos 45 anos", pts: 4, grupo: "exf" },
  { sec: "EXAMES LABORATORIAIS" },
  { id: "l1", txt: "LDL-C maior ou igual a 330 mg/dL", pts: 8, grupo: "ldl" },
  { id: "l2", txt: "LDL-C entre 250 e 329 mg/dL", pts: 5, grupo: "ldl" },
  { id: "l3", txt: "LDL-C entre 190 e 249 mg/dL", pts: 3, grupo: "ldl" },
  { id: "l4", txt: "LDL-C entre 155 e 189 mg/dL", pts: 1, grupo: "ldl" },
  { id: "g1", txt: "Mutação genética presente", pts: 8, grupo: "gen" },
];
/* soma de pontos: em cada grupo conta só o item de maior pontuação (critério da OMS/Dutch Lipid Clinic) */
export function pontosHF(marcados = {}) {
  const max = {};
  quadroHF.forEach((q) => { if (q.id && marcados[q.id]) max[q.grupo] = Math.max(max[q.grupo] || 0, q.pts); });
  const total = Object.values(max).reduce((a, b) => a + b, 0);
  const classe = total > 8 ? "definitivo" : total >= 6 ? "provável" : total >= 3 ? "possível" : "improvável";
  return { total, classe };
}

/* critérios de exclusão do PCDT (não estão no formulário, mas o relatório deve declarar a ausência) */
export const exclusao = [
  "Hipotireoidismo descompensado (TSH acima de 10 mcUI/mL)",
  "Gestante ou mulher em idade fértil sem pelo menos dois métodos contraceptivos seguros ou contracepção definitiva",
  "Doença hepática aguda ou crônica grave (aminotransferases > 3 vezes o normal, icterícia ou TP prolongado)",
  "Hipersensibilidade ou evento adverso prévio conhecido ao medicamento ou a componente da fórmula",
];

export const documentos = [
  { id: "ident", nome: "Cópia do documento de identidade e CPF do paciente" },
  { id: "resid", nome: "Cópia do comprovante de residência (paciente ou responsável legal)", nota: "Se em nome de terceiros, preencher o formulário específico da SESAB." },
  { id: "lme", nome: "LME adequadamente preenchido (renovar semestralmente)" },
  { id: "presc", nome: "Prescrição médica (Lei 13.732/2018, Portaria SVS/MS 344/1998, RDC 20/2011)" },
  { id: "ter", nome: "Termo de Esclarecimento e Responsabilidade (TER)" },
  { id: "terFertil", nome: "Termo de responsabilidade para mulheres em idade fértil", nota: "Só para mulher com potencial gestacional." },
  { id: "acessoOuRel", nome: "Formulário de acesso OU relatório médico" },
];

export const unidades = [
  { regiao: "Capital e Região Metropolitana", nome: "CEDEBA — Centro de Diabetes e Endocrinologia do Estado da Bahia",
    end: "Av. Antônio Carlos Magalhães, s/nº, Edf. Professor José Maria de Magalhães Netto, Salvador - BA",
    tel: "Farmácia: 3103-6039 / 6040", horario: "8h às 17h", email: "cedeba.farmacia@saude.ba.gov.br" },
  { regiao: "Capital e Região Metropolitana", nome: "CREASI — Centro de Referência Estadual de Atenção à Saúde do Idoso",
    end: "Av. Antônio Carlos Magalhães, s/nº, Edf. Professor José Maria de Magalhães Netto, Salvador - BA, 41820-000",
    tel: "Farmácia: 3354-3270 · 5739 · 5733", horario: "7h às 17h", email: "creasi.farmacia@saude.ba.gov.br" },
  { regiao: "Capital e Região Metropolitana", nome: "CIMEB — Centro de Infusões e Medicamentos Especializados da Bahia",
    end: "Parque Solar Boa Vista, Av. Laurindo Régis, s/nº, Engenho Velho de Brotas, Salvador - BA, 40240-250",
    tel: "Farmácia: 3116-4935 / 3117-1645", horario: "8h às 18h", email: "cimeb@saude.ba.gov.br" },
  { regiao: "Capital e Região Metropolitana", nome: "HAN — Hospital Ana Nery",
    end: "R. Saldanha Marinho, s/nº, Caixa D'Água, Salvador - BA, 40320-010",
    tel: "Farmácia: 3117-1877 / 1863", horario: "7h30 às 16h30", email: "farmacia.renais@gmail.com" },
  { regiao: "Interior", nome: "Bases Regionais de Saúde e Núcleos Regionais de Saúde (antigas DIRES)" },
];
