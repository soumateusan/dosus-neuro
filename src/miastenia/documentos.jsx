import { Txt, Escolha, Cartao, Aviso, TextoPronto, Imprimir, Faltando, CabecalhoSESAB, Lacuna, X, fmt } from "../comum.jsx";
import { LME as LMEBase } from "../lmeTela.jsx";
import { maiusc, semPonto } from "../textoComum.js";
import { apresentacoes, osserman, mgfa, gruposMusculares } from "./dados.js";
import { textoGrupo } from "./processo.js";
import { anamneseLME, textoRelatorio, cidDesc, textoConfirmacao, textoTimo, textoPred, textoJust } from "./textos.js";
import { Alertas, CartaoClassificacao, CartaoGrupos, CartaoTratamentos, CartaoJustificativa, CartaoExclusao } from "./telas.jsx";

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

/* ================= TERMO DE ESCLARECIMENTO E RESPONSABILIDADE ================= */
const TERMO_MEDS = [["aza", "Azatioprina"], ["cic", "Ciclosporina"], ["igh", "Imunoglobulina"], ["pir", "Piridostigmina"], ["pred", "Prednisona"]];
const TD = "border border-black px-2 py-0.5";

export function Termo({ pac, d, up, der, med }) {
  const tem = (f) => (f === "pred" ? d.hist.prednisona : der.fams.includes(f));
  const r = resp(pac);
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaTER} ok="Termo pronto para imprimir e assinar (em duas vias)." />
      <Cartao titulo="Lacunas do termo" sub="Nome do paciente, médico, CRM e medicamentos já vêm preenchidos.">
        <div className="space-y-3">
          <div>
            <span className="block text-[11px] text-slate-500 mb-1">Autoriza o Ministério da Saúde e as Secretarias de Saúde a usarem informações do tratamento, assegurado o anonimato? <span className="text-rose-500">*</span></span>
            <Escolha valor={d.termo.autoriza} onChange={(x) => up("termo.autoriza", x)} opcoes={[["sim", "Sim"], ["nao", "Não"]]} />
          </div>
          <div>
            <span className="block text-[11px] text-slate-500 mb-1">Medicamentos da prescrição; a prednisona vem de Paciente e história</span>
            <div className="flex flex-wrap gap-1.5 text-sm">
              {TERMO_MEDS.map(([f, n]) => <span key={f} className={"px-2.5 py-1 rounded-lg border " + (tem(f) ? "bg-teal-50 border-teal-300 text-teal-800 font-semibold" : "border-slate-200 text-slate-400")}>{n}</span>)}
            </div>
          </div>
          <Txt className="max-w-[12rem]" rot="Data do atendimento" tipo="date" valor={d.termo.data} onChange={(x) => up("termo.data", x)} />
        </div>
      </Cartao>
      <Imprimir label="Gerar PDF / imprimir termo" />
    </div>

    <div className="hidden print:block text-black text-[11px] leading-[1.3]">
      <CabecalhoSESAB />
      <div className="text-center font-bold text-[12px] leading-relaxed mb-2">
        TERMO DE ESCLARECIMENTO E RESPONSABILIDADE<br />MIASTENIA GRAVIS<br />Azatioprina, Ciclosporina, Imunoglobulina, Piridostigmina
      </div>
      <div className="text-justify">
        <p>Eu, <Lacuna v={pac.nome} w="300px" /> (nome do(a) paciente), declaro ter sido informado(a) sobre os benefícios, riscos, contraindicações
          e principais efeitos adversos relacionados ao uso de azatioprina, ciclosporina, imunoglobulina, piridostigmina e prednisona indicados para o
          tratamento da <b>Miastenia Gravis.</b> Os termos médicos foram explicados e todas as dúvidas foram esclarecidas pelo médico <Lacuna v={med.nome} w="260px" /> (nome
          do médico que prescreve). Assim, declaro que fui claramente informado(a) de que o medicamento que passo a receber pode trazer os seguintes
          benefícios: - Remissão da doença; - melhora da força muscular e fadiga; - melhora da função respiratória; - redução do tempo de internação;
          e - prevenção de crises miastênicas.</p>
        <p>Fui também informado(a) a respeito das seguintes contraindicações, potenciais efeitos adversos e riscos:</p>
        <p>Azatioprina: medicamentos classificados como fator de risco D para gestantes (há riscos para o feto durante a gravidez, porém o benefício
          pode ser maior que o risco). O uso deve ser discutido com seu médico;</p>
        <p>Ciclosporina, imunoglobulina e piridostigmina: medicamentos classificados como fator de risco C para gestantes (estudos em animais mostraram
          anormalidades nos descendentes, porém não há estudos em humanos; o risco para o feto não pode ser descartado, mas um benefício potencial pode
          ser maior que os riscos). Caso engravide, devo avisar imediatamente ao meu médico.</p>
        <p>Efeitos adversos da azatioprina: diminuição das células brancas, vermelhas e plaquetas do sangue, náusea, vômitos, diarreia, dor abdominal,
          fezes com sangue, problemas no fígado, febre, calafrios, diminuição de apetite, vermelhidão de pele, queda de cabelo, aftas, dores nas juntas,
          problemas nos olhos (retinopatia), falta de ar, pressão baixa;</p>
        <p>Efeitos adversos de ciclosporina: problemas nos rins e no fígado, tremores, aumento da quantidade de pelos no corpo, hipertensão, crescimento
          da gengiva, aumento dos níveis de colesterol e triglicerídios, formigamentos, dor no peito, batimentos rápidos do coração, convulsões, confusão,
          ansiedade, depressão, fraqueza, dores de cabeça, unhas e cabelos quebradiços, coceira, espinhas, náusea, vômitos, perda de apetite, soluços,
          inflamação na boca, dificuldade para engolir, sangramentos, inflamação do pâncreas, prisão de ventre, desconforto abdominal, diminuição das
          células brancas do sangue, linfoma, calorões, aumento da quantidade de cálcio, magnésio e ácido úrico no sangue, toxicidade para os músculos,
          problemas respiratórios, sensibilidade aumentada à temperatura e aumento das mamas;</p>
        <p>Efeitos adversos da imunoglobulina humana: dor de cabeça, calafrios, febre, reações no local de aplicação da injeção que incluem dor, coceira
          e vermelhidão, aumento de creatinina e ureia no sangue e problemas graves nos rins.</p>
        <p>Efeitos adversos da piridostigmina: náusea, vômitos, diarreia, cólicas abdominais, aumento do peristaltismo e das secreções brônquicas,
          diminuição dos batimentos cardíacos, bradicardia e miose, fraqueza muscular, entre outros;</p>
        <p>Medicamentos podem ser contraindicados em casos de hipersensibilidade (alergia) aos fármacos ou aos componentes da fórmula.</p>
        <p>Estou ciente de que este medicamento somente pode ser utilizado por mim, comprometendo-me a devolvê-lo caso não queira ou não possa utilizá-lo
          ou se o tratamento for interrompido.</p>
        <p>Autorizo o Ministério da Saúde e as Secretarias de Saúde a fazerem uso de informações relativas ao meu tratamento, desde que assegurado o
          anonimato. <X on={d.termo.autoriza === "sim"} /> Sim <X on={d.termo.autoriza === "nao"} /> Não</p>
        <p>Meu tratamento constará do(s) seguinte(s) medicamento(s): {TERMO_MEDS.map(([f, n]) => <span key={f} className="mr-3 whitespace-nowrap"><X on={tem(f)} /> {n}</span>)}</p>
      </div>
      <table className="w-full border-collapse border border-black mt-2">
        <tbody>
          <tr><td className={TD} colSpan={3}><div className="flex justify-between gap-4"><span>Nome do paciente: <b>{pac.nome}</b></span><span>Data do atendimento: <Data iso={d.termo.data} /></span></div></td></tr>
          <tr><td className={TD} colSpan={3}><div className="flex justify-between gap-4"><span>Nome do responsável legal: <b>{r.responsavel}</b></span><span className="min-w-[11rem]">Doc. de Ident: <b>{r.respDoc}</b></span></div></td></tr>
          <tr><td className="border border-black px-2 pt-8 pb-1 text-center" colSpan={3}><div className="w-80 mx-auto border-t border-black pt-0.5">Assinatura do paciente ou do responsável legal</div></td></tr>
          <tr><td className={TD}>Médico Responsável: <b>{med.nome}</b></td><td className={TD + " w-32"}>CRM: <b>{med.crm}</b></td><td className={TD + " w-20"}>UF: <b>{med.uf}</b></td></tr>
          <tr><td className="border border-black px-2 pt-8 pb-1 text-center" colSpan={3}><div className="w-80 mx-auto border-t border-black pt-0.5">Assinatura e carimbo do médico</div></td></tr>
        </tbody>
      </table>
      <p className="font-bold text-[9.5px] mt-1 text-justify">Observação: Este Termo é obrigatório ao se solicitar o fornecimento de medicamento do Componente Especializado da Assistência
        Farmacêutica e deverá ser preenchido em duas vias: uma será arquivada na farmácia, e a outra, entregue ao usuário ou ao seu responsável legal.</p>
    </div>
    </>
  );
}

/* ================= FORMULÁRIO DE ACESSO (modelo outubro/2026) ================= */
const C = ({ on }) => <span className="font-mono font-bold whitespace-pre">({on ? "X" : " "})</span>;
const Bloco = ({ titulo, children, min }) => (
  <div className="border border-black border-t-0 first:border-t px-1.5 py-1">
    {titulo && <div className="font-bold">{titulo}</div>}
    <div style={min ? { minHeight: min } : undefined}>{children}</div>
  </div>
);
/* no papel, a subclasse marcada (IIa) marca também a classe (II) */
const classeOn = (id, sel) => !!sel && (sel === id || (/^(II|III|IV)$/.test(id) && sel.replace(/[ab]$/, "") === id));

/* campo "Outras informações": o que o formulário não pergunta, mas o avaliador precisa */
const outrasInfo = (d, der) => [
  textoConfirmacao(d, der) && `Exames: ${textoConfirmacao(d, der)}`, textoTimo(d.hist), textoPred(d.hist),
  d.hist.comorbidades && `Comorbidades: ${semPonto(d.hist.comorbidades)}`, d.form.outras,
].filter(Boolean).map((t) => `${maiusc(semPonto(t))}.`).join(" ");

export function Acesso(props) {
  const { pac, d, up, der, med } = props;
  const f = d.form, h = d.hist;
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaAcesso} ok="Formulário completo. Gere o PDF para imprimir e assinar." />
      <Alertas der={der} />
      <Aviso tom="slate">Os blocos abaixo são os mesmos de Paciente e história: o que você marcar aqui aparece lá também. O relatório médico pode substituir este formulário.</Aviso>
      <Cartao titulo="História clínica e evolução da doença">
        <Txt area linhas={4} valor={h.historia} onChange={(x) => up("hist.historia", x)} />
      </Cartao>
      <CartaoClassificacao {...props} />
      <CartaoGrupos {...props} />
      <CartaoTratamentos {...props} />
      <CartaoJustificativa {...props} />
      <CartaoExclusao {...props} />
      <Txt className="max-w-[12rem]" rot="Data do preenchimento" tipo="date" valor={f.data} onChange={(x) => up("form.data", x)} />
      <Imprimir label="Gerar PDF / imprimir formulário" />
    </div>

    <div className="hidden print:block text-black text-[11.5px] leading-[1.3]">
      <CabecalhoSESAB />
      <div className="text-center font-bold text-[14px] leading-relaxed mb-3">FORMULÁRIO DE ACESSO – MIASTENIA GRAVIS<br />PORTARIA CONJUNTA Nº 11, DE 23 DE MAIO DE 2022</div>
      <div className="mb-3 font-bold">
        <Bloco>Nome do Paciente: <span className="font-normal">{pac.nome}</span></Bloco>
        <Bloco><div className="flex justify-between gap-4"><span>Médico Responsável: <span className="font-normal">{med.nome}</span></span><span>CRM: <span className="font-normal mr-6">{med.crm}</span> UF: <span className="font-normal">{med.uf}</span></span></div></Bloco>
        <Bloco><div className="flex justify-between gap-4"><span>CID-10: <span className="font-normal">{d.cid}</span></span><span>Data do preenchimento: <Data iso={f.data} /></span></div></Bloco>
      </div>
      <div>
        <Bloco titulo="HISTÓRIA CLÍNICA E EVOLUÇÃO DA DOENÇA:" min="84px">{h.inicio && `Início da doença: ${semPonto(h.inicio)}. `}{h.historia}</Bloco>
        <Bloco><b>É GESTANTE OU LACTANTE?</b> <C on={der.gestante === true} /> <b>SIM</b> <C on={der.gestante === false} /> <b>NÃO</b></Bloco>
        <Bloco titulo="CLASSIFICAÇÃO CONFORME OSSERMA E GENKINS:">
          <div className="grid grid-cols-2 font-bold">
            <div>{osserman.slice(0, 3).map(([id, n]) => <div key={id}><C on={f.osserman === id} /> {n}</div>)}</div>
            <div>{osserman.slice(3).map(([id, n]) => <div key={id}><C on={f.osserman === id} /> {n}</div>)}</div>
          </div>
        </Bloco>
        <Bloco titulo="CLASSIFICAÇÃO CLINICA DA MYASTHENIA GRAVIS FOUNDATIO OF AMERICA:">
          {mgfa.map((c) => <p key={c.id}><C on={classeOn(c.id, f.mgfa)} /> <b>{c.rot}</b> {c.txt}</p>)}
        </Bloco>
      </div>
      <p className="text-right text-[9.5px] mt-2">Página 1 de 2</p>

      <div style={{ breakBefore: "page" }} />
      <CabecalhoSESAB />
      <div>
        <Bloco titulo="DESCREVER SINAIS E SINTOMAS POR GRUPOS MUSCULARES AFETADOS:" />
        <Bloco>
          <div className="grid grid-cols-[13rem_1fr] gap-x-2 gap-y-1">
            <b className="text-center">GRUPOS MUSCULARES</b><b className="text-center">DESCRIÇÃO DOS SINAIS E SINTOMAS</b>
            {gruposMusculares.map((g) => (
              <div key={g.id} className="contents">
                <span className="font-bold"><C on={f.grupos?.[g.id]?.on} /> {g.nome}</span>
                <span className="border-b border-black">{textoGrupo(f.grupos?.[g.id]) || "\u00a0"}</span>
              </div>
            ))}
          </div>
        </Bloco>
        <Bloco titulo="TRATAMENTO PRÉVIOS (DETALHAR TRATAMENTOS ANTERIORES, INCLUINDO SE JÁ OCORREU PROVA TERAPÊUTICA COM PIRIDOSTIGMINA POR 3 MESES):" min="66px">
          {der.tratTexto ? `${der.tratTexto}.` : der.tratPrevio === false ? "Sem tratamento medicamentoso prévio." : ""}{f.prova === "nao" ? " Prova terapêutica com piridostigmina por 3 meses não realizada." : ""}
        </Bloco>
        <Bloco titulo="JUSTIFICATIVA PARA O TRATAMENTO PRESCRITO (DETALHAR SE O TRATAMENTO É PARA DOENÇA REFRATÁRIA OU CRISE MIASTÊNICA):" min="84px">{textoJust(d, der)}</Bloco>
        <Bloco titulo="OUTRAS INFORMAÇÕES:" min="66px">{outrasInfo(d, der)}</Bloco>
        <Bloco>
          <div className="font-bold text-justify">
            <p>Declaro que o paciente não apresenta nenhum dos seguintes critérios de exclusão deste Protocolo:</p>
            <p>•&emsp;Os pacientes que apresentarem outras formas de miastenia que não forem a MG (conforme diagnóstico diferencial); E</p>
            <p>•&emsp;Os pacientes que apresentarem toxicidade (intolerância, hipersensibilidade ou outro evento adverso) ou contraindicações absolutas ao uso do respectivo medicamento preconizado ou procedimento preconizados neste Protocolo.</p>
          </div>
        </Bloco>
        <Bloco>
          <p className="font-bold">Assumo integral responsabilidade pela veracidade das informações prestadas.</p>
          <div className="mt-20 mb-3 w-80 mx-auto border-t border-black text-center font-bold pt-0.5">Assinatura e carimbo do médico</div>
        </Bloco>
      </div>
      <p className="text-right text-[9.5px] mt-2">Página 2 de 2</p>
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
      <Aviso tom="slate">O relatório substitui o formulário de acesso. Reúne CID-10, história, confirmação do diagnóstico, tratamentos realizados, ausência dos critérios de exclusão e justificativa, puxados das outras abas.</Aviso>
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
