import { Txt, Escolha, Cartao, Aviso, TextoPronto, Imprimir, Faltando, CabecalhoSESAB, Lacuna, X, fmt } from "../comum.jsx";
import { LME as LMEBase } from "../lmeTela.jsx";
import { apresentacoes, cids, tiposDor, degraus, terapiasPrevias } from "./dados.js";
import { anamneseLME, textoRelatorio, cidDesc } from "./textos.js";
import { CartaoClassificacao, CartaoPrevias } from "./telas.jsx";

/* ================= LME ================= */
export function dadosLME(pac, d, der, med) {
  const anamnese = d.lme.anamneseEditada ? d.lme.anamnese : anamneseLME(pac, d, der);
  return {
    cnes: med.cnes, estabelecimento: med.estabelecimento,
    nome: pac.nome, mae: pac.mae, peso: pac.peso, altura: pac.altura,
    meds: der.itens.map((i) => ({ lme: apresentacoes[i.ap].lme, meses: i.meses })), cid: d.cid, diagnostico: cidDesc(d.cid), anamnese,
    tratPrevio: der.tratPrevio, tratTexto: der.tratTexto,
    incapaz: pac.incapaz, responsavel: pac.responsavel,
    medico: med.nome, cnsMedico: med.cns, data: fmt(d.lme.data),
    preenchidoPor: d.lme.preenchidoPor, outroNome: d.lme.outroNome, outroCPF: d.lme.outroCPF,
    raca: pac.raca, etnia: pac.etnia, tel1: pac.tel1, tel2: pac.tel2,
    docTipo: d.lme.docTipo, docNumero: d.lme.docTipo === "CNS" ? pac.cns : pac.cpf, email: pac.email,
  };
}
export const LME = (props) => <LMEBase {...props} dadosLME={dadosLME} anamneseAuto={anamneseLME(props.pac, props.d, props.der)} />;

const Data = ({ iso }) => {
  const [ano, mes, dia] = (iso || "").split("-");
  return <b>{dia || "____"}/{mes || "____"}/{ano || "______"}</b>;
};
const C = ({ on }) => <span className="font-mono">({on ? "X" : " "})</span>;

/* ================= TERMO DE ESCLARECIMENTO E RESPONSABILIDADE ================= */
const TERMO_MEDS = [["cod", "Codeína"], ["mor", "Morfina"], ["met", "Metadona"], ["gbp", "Gabapentina"]];
const B = ({ children }) => <p className="mt-0.5">◷ {children}</p>;

export function Termo({ pac, d, up, der, med }) {
  const local = d.termo.local || med.cidade || "";
  const tem = (f) => der.fams.includes(f);
  const r = pac.incapaz || pac.responsavel ? pac : {};
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaTER} ok="Termo pronto para imprimir e assinar (em duas vias)." />
      <Cartao titulo="Lacunas do termo" sub="Nome do paciente, Cartão SUS, médico e medicamentos já vêm preenchidos.">
        <div className="space-y-3">
          <div>
            <span className="block text-[11px] text-slate-500 mb-1">Autoriza o Ministério da Saúde e as Secretarias de Saúde a usarem informações do tratamento, assegurado o anonimato? <span className="text-rose-500">*</span></span>
            <Escolha valor={d.termo.autoriza} onChange={(x) => up("termo.autoriza", x)} opcoes={[["sim", "Sim"], ["nao", "Não"]]} />
          </div>
          <div>
            <span className="block text-[11px] text-slate-500 mb-1">Medicamentos — da prescrição</span>
            <div className="flex flex-wrap gap-1.5 text-sm">
              {TERMO_MEDS.map(([f, n]) => <span key={f} className={"px-2.5 py-1 rounded-lg border " + (tem(f) ? "bg-teal-50 border-teal-300 text-teal-800 font-semibold" : "border-slate-200 text-slate-400")}>{n}</span>)}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Txt rot="Local" ph={med.cidade || "cidade"} valor={d.termo.local} onChange={(x) => up("termo.local", x)} />
            <Txt rot="Data do atendimento" tipo="date" valor={d.termo.data} onChange={(x) => up("termo.data", x)} />
          </div>
        </div>
      </Cartao>
      <Imprimir label="Gerar PDF / imprimir termo" />
    </div>

    <div className="hidden print:block text-black text-[10.5px] leading-[1.3]">
      <CabecalhoSESAB variante="atual" />
      <div className="text-center font-bold text-[12.5px]">TERMO DE ESCLARECIMENTO E RESPONSABILIDADE</div>
      <div className="text-center font-bold text-[11.5px] mb-2">Dor Crônica – Codeína, Gabapentina, Metadona, Morfina</div>
      <div className="text-justify">
        <p>
          Eu, <Lacuna v={pac.nome} w="280px" /> (nome do(a) paciente), declaro ter sido informado(a) claramente sobre os benefícios, riscos,
          contraindicações, principais efeitos adversos relacionados ao uso de codeína, morfina, metadona e gabapentina, indicados para o tratamento
          da <b>dor crônica</b>. Os termos médicos foram explicados e todas as dúvidas foram resolvidas pelo médico <Lacuna v={med.nome} w="260px" /> (nome
          do médico prescritor). Assim, declaro que fui claramente informado(a) de que os medicamentos que passo a receber podem trazer as seguintes
          melhoras: Alívio da dor; Melhora da qualidade de vida.
        </p>
        <p className="mt-2">Fui também claramente informado(a) a respeito das seguintes contraindicações, potenciais efeitos adversos e riscos:</p>
        <B>Codeína: contraindicações - diarreia associada a colite pseudomembranosa causada por uso de cefalosporinas, lincomicina ou penicilina e diarreia
          causada por envenenamento e dependência de drogas (incluindo alcoolismo). Eventos adversos mais comuns - sonolência, constipação intestinal, náusea
          e vômitos nas primeiras doses, reações alérgicas, dificuldade de respirar, confusão mental, visão dupla ou nublada, boca seca, perda de apetite,
          dificuldade para urinar.</B>
        <B>Morfina: contraindicações - gravidez, insuficiência respiratória, hipertensão intracraniana, insuficiência renal e hepática. Eventos adversos mais
          comuns - sedação (pode durar de 3 a 5 dias, melhorando a partir de então), náusea e vômitos, dificuldade de respirar (pacientes com câncer
          desenvolvem rápida tolerância); constipação intestinal; confusão mental (pode ocorrer nos primeiros dias de tratamento) e retenção urinária.</B>
        <B>Metadona: contraindicação - insuficiência respiratória grave. Eventos adversos mais comuns - dificuldade para respirar, delírio, tontura, náusea e
          vômitos, suor excessivo.</B>
        <B>Gabapentina: contraindicações – pacientes com hipersensibilidade à gabapentina ou a outros componentes da fórmula e mulheres grávidas. Eventos
          adversos mais comuns - aumento do apetite, ganho de peso, tontura, incoordenação, dor de cabeça, tremor, cansaço, náusea, comportamento agressivo
          (em crianças).</B>
        <p className="mt-2">
          Não se sabe ainda ao certo os riscos do uso de codeína, morfina, metadona, omeprazol e gabapentina na gravidez; portanto, caso engravide, devo
          avisar imediatamente o médico. O uso de qualquer dos opioides requer maiores precauções e cuidados em grávidas, em pacientes que estão amamentando,
          em idosos e em crianças. As habilidades motoras e a capacidade física necessárias para o desempenho de tarefas potencialmente perigosas, como
          conduzir veículos ou operar máquinas, podem ficar comprometidas. Quando não forem possíveis a prevenção e o tratamento dos eventos adversos, o
          medicamento deverá ser suspenso, em conformidade com a decisão médica. Os analgésicos opiáceos não causam dependência facilmente; não causam
          depressão respiratória clinicamente significante em pacientes com câncer, mesmo com doença pulmonar obstrutiva crônica (DPOC); não aceleram a
          morte nem deixam o paciente alheio ao ambiente em que está inserido.
        </p>
        <p className="mt-2">
          Estou ciente de que este medicamento somente pode ser utilizado por mim, comprometendo-me a devolvê-lo caso não queira ou não possa utilizá-lo ou se
          o tratamento for interrompido. Sei também que continuarei ser atendido(a), inclusive em caso de desistir de usar o medicamento. Meu tratamento
          constará de um ou mais dos seguintes medicamentos:
        </p>
        <p>{TERMO_MEDS.map(([f, n]) => <span key={f} className="mr-4"><X on={tem(f)} /> {n}</span>)}</p>
        <p className="mt-2">Autorizo o Ministério da Saúde e as Secretarias de Saúde a fazerem uso de informações relativas ao meu tratamento, desde que assegurado
          o anonimato. <X on={d.termo.autoriza === "sim"} /> Sim <X on={d.termo.autoriza === "nao"} /> Não</p>
      </div>
      <table className="w-full border-collapse border border-black mt-2 text-[10.5px]">
        <tbody>
          <tr><td className="border border-black px-2 py-0.5"><div className="flex justify-between gap-4"><span>Local: <b>{local}</b></span><span>Data do Atendimento: <Data iso={d.termo.data} /></span></div></td></tr>
          <tr><td className="border border-black px-2 py-0.5"><div className="flex justify-between gap-4"><span>Nome do paciente: <b>{pac.nome}</b></span><span>Cartão SUS Nº: <b>{pac.cns}</b></span></div></td></tr>
          <tr><td className="border border-black px-2 py-0.5"><div className="flex justify-between gap-4"><span>Nome do responsável legal: <b>{r.responsavel}</b></span><span>Doc de Ident. <b>{r.respDoc}</b></span></div></td></tr>
          <tr><td className="border border-black px-2 pt-7 pb-0.5 text-center"><div className="w-96 mx-auto border-t border-black pt-0.5">Assinatura do paciente ou do responsável legal</div></td></tr>
          <tr><td className="border border-black px-2 pt-7 pb-0.5 text-center"><div className="w-96 mx-auto border-t border-black pt-0.5">Assinatura e carimbo médico responsável{med.crm ? ` — CRM ${med.crm}/${med.uf}` : ""}</div></td></tr>
        </tbody>
      </table>
      <p className="text-[8.5px] font-bold mt-1">
        Observação: Este Termo é obrigatório ao se solicitar o fornecimento de medicamento do Componente Especializado da Assistência Farmacêutica e deverá
        ser preenchido em duas vias: uma será arquivada na farmácia, e a outra, entregue ao usuário ou ao seu responsável legal.
      </p>
    </div>
    </>
  );
}

/* ================= FORMULÁRIO DE ACESSO (SESAB, atualizado 2025) ================= */
function Cabecalho({ pac, med, data }) {
  return (
    <table className="w-full border border-black font-bold text-[10.5px] mb-2"><tbody>
      <tr><td className="px-2 pt-1">Nome do Paciente: <span className="font-normal">{pac.nome}</span></td><td className="px-2 pt-1 w-40">Data: <Data iso={data} /></td></tr>
      <tr><td className="px-2 pb-1">Médico Responsável: <span className="font-normal">{med.nome}</span></td><td className="px-2 pb-1">CRM: <span className="font-normal mr-3">{med.crm}</span> UF: <span className="font-normal">{med.uf}</span></td></tr>
    </tbody></table>
  );
}

export function Acesso(props) {
  const { pac, d, up, der, med } = props;
  const f = d.form, p = f.previas || {}, sc = der.sc;
  const Linha = ({ k, nome }) => (
    <div className="flex gap-1"><span className="shrink-0"><C on={p[k]?.on} /> {nome}, indicar dosagem e tempo de uso:</span>
      <span className="flex-1 border-b border-black min-w-[80px]">{p[k]?.on ? p[k]?.txt : ""}</span></div>
  );
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaAcesso} ok="Formulário completo — gere o PDF (páginas 1 e 2) e anexe as escalas." />
      {der.contraind && <Aviso tom="rose">{der.proibidas.length ? `Associação não permitida: ${der.proibidas.join(", ")}. ` : ""}{f.intolerancia ? "Intolerância ou contraindicação marcada." : ""}</Aviso>}
      <Aviso tom="slate">Os blocos abaixo são os mesmos de Paciente e história. As escalas (páginas 3 a 6 do formulário) saem pela aba Escalas e no Imprimir tudo.</Aviso>
      <Cartao titulo="1.0 CID-10">
        <div className="grid sm:grid-cols-2 gap-1.5">
          {cids.map((c) => <button key={c.cod} onClick={() => up("cid", d.cid === c.cod ? "" : c.cod)}
            className={"text-left px-3 py-2 rounded-lg text-sm border " + (d.cid === c.cod ? "bg-teal-50 border-teal-300 text-teal-800" : "bg-white border-slate-200 text-slate-600")}><b>{c.cod}</b> {c.desc}</button>)}
        </div>
      </Cartao>
      <CartaoClassificacao {...props} />
      <CartaoPrevias {...props} />
      <Txt className="max-w-[12rem]" rot="Data" tipo="date" valor={f.data} onChange={(x) => up("form.data", x)} />
      <Imprimir label="Gerar PDF / imprimir formulário" />
    </div>

    <div className="hidden print:block text-black text-[10.5px] leading-[1.35]">
      <CabecalhoSESAB variante="atual" />
      <div className="text-center font-bold text-[12px] mb-2">FORMULÁRIO DE ACESSO AOS MEDICAMENTOS PARA TRATAMENTO DA DOR CRÔNICA</div>
      <Cabecalho pac={pac} med={med} data={f.data} />
      <div className="border border-black px-3 py-2">
        <p className="font-bold font-serif text-[12px]">Declaro para fins de solicitação de medicamentos para o tratamento de Dor Crônica que o referido paciente apresenta os seguintes critérios relacionados abaixo:</p>
        <p className="font-bold mt-2">1.0 CRITÉRIOS GERAIS DE INCLUSÃO (Preenchimento obrigatório)<br />Assinalar o CID-10 correspondente para dor crônica?</p>
        {cids.map((c) => <div key={c.cod}><C on={d.cid === c.cod} /> {c.cod} {c.desc}</div>)}
        <p className="font-bold mt-2">1.1 Qual a duração da dor?</p>
        <div><C on={f.duracao === "menos"} /> Menos de 3 meses.</div>
        <div><C on={f.duracao === "mais"} /> Mais de 3 meses.</div>
        <p className="font-bold mt-2">1.2 Qual o tipo de dor?</p>
        {tiposDor.filter(([id]) => id !== "oa").map(([id, n]) => <div key={id}><C on={f.tipoDor === id} /> {n}</div>)}
        <div><C on={f.tipoDor === "oa"} /> Osteoartrite. Especificar: <C on={f.tipoDor === "oa" && f.oaLocal?.joelho} /> joelho ou <C on={f.tipoDor === "oa" && f.oaLocal?.quadril} /> quadril</div>
        <p className="font-bold mt-2">1.3 Qual ou quais as Escalas utilizadas? (anexar escala ao processo):</p>
        <div><C on={sc.lanssOk} /> Escala de LANSS (ajuda a determinar como os nervos que carregam a informação de dor estão funcionando){sc.lanssOk ? ` — escore ${sc.lanssTotal}/24` : ""}</div>
        <div><C on={sc.dn4Ok} /> DN4 (para diferenciar a dor nociceptiva da dor neuropática por meio da aplicação do questionário DN4){sc.dn4Ok ? ` — escore ${sc.dn4Total}/10` : ""}</div>
        <p className="font-bold mt-2">1.4 O paciente apresenta intolerância ou contraindicação ao medicamento solicitado?</p>
        <div><C on={f.intolerancia === true} /> Sim</div>
        <div><C on={f.intolerancia === false} /> Não</div>
        <p className="font-bold mt-2">1.5 APENAS PARA DOR ONCOLÓGICA:<br />Qual o degrau da escada analgésica da dor?</p>
        {degraus.map(([id, n]) => <div key={id}><C on={f.tipoDor === "oncologica" && f.degrau === id} /> {n}</div>)}
        <div className="h-4" />
      </div>

      <div style={{ breakBefore: "page" }} />
      <CabecalhoSESAB variante="atual" />
      <p className="font-bold">2.0 DESCREVER TERAPIA MEDICAMENTOSA PRÉVIA (Campo de preenchimento obrigatório):</p>
      {Object.entries(terapiasPrevias).map(([t, sec]) => (
        <div key={t} className="mt-2.5">
          <p className="font-bold">{sec.titulo.replace(/^(\d\.\d) /, "$1 Qual a ou as terapias prévia já utilizada para ")}? Qual ou quais os medicamentos usados anteriormente e o tempo de uso?</p>
          {sec.itens.map((nome, i) => <Linha key={i} k={`${t}:${i}`} nome={nome} />)}
          {t === "mista"
            ? <div className="flex gap-1"><span className="shrink-0">Indicar nome e dosagem do ou dos medicamento(os):</span><span className="flex-1 border-b border-black">{p[`${t}:outros`]?.on ? p[`${t}:outros`]?.txt : ""}</span></div>
            : <div className="flex gap-1"><span className="shrink-0"><C on={p[`${t}:outros`]?.on} /> Outros, indicar nome e dosagem do medicamento:</span><span className="flex-1 border-b border-black">{p[`${t}:outros`]?.on ? p[`${t}:outros`]?.txt : ""}</span></div>}
        </div>
      ))}
      {der.tratPrevio === false && <p className="mt-2 italic">Sem tratamento medicamentoso prévio.</p>}
      <div className="mt-14 w-80 mx-auto border-t border-black text-center font-bold pt-0.5">Assinatura e carimbo do médico</div>
    </div>
    </>
  );
}

/* ================= RELATÓRIO MÉDICO ================= */
export function Relatorio({ pac, d, up, der, med }) {
  const texto = textoRelatorio(pac, d, der, med);
  const usado = () => up("rel.usadoEm", new Date().toISOString());
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Aviso tom="slate">O relatório substitui o formulário de acesso. Reúne CID-10, história clínica, escalas, tratamento realizado, critério de inclusão e ausência de exclusão e contraindicação — puxados das outras abas. As escalas continuam obrigatórias.</Aviso>
      <Faltando itens={der.faltaRel.filter((x) => !x.startsWith("copiar"))} ok="Relatório com todos os elementos exigidos." />
      <Txt area linhas={3} rot="Texto adicional (opcional, entra antes da assinatura)" valor={d.rel.extra} onChange={(x) => up("rel.extra", x)} />
      <TextoPronto texto={texto} linhas={22} onUsado={usado} />
      <Imprimir label="Imprimir relatório" onClick={usado} />
      {d.rel.usadoEm && <p className="text-[11px] text-slate-400 text-center">Usado em {new Date(d.rel.usadoEm).toLocaleString("pt-BR")}.</p>}
    </div>
    <div className="hidden print:block text-black text-[12px]">
      {(med.estabelecimento || med.endereco) && (
        <div className="text-center border-b border-black pb-2 mb-4">
          <div className="font-bold text-[13px]">{med.estabelecimento}</div>
          {med.endereco && <div className="text-[10px]">{med.endereco}</div>}
        </div>
      )}
      <pre className="whitespace-pre-wrap font-sans leading-relaxed">{texto}</pre>
      <div className="mt-16 w-80 mx-auto border-t border-black text-center text-[10px] pt-1">Carimbo e assinatura do médico</div>
    </div>
    </>
  );
}
