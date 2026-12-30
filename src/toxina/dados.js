/* Toxina botulínica tipo A (TBA): distonias focais e espasmo hemifacial, e espasticidade.
   São dois PCDTs e dois conjuntos de documentos da SESAB; "quadro" escolhe qual deles vale.
   Fontes: páginas da SESAB/BA (distonias, atualização de 27/04/2026; espasticidade, fluxo de 20/10/2025), PCDTs,
   SIGTAP de 12/2026 e, para as doses de espasticidade, que o PCDT remete às bulas, as bulas de Botox e Dysport. */

const P = "https://www.ba.gov.br/saude/publicacoes/patologia/";
export const quadros = {
  dis: {
    nome: "Distonia ou espasmo hemifacial", doenca: "DISTONIAS E ESPASMO HEMIFACIAL",
    pcdt: "Distonias e Espasmo Hemifacial", portaria: "Portaria Conjunta nº 1, de 29 de maio de 2017", link: `${P}distonias-focais-e-espasmo-hemifacial`,
    cids: [
      { cod: "G24.3", desc: "Torcicolo espasmódico" },
      { cod: "G24.4", desc: "Distonia orofacial idiopática" },
      { cod: "G24.5", desc: "Blefaroespasmo" },
      { cod: "G24.8", desc: "Outras distonias" },
      { cod: "G51.3", desc: "Espasmo hemifacial clônico" },
      { cod: "G51.8", desc: "Outros transtornos do nervo facial" },
    ],
  },
  esp: {
    nome: "Espasticidade", doenca: "ESPASTICIDADE",
    pcdt: "Espasticidade", portaria: "Portaria Conjunta nº 5, de 22 de março de 2022", link: `${P}espasticidade`,
    cids: [
      { cod: "G04.1", desc: "Paraplagia espástica tropical" },
      { cod: "G80.0", desc: "Paralisia cerebral espástica" },
      { cod: "G80.1", desc: "Diplegia espástica" },
      { cod: "G80.2", desc: "Hemiplegia infantil" },
      { cod: "G81.1", desc: "Hemiplegia espástica" },
      { cod: "G82.1", desc: "Paraplegia espástica" },
      { cod: "G82.4", desc: "Tetraplegia espástica" },
      { cod: "I69.0", desc: "Sequelas de hemorragia subaracnoidea" },
      { cod: "I69.1", desc: "Sequelas de hemorragia intracerebral" },
      { cod: "I69.2", desc: "Sequelas de outras hemorragias intracranianas não traumáticas" },
      { cod: "I69.3", desc: "Sequelas de infarto cerebral" },
      { cod: "I69.4", desc: "Sequelas de acidente vascular cerebral não especificado como hemorrágico ou isquêmico" },
      { cod: "I69.8", desc: "Sequelas de outras doenças cerebrovasculares e das não especificadas" },
      { cod: "T90.5", desc: "Sequelas de traumatismo intracraniano" },
      { cod: "T90.8", desc: "Sequelas de outros traumatismos especificados da cabeça" },
    ],
  },
};
export const todosCids = [...quadros.dis.cids, ...quadros.esp.cids];

/* "lme" é o texto exato da lista do LME 2026; max = quantidade máxima por mês no SIGTAP (competência 12/2026) */
export const apresentacoes = {
  tba100: { fam: "tba", u: 100, nome: "Toxina botulínica tipo A 100 U injetável", un: "frasco", max: 8, via: "injetável", continuo: false, porAplicacao: true, lme: "Toxina botulínica tipo A 100 U injetável (frasco-ampola)" },
  tba500: { fam: "tba", u: 500, nome: "Toxina botulínica tipo A 500 U injetável", un: "frasco", max: 5, via: "injetável", continuo: false, porAplicacao: true, lme: "Toxina botulínica tipo A 500 U injetável (frasco-ampola)" },
};
export const familias = {
  tba: { nome: "Toxina botulínica tipo A", indicacao: "Distonias focais ou segmentares, espasmo hemifacial e espasticidade focal ou segmentar. Intervalo mínimo de 3 meses entre as aplicações; usar a menor dose eficaz." },
};

/* ================= MÚSCULOS E FAIXAS DE DOSE =================
   Doses em unidades POR LADO. a = frasco de 100 U (TBA-1), b = frasco de 500 U (TBA-2).
   ka/kb = U/kg por músculo em menores de 18 anos (bulas). Sem faixa publicada nas fontes: fica sem número. */
export const regioes = [
  { id: "olho", nome: "Pálpebras (por olho)", quadro: "dis", formas: ["blef", "hemi"], bilateral: ["blef"], musc: [
    { id: "orbic", nome: "Orbicular dos olhos", a: [10, 30], b: [40, 140], pts: "3 a 5" },
  ] },
  { id: "face", nome: "Face", quadro: "dis", formas: ["hemi", "blef"], musc: [
    { id: "corrug", nome: "Corrugador", a: [2.5, 5] }, { id: "frontal", nome: "Frontal", a: [2.5, 5] },
    { id: "zigo", nome: "Zigomático", a: [2.5, 5] }, { id: "risorio", nome: "Risório", a: [2.5, 5] },
    { id: "orbboca", nome: "Orbicular da boca" }, { id: "platisma", nome: "Platisma", a: [2.5, 5] },
  ] },
  { id: "mand", nome: "Oromandibular", quadro: "dis", formas: ["oro"], musc: [
    { id: "submento", nome: "Complexo submentoniano", a: [12.5, 50], b: [40, 200], linha: true },
    { id: "masseter", nome: "Masseter", a: [25, 75], b: [75, 300] },
    { id: "temporal", nome: "Temporal" }, { id: "ptmed", nome: "Pterigoideo medial" }, { id: "ptlat", nome: "Pterigoideo lateral" },
  ] },
  { id: "lar", nome: "Laringe", quadro: "dis", formas: ["lar"], musc: [
    { id: "tireoarit", nome: "Tireoaritenoideo (forma adutora)", a: [4, 10] },
    { id: "cricoarit", nome: "Cricoaritenoideo posterior (forma abdutora)" },
  ] },
  /* tipos: faixa do Quadro 4 para cada tipo de distonia cervical [a, b] */
  { id: "cerv", nome: "Pescoço e ombro", quadro: "dis", formas: ["cerv"], musc: [
    { id: "ecm", nome: "Esternocleidomastoideo", a: [25, 100], b: [75, 400], pts: "mín. 2", tipos: { I: [[50, 100], [150, 400]], II: null, III: null } },
    { id: "elev", nome: "Elevador da escápula", a: [25, 100], b: [75, 400], pts: "1 a 2", tipos: { I: [[50, 50], [200, 200]], III: null } },
    { id: "escal", nome: "Escaleno", a: [25, 75], b: [75, 300], pts: "mín. 2", tipos: { I: [[25, 50], [75, 200]], III: null } },
    { id: "esplen", nome: "Esplênio", a: [25, 100], b: [75, 400], pts: "1 a 4", tipos: { I: [[25, 75], [75, 300]], IV: null } },
    { id: "trap", nome: "Trapézio", a: [25, 100], b: [75, 400], pts: "1 a 8", tipos: { I: null, III: null, IV: null } },
  ] },
  { id: "membro", nome: "Antebraço e mão", quadro: "dis", formas: ["membro"], musc: [
    { id: "dfpd", nome: "Flexor profundo dos dedos", a: [20, 40], b: [60, 120] },
    { id: "dfuc", nome: "Flexor ulnar do carpo", a: [20, 40], b: [60, 120] },
    { id: "dfsd", nome: "Flexor superficial dos dedos", a: [25, 50], b: [75, 150] },
    { id: "dfrc", nome: "Flexor radial do carpo", a: [25, 50], b: [75, 150] },
    { id: "dflp", nome: "Flexor longo do polegar", a: [10, 20], b: [30, 50] },
    { id: "delp", nome: "Extensor longo do polegar", a: [10, 20], b: [30, 50] },
    { id: "dpr", nome: "Pronador redondo", a: [20, 30], b: [60, 100] },
    { id: "dlum", nome: "Lumbricais / extensor do dedo índice", a: [5, 10], b: [15, 30] },
    { id: "decd", nome: "Extensor comum dos dedos", a: [15, 25], b: [50, 75] },
  ] },
  { id: "ombro", nome: "Ombro", quadro: "esp", ms: true, musc: [
    { id: "peit", nome: "Peitoral maior", b: [150, 300], kb: [2.5, 5], pts: "1 a 2" },
    { id: "gdorsal", nome: "Grande dorsal", b: [150, 300], pts: "2 a 3" },
    { id: "redmaior", nome: "Redondo maior", b: [90, 150], pts: "1" },
    { id: "subesc", nome: "Subescapular", b: [150, 300], pts: "2 a 3" },
    { id: "delt", nome: "Deltoide", b: [150, 300], pts: "1 a 2" },
  ] },
  { id: "braco", nome: "Cotovelo e pronação", quadro: "esp", ms: true, musc: [
    { id: "biceps", nome: "Bíceps braquial", a: [100, 200], b: [200, 400], ka: [0.5, 2], kb: [3, 6], pts: "2 a 4" },
    { id: "braquial", nome: "Braquial", b: [200, 400], ka: [0.5, 2], kb: [3, 6], pts: "2 a 4" },
    { id: "braqrad", nome: "Braquiorradial", b: [100, 200], ka: [0.5, 2], kb: [1.5, 3], pts: "1" },
    { id: "triceps", nome: "Tríceps braquial", b: [150, 300], pts: "2 a 3" },
    { id: "pronred", nome: "Pronador redondo", b: [100, 200], ka: [0.5, 2], kb: [1, 2], pts: "1" },
    { id: "pronquad", nome: "Pronador quadrado", b: [60, 90], ka: [0.5, 2], kb: [0.5, 1], pts: "1" },
  ] },
  { id: "mao", nome: "Punho e mão", quadro: "esp", ms: true, musc: [
    { id: "frc", nome: "Flexor radial do carpo", a: [15, 60], b: [100, 200], ka: [0.5, 2], kb: [2, 4], pts: "1 a 2" },
    { id: "fuc", nome: "Flexor ulnar do carpo", a: [10, 50], b: [100, 200], ka: [0.5, 2], kb: [1.5, 3], pts: "1 a 2" },
    { id: "fsd", nome: "Flexor superficial dos dedos", a: [15, 50], b: [100, 200], ka: [0.5, 2], kb: [1.5, 3], pts: "1 a 2" },
    { id: "fpd", nome: "Flexor profundo dos dedos", a: [15, 50], b: [100, 200], ka: [0.5, 2], kb: [1, 2], pts: "1 a 2" },
    { id: "flp", nome: "Flexor longo do polegar", a: [20, 20], b: [100, 200], ka: [0.5, 2], kb: [1, 2], pts: "1" },
    { id: "oppol", nome: "Oponente do polegar", b: [30, 60], ka: [0.5, 2], kb: [0.5, 1], pts: "1" },
    { id: "adpol", nome: "Adutor do polegar", a: [20, 20], b: [25, 50], ka: [0.5, 2], kb: [0.5, 1], pts: "1" },
  ] },
  { id: "coxa", nome: "Quadril e coxa", quadro: "esp", mi: true, musc: [
    { id: "admag", nome: "Adutor magno", b: [100, 300], pts: "1 a 3" },
    { id: "adlon", nome: "Adutor longo", b: [50, 150], pts: "1 a 2" },
    { id: "adcur", nome: "Adutor curto", b: [50, 150], pts: "1 a 2" },
    { id: "adquad", nome: "Adutores de quadril (grupo, pediátrico)", ka: [4, 4], kb: [3, 10], pts: "2", soCrianca: true },
    { id: "gracil", nome: "Grácil", b: [100, 200], pts: "1 a 3" },
    { id: "isquio", nome: "Isquiotibiais", b: [100, 400], kb: [5, 6], pts: "1 a 3" },
    { id: "retofem", nome: "Reto femoral", b: [100, 400], pts: "1 a 3" },
  ] },
  { id: "perna", nome: "Perna e pé", quadro: "esp", mi: true, musc: [
    { id: "gasmed", nome: "Gastrocnêmio medial", b: [100, 450], ka: [2, 2], pts: "1 a 3" },
    { id: "gaslat", nome: "Gastrocnêmio lateral", b: [100, 450], ka: [2, 2], pts: "1 a 3" },
    { id: "gastro", nome: "Gastrocnêmio (medial + lateral, pediátrico)", kb: [5, 15], pts: "até 4", soCrianca: true },
    { id: "soleo", nome: "Sóleo", b: [300, 550], kb: [4, 6], pts: "2 a 4" },
    { id: "tibpost", nome: "Tibial posterior", b: [100, 250], kb: [3, 5], pts: "1 a 3" },
    { id: "fla", nome: "Flexor longo dos artelhos", b: [50, 200], pts: "1 a 2" },
    { id: "fca", nome: "Flexor curto dos artelhos", b: [50, 200], pts: "1 a 2" },
    { id: "flh", nome: "Flexor longo do hálux", b: [50, 200], pts: "1 a 2" },
    { id: "fch", nome: "Flexor curto do hálux", b: [50, 100], pts: "1 a 2" },
  ] },
];
export const musculos = Object.fromEntries(regioes.flatMap((r) => r.musc.map((m) => [m.id, { ...m, reg: r.id, ms: r.ms, mi: r.mi }])));

export const tiposCervicais = [
  ["I", "Tipo I: cabeça rodada, com elevação do ombro ipsilateral"], ["II", "Tipo II: cabeça rodada para um lado"],
  ["III", "Tipo III: cabeça inclinada para um lado, com elevação do ombro"], ["IV", "Tipo IV: cabeça inclinada para trás"],
  ["comb", "Combinação de planos"],
];
export const lados = [["D", "Direito"], ["E", "Esquerdo"], ["B", "Bilateral"]];

/* ================= CLÍNICA ================= */
/* cid: CID-10 esperado, só para o aviso de incoerência */
export const formas = [
  { id: "blef", nome: "Blefaroespasmo", cid: "G24.5" },
  { id: "oro", nome: "Distonia oromandibular", cid: "G24.4" },
  { id: "lar", nome: "Distonia laríngea" },
  { id: "cerv", nome: "Distonia cervical", cid: "G24.3" },
  { id: "membro", nome: "Distonia de membro" },
  { id: "segm", nome: "Distonia segmentar" },
  { id: "hemi", nome: "Espasmo hemifacial", cid: "G51.3" },
];
export const ashworth = [
  ["0", "Tônus normal"],
  ["1", "Leve aumento do tônus muscular, com mínima resistência no fim do movimento"],
  ["1+", "Leve aumento do tônus muscular, com mínima resistência em menos da metade do movimento"],
  ["2", "Aumento mais marcado do tônus muscular na maior parte do movimento, mas a mobilização passiva é efetuada com facilidade"],
  ["3", "Considerável aumento do tônus muscular, e o movimento passivo é difícil"],
  ["4", "Segmento afetado rígido em flexão ou extensão"],
];
export const comprometimentos = [
  ["func", "Comprometimento funcional", "comprometimento funcional"], ["dor", "Dor", "dor"],
  ["deform", "Risco de deformidade osteomusculoarticular", "risco de deformidade osteomusculoarticular"],
];
export const tratamentos = {
  dis: [["tba", "Toxina botulínica tipo A"], ["antic", "Triexifenidil ou biperideno"], ["bac", "Baclofeno"], ["bzd", "Clonazepam ou diazepam"], ["ldopa", "Levodopa"], ["fisio", "Fisioterapia ou fonoaudiologia"], ["cir", "Cirurgia (estimulação cerebral profunda, descompressão vascular)"]],
  esp: [["tba", "Toxina botulínica tipo A"], ["bac", "Baclofeno"], ["tiz", "Tizanidina"], ["bzd", "Diazepam ou clonazepam"], ["fenol", "Bloqueio com fenol"], ["fisio", "Fisioterapia ou terapia ocupacional"], ["ortese", "Órteses ou gesso seriado"], ["cir", "Cirurgia ortopédica ou rizotomia"]],
};
/* fem: só faz sentido quando o paciente não é do sexo masculino */
export const exclusao = {
  dis: [
    { id: "grav", t: "Gravidez", fem: true },
    { id: "amam", t: "Amamentação", fem: true },
    { id: "hiper", t: "Hipersensibilidade à TBA ou a um de seus componentes" },
    { id: "neuro", t: "Doença neuromuscular associada (por exemplo, doenças do neurônio motor, miastenia grave)" },
    { id: "amino", t: "Uso concomitante de potencializador do bloqueio neuromuscular, como aminoglicosídeo" },
    { id: "antic", t: "Presença provável de anticorpos contra a TBA, definida por perda de resposta terapêutica após um determinado número de aplicações em paciente com melhora inicial" },
    { id: "anq", t: "Perda definitiva de amplitude articular por anquilose ou retração tendínea" },
  ],
  esp: [
    { id: "hiper", t: "Hipersensibilidade a um ou mais componentes da formulação das apresentações de TBA" },
    { id: "gener", t: "Uso exclusivo para tratamento de espasticidade generalizada" },
    { id: "anq", t: "Perda definitiva da mobilidade articular por contratura fixa ou anquilose com grau 4 na EAM para o segmento a ser tratado" },
    { id: "neuro", t: "Doenças da junção neuromuscular (miastenia grave, síndrome de Lambert-Eaton)" },
    { id: "antic", t: "Desenvolvimento de anticorpos contra TBA" },
    { id: "infec", t: "Infecção no local de aplicação" },
    { id: "grav", t: "Gestação ou amamentação", fem: true },
    { id: "amino", t: "Uso concomitante de antibióticos aminoglicosídeos ou espectinomicina" },
    { id: "segui", t: "Impossibilidade de seguimento do acompanhamento médico e manutenção dos cuidados de reabilitação propostos" },
  ],
};

/* ================= EXAMES ================= */
export const exames = [
  { id: "bhcg", nome: "Beta-HCG sérico", val: 1, nota: "indivíduo com potencial gestacional" },
  { id: "laringo", nome: "Videolaringoscopia", val: null, nota: "obrigatória na distonia laríngea" },
  { id: "emg", nome: "Eletromiografia (EMG)", val: null, nota: "distonia cervical: EMG ou tomografia" },
  { id: "tccerv", nome: "Tomografia computadorizada (pescoço ou coluna cervical)", val: null, nota: "distonia cervical: EMG ou tomografia" },
];
/* códigos conferidos na tabela SIGTAP de 12/2026 (editáveis na tela) */
export const pedidos = [
  { id: "bhcg", nome: "Dosagem de gonadotrofina coriônica humana (Beta-HCG)", cod: "0202060217", ref: "bhcg", grupo: "lab" },
  { id: "laringo", nome: "Videolaringoscopia", cod: "0209040041", ref: "laringo", grupo: "imagem" },
  { id: "emg", nome: "Eletromiograma (EMG)", cod: "0211050067", ref: "emg", grupo: "imagem" },
  { id: "tcpesc", nome: "Tomografia computadorizada do pescoço", cod: "0206010052", ref: "tccerv", grupo: "imagem" },
  { id: "tccol", nome: "Tomografia computadorizada de coluna cervical", cod: "0206010010", ref: "tccerv", grupo: "imagem" },
];

/* ================= DOCUMENTOS E UNIDADES ================= */
export const documentos = {
  dis: [
    { id: "ident", nome: "Cópia do documento de identidade e CPF do paciente" },
    { id: "resid", nome: "Cópia do comprovante de residência (paciente ou responsável legal)", nota: "Se em nome de terceiros, preencher o formulário específico da SESAB." },
    { id: "exames", nome: "Exames", nota: "Beta-HCG se houver potencial gestacional; videolaringoscopia na distonia laríngea." },
    { id: "presc", nome: "Prescrição médica" },
    { id: "lme", nome: "LME adequadamente preenchido (renovar semestralmente)" },
    { id: "ter", nome: "Termo de Esclarecimento e Responsabilidade (TER)" },
    { id: "clinico", nome: "Formulário de acesso OU relatório médico" },
  ],
  esp: [
    { id: "cns", nome: "Cópia do Cartão Nacional de Saúde (CNS)" },
    { id: "ident", nome: "Cópia do documento de identidade e CPF do paciente" },
    { id: "resid", nome: "Cópia do comprovante de residência (paciente ou responsável legal)", nota: "Se em nome de terceiros, preencher o formulário específico da SESAB." },
    { id: "exames", nome: "Exames", nota: "Beta-HCG para mulher em idade fértil." },
    { id: "presc", nome: "Prescrição médica" },
    { id: "lme", nome: "LME adequadamente preenchido (renovar semestralmente)" },
    { id: "ter", nome: "Termo de Esclarecimento e Responsabilidade (TER)" },
    { id: "clinico", nome: "Relatório médico", nota: "O formulário de acesso é dispensado se o relatório trouxer todas as informações." },
  ],
};

export const unidades = [
  { papel: "Cadastro e aplicação — só pacientes do HUPES", nome: "HUPES — Hospital Universitário Professor Edgard Santos",
    end: "Rua Dr. Augusto Viana, s/n, Canela, Salvador - BA, 40110-060. Polo de infusão de imunobiológicos, CEAF, 1º subsolo",
    tel: "3283-8256 (farmácia)", horario: "cadastramento das 13h às 15h", email: "farmamn.hupes@ebserh.gov.br" },
  { papel: "Cadastro — capital e Região Metropolitana", nome: "CREASI — Centro de Referência Estadual de Atenção à Saúde do Idoso",
    end: "Av. Antônio Carlos Magalhães, s/n, Edf. Professor José Maria de Magalhães Netto, Salvador - BA, 41820-000",
    tel: "3354-3270 / 5739 / 5733", horario: "7h às 17h", email: "creasi.farmacia@saude.ba.gov.br" },
  { papel: "Aplicação — pacientes cadastrados no CREASI", nome: "CEPRED — Centro de Prevenção e Reabilitação de Deficiências",
    end: "Av. Antônio Carlos Magalhães, s/n, Centro de Atenção à Saúde Prof. Dr. José Maria de Magalhães Netto, Parque Bela Vista, Salvador - BA, 40279-700",
    tel: "(71) 3103-6212", horario: "7h às 18h" },
  { papel: "Aplicação — crianças do Martagão, com cadastro no CIMEB", nome: "Hospital Martagão Gesteira",
    end: "R. José Duarte, 114, Tororó, Salvador - BA, 40050-050", tel: "3232-3707 / 3032-3736", horario: "7h às 17h", email: "farmacia@martagaogesteira.org.br" },
  { papel: "Cadastro — interior", nome: "Bases Regionais de Saúde e Núcleos Regionais de Saúde (antigas DIRES)",
    end: "Enviam o processo pelo AFSESAB à COAFE. Depois do deferimento, a regional pede à COAFE, via SEI, o agendamento da aplicação em Salvador." },
];
