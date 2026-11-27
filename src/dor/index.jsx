/* Dor crônica — módulo da patologia (seções, modelo de dados, checklist e telas) */
import { ClipboardCheck, User, Gauge, FlaskConical, Pill, FileText, FileSignature, ListChecks, NotebookPen, Printer } from "lucide-react";
import { novaDor, derivar } from "./processo.js";
import { Visao, Paciente, Escalas, EscalasImpressas, Exames, Prescricao } from "./telas.jsx";
import { LME, Termo, Acesso, Relatorio, dadosLME } from "./documentos.jsx";
import { configSolicitacao } from "./textos.js";
import { dadosAPAC } from "../solicitacao.jsx";
import { ImprimirTudo as Base } from "../imprimirTudo.jsx";

const chk = (id) => (der) => der.checklist.find((c) => c.id === id)?.ok;

function ImprimirTudo(props) {
  const { pac, d, der, med } = props;
  const apac = dadosAPAC({ pac, med, solic: d.solic, ...configSolicitacao(pac, d, der) });
  const docs = [
    { id: "termo", nome: "Termo de esclarecimento e responsabilidade", falta: der.faltaTER, vias: true, render: (k) => <Termo key={k} {...props} /> },
    { id: "acesso", nome: "Formulário de acesso (páginas 1 e 2)", falta: der.faltaAcesso, render: (k) => <Acesso key={k} {...props} /> },
    { id: "escalas", nome: "Escalas de dor (diagrama, descritores, LANSS e DN4)", falta: der.faltaEscalas, render: (k) => <EscalasImpressas key={k} {...props} /> },
  ];
  return <Base {...props} docs={docs} dadosLME={dadosLME} apac={apac} />;
}

export const dor = {
  id: "dor",
  nome: "Dor crônica",
  ativo: true,
  rodape: "Critérios conforme o PCDT da Dor Crônica (Portaria Conjunta SAES/SAPS/SECTICS nº 1/2024) e orientações da SESAB/BA.",
  novo: novaDor,
  derivar,
  inteiros: ["exames"],
  secoes: [
    { id: "visao", nome: "O que pedir", icone: ClipboardCheck },
    { id: "paciente", nome: "Paciente e história", icone: User },
    { id: "escalas", nome: "Escalas de dor", icone: Gauge, ok: chk("escalas") },
    { id: "exames", nome: "Exames (monitoramento)", icone: FlaskConical },
    { id: "prescricao", nome: "Prescrição", icone: Pill, ok: chk("presc") },
    { id: "lme", nome: "LME", icone: FileText, ok: chk("lme") },
    { id: "termo", nome: "Termo de esclarecimento", icone: FileSignature, ok: chk("ter") },
    { id: "acesso", nome: "Formulário de acesso", icone: ListChecks, ok: (der) => der.faltaAcesso.length === 0 },
    { id: "relatorio", nome: "Relatório médico", icone: NotebookPen, ok: (der) => der.faltaRel.length === 0 },
    { id: "imprimir", nome: "Imprimir tudo", icone: Printer },
  ],
  /* renovação: mantém história, classificação e prescrição; zera escalas (reaplicar), datas e documentos gerados */
  renovar(old) {
    const novo = novaDor();
    return {
      ...old, tipo: "continuidade",
      form: { ...old.form, data: novo.form.data },
      esc: novo.esc,
      presc: { ...old.presc, data: novo.presc.data },
      lme: { ...old.lme, anamneseEditada: false, anamnese: "", geradoEm: null, data: novo.lme.data },
      termo: { ...old.termo, data: novo.termo.data },
      solic: { ...novo.solic }, rel: novo.rel, docs: novo.docs,
    };
  },
  render(sec, props) {
    switch (sec) {
      case "visao": return <Visao {...props} />;
      case "paciente": return <Paciente {...props} />;
      case "escalas": return <Escalas {...props} />;
      case "exames": return <Exames {...props} />;
      case "prescricao": return <Prescricao {...props} />;
      case "lme": return <LME {...props} />;
      case "termo": return <Termo {...props} />;
      case "acesso": return <Acesso {...props} />;
      case "relatorio": return <Relatorio {...props} />;
      case "imprimir": return <ImprimirTudo {...props} />;
      default: return null;
    }
  },
};
