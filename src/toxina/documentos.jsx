import { Txt, Escolha, Cartao, Aviso, TextoPronto, Imprimir, Faltando, CabecalhoSESAB, Lacuna, fmt } from "../comum.jsx";
import { LME as LMEBase } from "../lmeTela.jsx";
import { apresentacoes, ashworth, quadros } from "./dados.js";
import { anamneseLME, textoRelatorio, cidDesc } from "./textos.js";
import { Alertas, CartaoAshworth, CartaoCriterios, CartaoExclusao } from "./telas.jsx";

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
const resp = (pac) => (pac.incapaz || pac.responsavel ? pac : {});
const C = ({ on }) => <span className="font-mono font-bold whitespace-pre">({on ? "X" : " "})</span>;
const TD = "border border-black px-2 py-0.5";
const Li = ({ children }) => <p className="pl-5 -indent-3">•&ensp;{children}</p>;
const Assin = ({ children, alto = "pt-9" }) => <div className={alto + " pb-1"}><div className="w-80 mx-auto border-t border-black text-center pt-0.5">{children}</div></div>;

/* ================= TERMO DE ESCLARECIMENTO E RESPONSABILIDADE ================= */
function TermoDistonia({ pac, d, med }) {
  const r = resp(pac);
  return (
    <div className="hidden print:block text-black text-[12px] leading-[1.45]">
      <CabecalhoSESAB variante="simples" />
      <div className="text-center font-bold text-[13px] leading-relaxed mb-4">
        TERMO DE ESCLARECIMENTO E RESPONSABILIDADE<br /><span className="text-[11.5px]">DISTONIAS FOCAIS E ESPASMO HEMIFACIAL<br />TOXINA BOTULÍNICA TIPO A</span>
      </div>
      <div className="text-justify">
        <p>Eu, <Lacuna v={pac.nome} w="320px" /> (nome do(a) paciente), declaro ter sido informado(a) claramente sobre os benefícios, riscos,
          contraindicações e principais efeitos adversos relacionados ao uso do medicamento toxina botulínica tipo A, indicado para o tratamento da
          distonia e espasmo hemifacial.</p>
        <p>Os termos médicos foram explicados e todas as minhas dúvidas foram resolvidas pelo médico <Lacuna v={med.nome} w="320px" /> (nome do médico
          que prescreve). Assim, declaro que:</p>
        <p>Fui claramente informado(a) de que o medicamento que passo a receber pode trazer as seguintes melhorias:</p>
        <Li>Diminuição da frequência e intensidade dos espasmos (contração involuntária do músculo);</Li>
        <Li>Diminuição da dor ou do desconforto ocasionados pelas contrações;</Li>
        <Li>Melhora da atividade funcional e da qualidade de vida.</Li>
        <p>Fui também claramente informado(a) a respeito das seguintes contraindicações, potenciais efeitos adversos e riscos:</p>
        <Li>Não se sabe ao certo os riscos do uso deste medicamento na gravidez; portanto, caso engravide, devo avisar imediatamente ao meu médico;</Li>
        <Li>O principal efeito desagradável é dor no local de aplicação da injeção;</Li>
        <Li>Os efeitos adversos variam de acordo com o local de aplicação. Os mais relatados nas distonias são tontura, fraqueza geral, cansaço,
          sonolência, mal-estar geral, dificuldade para engolir, náusea, boca seca, dor de cabeça e irritabilidade; no blefaroespasmo (espasmo de
          pálpebra) e no espasmo hemifacial, são irritação nos olhos, lacrimejamento, relaxamento e inchaço da pálpebra, visão turva e tonturas.</Li>
        <p>Conforme a marca comercial utilizada, a dose da toxina botulínica pode ser ajustada, e devo procurar orientação do médico ou farmacêutico em
          caso de dúvida.</p>
        <p>Estou ciente de que este medicamento somente pode ser utilizado por mim, comprometendo-me a devolvê-lo caso não queira ou não possa
          utilizá-lo ou se o tratamento for interrompido.</p>
        <p>Autorizo o Ministério da Saúde e as Secretarias de Saúde a fazer uso de informações relativas ao meu tratamento, desde que assegurado o anonimato.</p>
        <p><C on={d.termo.autoriza === "sim"} /> Sim <C on={d.termo.autoriza === "nao"} /> Não</p>
      </div>
      <table className="w-full border-collapse border border-black mt-2">
        <tbody>
          <tr><td className={TD} colSpan={3}><div className="flex justify-between gap-4"><span>Nome do paciente: <b>{pac.nome}</b></span><span>Data do Atendimento: <Data iso={d.termo.data} /></span></div></td></tr>
          <tr><td className={TD} colSpan={3}><div className="flex justify-between gap-4"><span>Nome do responsável legal: <b>{r.responsavel}</b></span><span className="min-w-[11rem]">Doc. de Ident.: <b>{r.respDoc}</b></span></div></td></tr>
          <tr><td className="border border-black" colSpan={3}><Assin>Assinatura do paciente ou do responsável legal</Assin></td></tr>
          <tr><td className={TD}>Médico Responsável: <b>{med.nome}</b></td><td className={TD + " w-32"}>CRM: <b>{med.crm}</b></td><td className={TD + " w-20"}>UF: <b>{med.uf}</b></td></tr>
          <tr><td className="border border-black" colSpan={3}><Assin>Assinatura e carimbo do médico</Assin></td></tr>
        </tbody>
      </table>
      <p className="font-bold text-[10px] mt-2 text-justify">{OBS}</p>
    </div>
  );
}
const OBS = "Observação: Este Termo é obrigatório ao se solicitar o fornecimento de medicamento do Componente Especializado da Assistência Farmacêutica e deverá ser preenchido em duas vias: uma será arquivada na farmácia, e a outra, entregue ao usuário ou ao seu responsável legal.";

function TermoEspasticidade({ pac, d, med }) {
  const r = resp(pac);
  return (
    <div className="hidden print:block text-black text-[11.5px] leading-[1.4]">
      <CabecalhoSESAB />
      <div className="text-center font-bold text-[13px] leading-relaxed mb-4">TERMO DE ESCLARECIMENTO E RESPONSABILIDADE<br />Espasticidade<br />Toxina botulínica tipo A</div>
      <div className="text-justify">
        <p>Eu, <Lacuna v={pac.nome} w="320px" /> (nome do(a) paciente), declaro ter sido informado(a) claramente sobre os benefícios, riscos,
          contraindicações e principais efeitos adversos relacionados ao uso do medicamento toxina botulínica tipo A, indicado para o tratamento da
          espasticidade. Os termos médicos foram explicados e todas as minhas dúvidas foram esclarecidas pelo médico <Lacuna v={med.nome} w="300px" /> (nome
          do médico que prescreve). Assim, declaro que fui claramente informado(a) de que o medicamento que passo a receber pode trazer os seguintes benefícios:</p>
        <Li>Melhora da atividade funcional (locomoção, atividades da vida diária);</Li>
        <Li>Prevenção de contratura e deformidades nas articulações (juntas);</Li>
        <Li>Diminuição da dor;</Li>
        <Li>Facilitação no uso de órteses e na realização dos cuidados de higiene;</Li>
        <Li>Diminuição da frequência e gravidade dos espasmos;</Li>
        <Li>Redução do uso de medicamentos antiespásticos;</Li>
        <Li>Redução do número de procedimentos de reabilitação.</Li>
        <p className="mt-2">Fui também claramente informado(a) a respeito das contraindicações, dos potenciais efeitos adversos e dos riscos a seguir:</p>
        <Li>Não se sabe ao certo os riscos do uso deste medicamento na gravidez; portanto, caso engravide, devo avisar imediatamente ao meu médico;</Li>
        <Li>O principal efeito desagradável é dor no local de aplicação da injeção;</Li>
        <Li>Os efeitos adversos são pouco frequentes. Estima-se que a cada 100 pacientes que recebem o medicamento, apenas três terão algum tipo de
          reação. Já foram relatados fraqueza, náusea, coceira, dor de cabeça, alergias na pele, mal-estar geral, febre e dor no corpo.</Li>
        <p>Fui também informado(a) que este medicamento não tem por objetivo curar a doença que originou a espasticidade. Conforme a marca comercial
          utilizada, a dose da toxina botulínica pode ser ajustada, e devo procurar orientação do médico ou farmacêutico em caso de dúvida.</p>
        <p>Estou ciente de que este medicamento somente pode ser utilizado por mim, comprometendo-me a devolvê-lo caso não queira ou não possa
          utilizá-lo, ou se o tratamento for interrompido. Sei também que continuarei a ser atendido(a), inclusive em caso de eu desistir de usar o medicamento.</p>
        <p className="mt-2">Autorizo o Ministério da Saúde e as Secretarias de Saúde a fazer uso de informações relativas ao meu tratamento, desde que assegurado o anonimato.</p>
        <p><C on={d.termo.autoriza === "sim"} /> Sim <C on={d.termo.autoriza === "nao"} /> Não</p>
      </div>
      <table className="w-full border-collapse border border-black mt-2">
        <tbody>
          <tr><td className={TD} colSpan={3}><div className="flex justify-between gap-4"><span>Local: <b>{med.cidade}</b></span><span>Data: <Data iso={d.termo.data} /></span></div></td></tr>
          <tr><td className={TD} colSpan={3}><div className="flex justify-between gap-4"><span>Nome do paciente: <b>{pac.nome}</b></span><span>Data de Nascimento: <Data iso={pac.nascimento} /></span></div></td></tr>
          <tr><td className={TD} colSpan={3}>Cartão Nacional de Saúde: <b>{pac.cns}</b></td></tr>
          <tr><td className={TD} colSpan={3}><div className="flex justify-between gap-4"><span>Nome do responsável legal: <b>{r.responsavel}</b></span><span className="min-w-[14rem]">Identidade do responsável: <b>{r.respDoc}</b></span></div></td></tr>
          <tr><td className="border border-black" colSpan={3}><Assin>Assinatura do paciente ou do responsável legal</Assin></td></tr>
          <tr><td className={TD}>Médico Responsável: <b>{med.nome}</b></td><td className={TD + " w-32"}>CRM: <b>{med.crm}</b></td><td className={TD + " w-24"}>UF: <b>{med.uf}</b></td></tr>
          <tr><td className="border border-black" colSpan={3}><Assin>Assinatura e carimbo do médico</Assin></td></tr>
        </tbody>
      </table>
      <p className="text-[10px] mt-2 text-justify">{OBS}</p>
    </div>
  );
}

export function Termo(props) {
  const { d, up, der } = props;
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaTER} ok="Termo pronto para imprimir e assinar (em duas vias)." />
      <Cartao titulo={`Lacunas do termo — ${der.q.pcdt}`} sub="Nome do paciente, médico e CRM já vêm preenchidos.">
        <div className="space-y-3">
          <div>
            <span className="block text-[11px] text-slate-500 mb-1">Autoriza o Ministério da Saúde e as Secretarias de Saúde a usarem informações do tratamento, assegurado o anonimato? <span className="text-rose-500">*</span></span>
            <Escolha valor={d.termo.autoriza} onChange={(x) => up("termo.autoriza", x)} opcoes={[["sim", "Sim"], ["nao", "Não"]]} />
          </div>
          <Txt className="max-w-[12rem]" rot={der.dis ? "Data do atendimento" : "Data"} tipo="date" valor={d.termo.data} onChange={(x) => up("termo.data", x)} />
        </div>
      </Cartao>
      <Imprimir label="Gerar PDF / imprimir termo" />
    </div>
    {der.dis ? <TermoDistonia {...props} /> : <TermoEspasticidade {...props} />}
    </>
  );
}

/* ================= FORMULÁRIO DE ACESSO =================
   Transcrição dos modelos da SESAB. Os dois impressos citam a Portaria Conjunta nº 2/2017; o PCDT de distonias é o da nº 1/2017
   e o de espasticidade, o da nº 5/2022. Mantido como no original para não divergir do modelo que a farmácia confere. */
const Cids = ({ q, sel }) => quadros[q].cids.map((c) => <p key={c.cod}><C on={sel === c.cod} /> {c.cod} {c.desc}</p>);
const FIM = { 0: "(0);", 1: " (1);", "1+": " (1+);", 2: " (2)", 3: " (3)", 4: " (4)" };
const Eam = ({ sel }) => ashworth.map(([g, t]) => <p key={g}><C on={sel === g} /> {t}{FIM[g]}</p>);

function FormDistonia({ pac, d, med }) {
  const f = d.form, t = (id) => !!f.formas?.[id];
  const focal = ["blef", "oro", "lar", "cerv", "membro"].some(t);
  const CX = "border border-black px-1.5 py-1.5 font-bold";
  return (
    <div className="hidden print:block text-black text-[11.5px] leading-[1.35]">
      <CabecalhoSESAB variante="simples" />
      <div className="text-center font-bold mb-3">Formulário de acesso ao medicamento para Distonias e Espasmo Hemifacial.<br />PORTARIA CONJUNTA Nº 2, DE 29 DE MAIO DE 2017.<br />TOXINA BOTULÍNICA</div>
      <div className="mb-3">
        <div className={CX}><div className="flex justify-between gap-4"><span>Nome do Paciente: <span className="font-normal">{pac.nome}</span></span><span>Data do Atendimento: <Data iso={f.data} /></span></div></div>
        <div className={CX + " border-t-0"}><div className="flex justify-between gap-4"><span>Médico Responsável: <span className="font-normal">{med.nome}</span></span><span>CRM: <span className="font-normal mr-6">{med.crm}</span> UF: <span className="font-normal">{med.uf}</span></span></div></div>
      </div>
      <p className="font-bold mb-2">1. Classificação Estatística Internacional de Doenças e Problemas Relacionados à Saúde (CID-10)</p>
      <p className="font-bold">1-Selecionar em qual o CID o paciente se enquadra:</p>
      <Cids q="dis" sel={d.cid} />
      <p className="font-bold mt-3">2. Em qual seguimento da Escala de Ashworth modificada (EAM) o paciente se enquadra:</p>
      <Eam sel={f.ashworth} />
      <p className="font-bold mt-3">3. O paciente apresenta as condições a seguir?</p>
      <p className="mb-1">O paciente apresenta uma das formas abaixo, de acordo com os critérios diagnósticos descritos no Protocolo:</p>
      <div className="font-bold leading-[1.5]">
        <p><C on={focal} /> Distonias focais: -</p>
        <p><C on={t("blef")} /> Blefaroespasmo; -</p>
        <p><C on={t("oro")} /> distonia oromandibular; -</p>
        <p><C on={t("lar")} /> distonia laríngea; -</p>
        <p><C on={t("cerv")} /> distonia cervical; -</p>
        <p><C on={t("membro")} /> distonia de membro; -</p>
        <p><C on={t("segm")} /> distonias segmentares; ou -</p>
        <p><C on={t("hemi")} /> espasmo hemifacial.</p>
      </div>
      <p className="font-bold mt-3">4. Confirmo que o paciente em questão não apresenta as situações abaixo listadas que são consideradas critérios de exclusão do PCDT de Distonia e Espasmo Hemifacial:</p>
      <Li>Gravidez;</Li>
      <Li>Amamentação;</Li>
      <Li>Hipersensibilidade à TBA ou a um de seus componentes;</Li>
      <Li>Doença neuromuscular associada (por exemplo, doenças do neurônio motor, miastenia grave);</Li>
      <Li>Uso concomitante de potencializador do bloqueio neuromuscular, como aminoglicosídeo;</Li>
      <Li>Presença provável de anticorpos contra a TBA, definida por perda de resposta terapêutica após um determinado número de aplicações em paciente com melhora inicial; ou</Li>
      <Li>Perda definitiva de amplitude articular por anquilose ou retração tendínea.</Li>
      <div className="font-bold"><Assin alto="pt-14">Assinatura do médico assistente e carimbo</Assin></div>
    </div>
  );
}

const N = ({ children }) => <span className="font-normal">{children}</span>;
function FormEspasticidade({ pac, d, der, med }) {
  const f = d.form, e = f.excl || {};
  const CX = "border border-black px-1.5 py-1 font-bold flex justify-between gap-4";
  const marcou = (id) => der.excluidos.some((x) => x.id === id);
  return (
    <div className="hidden print:block text-black text-[11px] leading-[1.32]">
      <CabecalhoSESAB />
      <div className="text-center font-bold mb-2"><span className="text-[14px]">Formulário de acesso ao medicamento para Espasticidade</span><br />PORTARIA CONJUNTA Nº 2, DE 29 DE MAIO DE 2017<br />TOXINA BOTULÍNICA</div>
      <div className="mb-2">
        <div className={CX}><span>Nome do Paciente: <N>{pac.nome}</N></span><span className="min-w-[6rem]">Idade: <N>{der.idade}</N></span></div>
        <div className={CX + " border-t-0"}><span>Cartão Nacional de Saúde: <N>{pac.cns}</N></span><span className="min-w-[12rem]">CPF: <N>{pac.cpf}</N></span></div>
        <div className={CX + " border-t-0"}><span>Médico Responsável: <N>{med.nome}</N></span><span className="min-w-[12rem]">CRM: <N>{med.crm}</N>&emsp;&emsp;UF: <N>{med.uf}</N></span></div>
      </div>
      <p className="font-bold">1. CLASSIFICAÇÃO ESTATÍSTICA INTERNACIONAL DE DOENÇAS E PROBLEMAS RELACIONADOS À SAÚDE (CID-10)</p>
      <p className="font-bold">1-Selecionar em qual o CID o paciente se enquadra: marcar com um X</p>
      <Cids q="esp" sel={d.cid} />
      <p className="font-bold mt-2">2. Em qual seguimento da Escala de Ashworth modificada (EAM) o paciente se enquadra: Marcar com um X</p>
      <Eam sel={f.ashworth} />
      <p className="font-bold mt-2">3. O paciente apresenta as condições a seguir? Marcar com um X</p>
      <p><C on={f.extensao === "focal" || f.extensao === "segm"} /> Pacientes com espasticidade segmentar ou focal.</p>
      <p><C on={!!d.cid} /> Um dos diagnósticos codificados no item 2 do PCDT;</p>
      <p><C on={der.eamOk} /> Grau 1, 1+, 2 ou 3 na EAM;</p>
      <p><C on={der.compr.length > 0} /> Comprometimento funcional, dor ou risco de estabelecimento de deformidades osteo músculo articulares, devidamente informados por laudo médico; e</p>
      <p><C on={f.reab === true} /> Inserção em programa de reabilitação ou, no mínimo, realização de fisioterapia ou terapia ocupacional</p>
      <p className="font-bold mt-2">4. O paciente apresenta alguma das situações listadas abaixo?</p>
      <p className="font-bold"><C on={der.excluido} /> Sim&emsp;&emsp;<C on={!der.excluido} /> Não</p>
      <p className="font-bold mt-2">4.1 Se sim, assinalar com um X.</p>
      <p><C on={e.hiper} /> Hipersensibilidade a um ou mais componentes da formulação das apresentações de TBA;</p>
      <p><C on={e.gener} /> Uso exclusivo para tratamento de espasticidade generalizada;</p>
      <p><C on={e.anq} /> Perda definitiva da mobilidade articular por contratura fixa ou anquilose com grau 4 na EAM para o segmento a ser tratado;</p>
      <p><C on={e.neuro} /> Doenças da junção neuromuscular (miastenia grave, síndrome de Lambert-Eaton);</p>
      <p><C on={e.antic} /> Desenvolvimento de anticorpos contra TBA;</p>
      <p><C on={e.infec} /> Infecção no local de aplicação;</p>
      <p><C on={marcou("grav") || e.amino || e.segui} /> Gestação ou amamentação; - uso concomitante de antibióticos aminoglicosídeos ou espectinomicina; ou Impossibilidade de seguimento do acompanhamento médico e manutenção dos cuidados de reabilitação propostos.</p>
      <Assin alto="pt-14">Assinatura do médico assistente e carimbo</Assin>
    </div>
  );
}

export function Acesso(props) {
  const { d, up, der } = props;
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaAcesso} ok="Formulário completo. Gere o PDF para imprimir e assinar." />
      <Alertas der={der} />
      <Aviso tom="slate">{der.dis ? "O relatório médico pode substituir este formulário." : "Este formulário é dispensado se o relatório médico trouxer todas as informações; o relatório é obrigatório."} Os blocos abaixo são os mesmos de Paciente e história.</Aviso>
      <CartaoCriterios {...props} />
      <CartaoAshworth {...props} />
      <CartaoExclusao {...props} />
      {der.dis && <Txt className="max-w-[12rem]" rot="Data do atendimento" tipo="date" valor={d.form.data} onChange={(x) => up("form.data", x)} />}
      <Imprimir label="Gerar PDF / imprimir formulário" />
    </div>
    {der.dis ? <FormDistonia {...props} /> : <FormEspasticidade {...props} />}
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
      <Aviso tom="slate">{der.dis ? "O relatório substitui o formulário de acesso." : "Na espasticidade o relatório é obrigatório e, se completo, dispensa o formulário."} Reúne história, critérios do PCDT, tratamentos e o plano de aplicação por músculo.</Aviso>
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
