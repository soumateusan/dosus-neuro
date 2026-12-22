/* Miastenia gravis — PCDT (Portaria Conjunta SAES/SCTIE/MS nº 11, de 23/05/2022) e orientações da SESAB/BA
   (fluxo de acesso de 19/10/2026). Fonte: https://www.ba.gov.br/saude/publicacoes/patologia/miastenia-gravis */
import { pedidos as pedAlz } from "../alzheimer/dados.js";

export const LINK_SESAB = "https://www.ba.gov.br/saude/publicacoes/patologia/miastenia-gravis";
export const PORTARIA = "Portaria Conjunta nº 11, de 23 de maio de 2022";

export const cids = [
  { cod: "G70.0", desc: "Miastenia gravis" },
  { cod: "G70.2", desc: "Miastenia congênita e do desenvolvimento" },
];

/* "lme" é o texto exato da lista do LME 2026; max = quantidade máxima por mês no SIGTAP (competência 11/2026) */
export const apresentacoes = {
  pir60: { fam: "pir", nome: "Piridostigmina 60 mg", un: "comprimido", mg: 60, max: 372, lme: "Piridostigmina 60 mg (comprimido)" },
  aza50: { fam: "aza", nome: "Azatioprina 50 mg", un: "comprimido", mg: 50, max: 248, lme: "Azatioprina 50 mg (comprimido)" },
  cic25: { fam: "cic", nome: "Ciclosporina 25 mg", un: "cápsula", mg: 25, max: 496, lme: "Ciclosporina 25 mg (cápsula)" },
  cic50: { fam: "cic", nome: "Ciclosporina 50 mg", un: "cápsula", mg: 50, max: 744, lme: "Ciclosporina 50 mg (cápsula)" },
  cic100: { fam: "cic", nome: "Ciclosporina 100 mg", un: "cápsula", mg: 100, max: 372, lme: "Ciclosporina 100 mg (cápsula)" },
  cicSol: { fam: "cic", nome: "Ciclosporina 100 mg/mL solução oral (frasco de 50 mL)", un: "frasco", max: 8, lme: "Ciclosporina 100 mg/mL solução oral (frasco de 50 mL)" },
  igh5: { fam: "igh", nome: "Imunoglobulina humana 5 g injetável", un: "frasco", max: 100, via: "intravenoso", continuo: false, lme: "Imunoglobulina Humana 5,0 g injetável (frasco)" },
};

export const familias = {
  pir: { nome: "Piridostigmina", indicacao: "Tratamento sintomático, inicial ou de manutenção. Adultos: 30 a 60 mg a cada 6 horas; a maioria precisa de 60 a 120 mg a cada 4 a 6 horas. Máximo de 720 mg/dia (risco de crise colinérgica)." },
  aza: { nome: "Azatioprina", imuno: true, indicacao: "Imunossupressor associado ao corticoide quando há falha terapêutica, necessidade de corticoterapia crônica ou efeitos adversos. Iniciar com 50 mg/dia e aumentar gradualmente até 2 a 3 mg/kg/dia." },
  cic: { nome: "Ciclosporina", imuno: true, indicacao: "Imunossupressor alternativo à azatioprina. Iniciar com 3 a 4 mg/kg/dia em duas doses, aumentando até 6 mg/kg/dia se necessário; depois da melhora máxima, reduzir até a mínima tolerável (3 mg/kg/dia)." },
  igh: { nome: "Imunoglobulina humana", indicacao: "Uso de curto prazo: crise miastênica ou sinais de ameaça à vida (insuficiência respiratória, disfagia), preparo cirúrgico com disfunção bulbar, resposta rápida necessária ou falha dos outros tratamentos. Dose total máxima de 2 g/kg em 2 a 5 dias. O PCDT não preconiza manutenção." },
};

const m6 = (v) => Array(6).fill(v);
const num = (n) => String(n).replace(".", ",");

const pir = (id, nome, txt, dia) => ({ id, fam: "pir", nome: `Piridostigmina ${nome}`, itens: [{ ap: "pir60", pos: `Tomar ${txt}, uso contínuo.`, meses: m6(dia * 30) }] });
const aza = (n) => ({ id: `aza${n * 50}`, fam: "aza", nome: `Azatioprina ${n * 50} mg/dia`, itens: [
  { ap: "aza50", pos: `Tomar ${n} comprimido${n > 1 ? "s" : ""} por via oral ao dia, após refeição, uso contínuo.`, meses: m6(n * 30) }] });
const cic = (mg, caps) => ({ id: `cic${mg}`, fam: "cic", nome: `Ciclosporina ${mg} mg 12/12 h (${mg * 2} mg/dia)`, itens: caps.map(([ap, n]) => (
  { ap, pos: `Tomar ${n} cápsula${n > 1 ? "s" : ""} por via oral de 12/12 horas${caps.length > 1 ? `, junto com a outra apresentação (somando ${mg} mg por tomada)` : ""}, uso contínuo.`, meses: m6(n * 60) })) });
const cicSol = (ml) => ({ id: `cicSol${ml}`, fam: "cic", nome: `Ciclosporina solução oral ${num(ml)} mL 12/12 h (${ml * 200} mg/dia)`, itens: [
  { ap: "cicSol", pos: `Tomar ${num(ml)} mL (${ml * 100} mg) por via oral de 12/12 horas, uso contínuo.`, meses: m6(Math.ceil((ml * 60) / 50)) }] });

/* esquemas prontos (editáveis). Os da imunoglobulina dependem do peso: arredonda para baixo, porque 2 g/kg é o teto. */
export function esquemasPara(peso) {
  const frascos = peso ? Math.floor((2 * peso) / 5) : 0;
  const igh = (dias) => ({ id: `igh${dias}`, fam: "igh", nome: `2 g/kg em ${dias} dias — ${frascos} frascos de 5 g (${frascos * 5} g para ${num(peso)} kg)`, itens: [
    { ap: "igh5", pos: `Dose total de ${frascos * 5} g (${frascos} frascos de 5 g) por via intravenosa, em infusão hospitalar, dividida em ${dias} dias consecutivos (cerca de ${num(Math.round((frascos * 50) / dias) / 10)} g/dia).`, meses: [frascos, 0, 0, 0, 0, 0] }] });
  return [
    pir("pir30x4", "30 mg 6/6 h (início)", "½ comprimido (30 mg) por via oral a cada 6 horas", 2),
    pir("pir60x4", "60 mg 6/6 h", "1 comprimido (60 mg) por via oral a cada 6 horas", 4),
    pir("pir60x6", "60 mg 4/4 h", "1 comprimido (60 mg) por via oral a cada 4 horas", 6),
    pir("pir120x4", "120 mg 6/6 h", "2 comprimidos (120 mg) por via oral a cada 6 horas", 8),
    pir("pir120x6", "120 mg 4/4 h (dose máxima)", "2 comprimidos (120 mg) por via oral a cada 4 horas", 12),
    { id: "azaTit", fam: "aza", nome: "Azatioprina — titulação (50 → 100 → 150 mg/dia)", itens: [
      { ap: "aza50", pos: "Tomar 1 comprimido por via oral ao dia, após refeição, por 30 dias; depois, 2 comprimidos ao dia por 30 dias; depois, 3 comprimidos ao dia, uso contínuo.", meses: [30, 60, 90, 90, 90, 90] }] },
    ...[1, 2, 3, 4].map(aza),
    cic(75, [["cic50", 1], ["cic25", 1]]),
    cic(100, [["cic100", 1]]),
    cic(125, [["cic100", 1], ["cic25", 1]]),
    cic(150, [["cic100", 1], ["cic50", 1]]),
    cic(200, [["cic100", 2]]),
    ...[1, 1.5].map(cicSol),
    ...(frascos ? [igh(5), igh(2)] : []),
  ];
}

/* exames (validade em meses; null = indeterminada).
   abertura: exigidos de todos no início ou na troca; monit: na renovação, conforme o medicamento */
export const exames = [
  { id: "hemo", nome: "Hemograma", val: 3, abertura: true, monit: ["aza"] },
  { id: "creat", nome: "Creatinina sérica", val: 3, abertura: true, monit: ["cic"], nota: "imunoglobulina: periodicidade a critério médico" },
  { id: "tgo", nome: "AST/TGO", val: 3, abertura: true, monit: ["aza"] },
  { id: "tgp", nome: "ALT/TGP", val: 3, abertura: true, monit: ["aza"] },
  { id: "bhcg", nome: "Beta-HCG", val: 1, abertura: true, fertil: true, monit: [], nota: "indivíduo com potencial gestacional" },
  { id: "nivel", nome: "Dosagem sérica de ciclosporina", val: 12, monit: ["cic"], nota: "alvo do PCDT: 50 a 150 ng/mL" },
  { id: "iga", nome: "Dosagem de IgA", val: null, monit: [], nota: "PCDT: antes da primeira infusão de imunoglobulina" },
  { id: "timo", nome: "TC ou RM de tórax (timo)", val: null, monit: [], nota: "PCDT: investigar o mediastino depois de confirmado o diagnóstico" },
];

/* exames confirmatórios: ENMG OU anticorpo antirreceptor de acetilcolina */
export const confirmatorios = [
  { id: "achr", nome: "Anticorpo antirreceptor de acetilcolina (anti-AChR)", curto: "anti-AChR", dica: "Positivo acima de 0,40 nmol/L; inconclusivo de 0,25 a 0,40; negativo abaixo de 0,25.",
    ph: "ex.: 5,2 nmol/L", opcoes: [["pos", "Positivo"], ["inc", "Inconclusivo"], ["neg", "Negativo"]] },
  { id: "enmg", nome: "Eletroneuromiografia com estimulação repetitiva", curto: "eletroneuromiografia", dica: "Positiva se decremento acima de 10% entre o 1º e o 4º ou 5º estímulo.",
    ph: "ex.: decremento de 25% no trapézio", opcoes: [["pos", "Positiva"], ["neg", "Negativa"]] },
  { id: "musk", nome: "Anti-MuSK (opcional)", curto: "anti-MuSK", dica: "Para paciente com anti-AChR negativo. Não substitui os dois acima na lista da SESAB.",
    ph: "", opcoes: [["pos", "Positivo"], ["neg", "Negativo"]] },
];

/* pedidos de exame — códigos conferidos na tabela SIGTAP de 11/2026 (editáveis na tela) */
const daAlz = (id) => pedAlz.find((p) => p.id === id);
export const pedidos = [
  { id: "enmg", nome: "Eletroneuromiograma (ENMG) com estimulação repetitiva", cod: "0211050083", ref: "enmg", grupo: "imagem" },
  { id: "fibra", nome: "Eletromiograma com estudo de fibra única", cod: "0211050075", ref: "enmg", grupo: "imagem" },
  { id: "achr", nome: "Dosagem de anticorpo antirreceptor de acetilcolina (anti-AChR)", cod: "", ref: "achr", grupo: "lab" },
  { id: "musk", nome: "Pesquisa de anticorpo anti-MuSK", cod: "", ref: "musk", grupo: "lab" },
  { id: "tctx", nome: "Tomografia computadorizada de tórax", cod: "0206020031", ref: "timo", grupo: "imagem" },
  { ...daAlz("hemo") },
  { ...daAlz("creat") },
  { ...daAlz("tgo") },
  { ...daAlz("tgp") },
  { id: "bhcg", nome: "Dosagem de gonadotrofina coriônica humana (Beta-HCG)", cod: "0202060217", ref: "bhcg", grupo: "lab" },
  { id: "nivel", nome: "Dosagem de ciclosporina", cod: "0202070182", ref: "nivel", grupo: "lab" },
  { id: "iga", nome: "Dosagem de imunoglobulina A (IgA)", cod: "0202030156", ref: "iga", grupo: "lab" },
];

/* ---------- formulário de acesso (modelo outubro/2026) ---------- */
export const osserman = [
  ["1", "Grupo 1: Ocular"], ["2a", "Grupo 2a: Generalizada Leve"], ["2b", "Grupo 2b: Generalizada moderada-grave"],
  ["3", "Grupo 3: Aguda Fulminante"], ["4", "Grupo 4: Grave com instalação tardia"],
];
const MEMBROS = "Predominantemente, acometendo músculos dos membros, tronco ou ambos. Menor acometimento dos músculos da orofaringe.";
const OROF = "Predominantemente, acometendo músculos da orofaringe, respiratórios ou ambos. Menor acometimento dos músculos dos membros, tronco ou ambos.";
const outros = (g) => `(Fraqueza ${g}outros músculos, além do músculo ocular; Fraqueza do músculo ocular de qualquer gravidade)`;
/* sub: a classe só é marcada pela subclasse (IIa marca também CLASSE II no papel) */
export const mgfa = [
  { id: "I", rot: "CLASSE I", txt: "(Qualquer fraqueza do músculo ocular; Fraqueza ao fechamento ocular; Força normal em outros músculos)" },
  { id: "II", rot: "CLASSE II", txt: outros("menor em "), sub: true },
  { id: "IIa", rot: "IIa", txt: MEMBROS },
  { id: "IIb", rot: "IIb", txt: OROF },
  { id: "III", rot: "CLASSE III", txt: outros("moderada em "), sub: true },
  { id: "IIIa", rot: "IIIa", txt: MEMBROS },
  { id: "IIIb", rot: "IIIb", txt: OROF },
  { id: "IV", rot: "CLASSE IV", txt: outros("acentuada, acometendo "), sub: true },
  { id: "IVa", rot: "IVa", txt: MEMBROS },
  { id: "IVb", rot: "IVb", txt: `${OROF} Uso de sonda nasogástrica sem intubação.` },
  { id: "V", rot: "CLASSE V", txt: "(Intubação com ou sem ventilação mecânica, exceto quando usado no cuidado rotineiro no pós-operatório)." },
];

export const gruposMusculares = [
  { id: "olhos", nome: "Músculos dos Olhos", sint: ["ptose palpebral", "diplopia", "fraqueza ao fechamento ocular"] },
  { id: "rosto", nome: "Músculos do Rosto e Pescoço", sint: ["fraqueza facial", "fraqueza cervical (queda da cabeça)"] },
  { id: "membros", nome: "Músculos dos Membros", sint: ["fraqueza proximal de membros superiores", "fraqueza proximal de membros inferiores", "fatigabilidade aos esforços"] },
  { id: "bulbar", nome: "Músculos bulbares", sint: ["disfagia", "disartria", "voz anasalada", "fadiga à mastigação"] },
  { id: "resp", nome: "Músculos respiratórios", sint: ["dispneia", "ortopneia", "necessidade prévia de ventilação mecânica"] },
  { id: "outros", nome: "Outros grupos musculares", sint: [] },
];

export const tratamentos = [
  ["pir", "Piridostigmina"], ["pred", "Prednisona"], ["aza", "Azatioprina"], ["cic", "Ciclosporina"], ["cfm", "Ciclofosfamida"],
  ["igh", "Imunoglobulina humana"], ["plasma", "Plasmaférese"], ["timec", "Timectomia"],
];

export const justificativas = [
  ["sint", "Tratamento sintomático com anticolinesterásico", "tratamento sintomático com anticolinesterásico"],
  ["manut", "Imunossupressão de manutenção (falha terapêutica, corticoterapia crônica ou efeitos adversos do corticoide)", "imunossupressão de manutenção por falha terapêutica, necessidade de corticoterapia crônica ou efeitos adversos do corticoide"],
  ["refr", "Doença refratária", "doença refratária aos tratamentos anteriores"],
  ["crise", "Crise miastênica ou sinais de ameaça à vida", "crise miastênica ou sinais de ameaça à vida"],
  ["preop", "Preparo cirúrgico com disfunção bulbar significativa", "preparo para cirurgia em paciente com disfunção bulbar significativa"],
];

export const timoOpcoes = [["normal", "Sem alteração do timo"], ["hiper", "Hiperplasia tímica"], ["timoma", "Timoma"], ["nao", "Ainda não investigado"]];

export const exclusao = [
  "Outras formas de miastenia que não forem a MG (conforme diagnóstico diferencial)",
  "Toxicidade (intolerância, hipersensibilidade ou outro evento adverso) ou contraindicações absolutas ao uso do respectivo medicamento ou procedimento preconizados no Protocolo",
];

export const documentos = [
  { id: "ident", nome: "Cópia do documento de identidade e CPF do paciente" },
  { id: "resid", nome: "Cópia do comprovante de residência (paciente ou responsável legal)", nota: "Se em nome de terceiros, preencher o formulário específico da SESAB." },
  { id: "exames", nome: "Exames", nota: "Lista conforme o tipo de solicitação e o medicamento." },
  { id: "lme", nome: "LME adequadamente preenchido (renovar semestralmente)" },
  { id: "presc", nome: "Prescrição médica (Lei 13.732/2018, Portaria SVS/MS 344/1998)" },
  { id: "ter", nome: "Termo de Esclarecimento e Responsabilidade (TER)" },
  { id: "acessoOuRel", nome: "Formulário de acesso OU relatório médico" },
];

export const unidades = [
  { regiao: "Capital e Região Metropolitana", nome: "CIMEB — Centro de Infusões e Medicamentos Especializados da Bahia",
    end: "Av. Laurindo Régis, s/n, Parque Solar Boa Vista, Engenho Velho de Brotas, Salvador - BA",
    tel: "(71) 3117-1645 (WhatsApp)", horario: "7h às 19h (portões fecham às 18h)", email: "cimeb@saude.ba.gov.br" },
  { regiao: "Capital — só pacientes do ambulatório do HUPES", nome: "HUPES — Hospital Universitário Professor Edgard Santos",
    end: "Praça Conselheiro João Alfredo, s/n, Pau Miúdo, Salvador - BA, 40320-350 (em frente ao Hospital Ernesto Simões Filho)",
    tel: "(71) 3117-1711 · (71) 98218-3780 (WhatsApp)", horario: "7h às 17h", email: "famar@saude.ba.gov.br" },
  { regiao: "Interior", nome: "Bases Regionais de Saúde e Núcleos Regionais de Saúde (antigas DIRES)" },
];
