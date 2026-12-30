/* Distonias e espasticidade (toxina botulínica) — módulo da patologia. d.quadro escolhe o PCDT e os documentos. */
import { ClipboardCheck, User, FlaskConical, Syringe, Pill, FileText, FileSignature, ListChecks, NotebookPen, Printer } from "lucide-react";
import { novaToxina, derivar } from "./processo.js";
import { Visao, Paciente, Exames, Plano, Prescricao } from "./telas.jsx";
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
    { id: "acesso", nome: "Formulário de acesso", falta: der.faltaAcesso, render: (k) => <Acesso key={k} {...props} /> },
  ];
  return <Base {...props} docs={docs} dadosLME={dadosLME} apac={apac} />;
}

export const toxina = {
  id: "distonia",
  nome: "Distonias e espasticidade",
  ativo: true,
  rodape: "Critérios conforme os PCDTs de Distonias e Espasmo Hemifacial (Portaria Conjunta nº 1/2017) e de Espasticidade (nº 5/2022) e orientações da SESAB/BA. Faixas de dose da espasticidade: bulas de Botox e Dysport.",
  novo: novaToxina,
  derivar,
  inteiros: ["exames"],
  secoes: [
    { id: "visao", nome: "O que pedir", icone: ClipboardCheck },
    { id: "paciente", nome: "Paciente e história", icone: User },
    { id: "exames", nome: "Exames", icone: FlaskConical, ok: (der) => chk("exames")(der) ?? null },
    { id: "plano", nome: "Plano de aplicação", icone: Syringe, ok: (der) => !der.faltaPlano.length },
    { id: "prescricao", nome: "Prescrição", icone: Pill, ok: chk("presc") },
    { id: "lme", nome: "LME", icone: FileText, ok: chk("lme") },
    { id: "termo", nome: "Termo de esclarecimento", icone: FileSignature, ok: chk("ter") },
    { id: "acesso", nome: "Formulário de acesso", icone: ListChecks, ok: (der) => !der.faltaAcesso.length },
    { id: "relatorio", nome: "Relatório médico", icone: NotebookPen, ok: (der) => !der.faltaRel.length },
    { id: "imprimir", nome: "Imprimir tudo", icone: Printer },
  ],
  /* renovação: mantém história, critérios, plano e prescrição; pede data e resposta da última aplicação */
  renovar(old) {
    const novo = novaToxina();
    const previas = { ...old.form.previas };
    if (old.presc.itens?.length && !previas.tba?.on) previas.tba = { on: true, txt: "em uso" };
    return {
      ...old, tipo: "continuidade",
      hist: { ...old.hist, ultima: "", resposta: "", adversos: "" },
      form: { ...old.form, previas, data: novo.form.data },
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
      case "exames": return <Exames {...props} />;
      case "plano": return <Plano {...props} />;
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
