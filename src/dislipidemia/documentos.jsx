import { Txt, Escolha, Cartao, Aviso, TextoPronto, Imprimir, Faltando, CabecalhoSESAB, Lacuna, X, fmt } from "../comum.jsx";
import { LME as LMEBase } from "../lmeTela.jsx";
import { apresentacoes, fatoresDM, aterosclerose, quadroHF } from "./dados.js";
import { anamneseLME, textoRelatorio, cidDesc } from "./textos.js";
import { CartaoCriterios, CartaoLipidios } from "./telas.jsx";

/* ================= LME ================= */
export function dadosLME(pac, d, der, med) {
  const anamnese = d.lme.anamneseEditada ? d.lme.anamnese : anamneseLME(pac, d, der);
  return {
    cnes: med.cnes, estabelecimento: med.estabelecimento,
    nome: pac.nome, mae: pac.mae, peso: pac.peso, altura: pac.altura,
    meds: der.itens.map((i) => ({ lme: apresentacoes[i.ap].lme, meses: i.meses })), cid: d.cid, diagnostico: cidDesc(d.cid), anamnese,
    tratPrevio: d.hist.tratPrevio, tratTexto: d.hist.tratTexto,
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
const TERMO_MEDS = [["ator", "Atorvastatina"], ["feno", "Fenofibrato"], ["beza", "Bezafibrato"]];
const P = ({ children }) => <p className="mt-0.5 indent-3">{children}</p>;

export function Termo({ pac, d, up, der, med }) {
  const tem = (f) => der.fams.includes(f);
  const r = resp(pac);
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaTER} ok="Termo pronto para imprimir e assinar (em duas vias)." />
      {der.fertil && <Aviso tom="slate">Paciente com potencial gestacional: imprima também o termo para mulheres em idade fértil (aba própria).</Aviso>}
      <Cartao titulo="Lacunas do termo" sub="Nome do paciente, médico, CRM e medicamentos já vêm preenchidos.">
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
          <Txt className="max-w-[12rem]" rot="Data do atendimento" tipo="date" valor={d.termo.data} onChange={(x) => up("termo.data", x)} />
        </div>
      </Cartao>
      <Imprimir label="Gerar PDF / imprimir termo" />
    </div>

    <div className="hidden print:block text-black text-[10.5px] leading-[1.3]">
      <CabecalhoSESAB />
      <div className="text-center font-bold text-[11.5px] leading-snug mb-2">
        TERMO DE ESCLARECIMENTO E RESPONSABILIDADE<br />
        DISLIPIDEMIA PARA A PREVENÇÃO DE EVENTOS CARDIOVASCULARES E PANCREATITE<br />
        ESTATINAS: ATORVASTATINA; FIBRATOS: BEZAFIBRATO, FENOFIBRATO.
      </div>
      <div className="text-justify">
        <p>
          Eu, <Lacuna v={pac.nome} w="260px" /> (nome do(a) paciente), declaro ter sido informado(a) claramente sobre os benefícios, riscos,
          contraindicações e principais efeitos adversos relacionados ao uso de <b>estatinas</b>, <b>fibratos</b> e <b>ácido nicotínico</b>, indicados
          para o tratamento da <b>dislipidemia</b>.
        </p>
        <p>Os termos médicos foram explicados e todas as dúvidas foram resolvidas pelo médico <Lacuna v={med.nome} w="240px" /> (nome do médico que prescreve).</p>
        <p>Assim, declaro que fui claramente informado(a) de que os medicamentos que passo a receber podem trazer as seguintes melhoras:</p>
        <P>Estatinas: prevenção de eventos cardiovasculares maiores, incluindo morte, infarto agudo do miocárdio (IAM), acidente vascular cerebral (AVC) e revascularização, entre outros;</P>
        <P>Fibratos: prevenção de pancreatite aguda;</P>
        <P>Ácido nicotínico: prevenção de eventos cardiovasculares maiores.</P>
        <p>Fui também claramente informado(a) a respeito das seguintes contraindicações, potenciais efeitos adversos e riscos do uso destes medicamentos:</p>
        <P>As estatinas não devem ser utilizadas durante a gestação; em doses usuais são bem toleradas, com baixa incidência de efeitos adversos;</P>
        <P>Os efeitos adversos mais frequentes das estatinas são prisão de ventre, diarreia, gases, dor de estômago, tontura, dor de cabeça, náusea,
          alergias de pele; efeitos menos frequentes (necessitam, porém, de atenção médica imediata, podendo ser fatais) são dores musculares,
          cãibras, febre, cansaço, fraqueza, que caracterizam a mialgia ou rabdomiólise; e efeitos mais raros são impotência, insônia;</P>
        <P>Não se sabe ao certo os riscos do uso de fibratos na gravidez; portanto, caso engravide, comunicarei o médico imediatamente;</P>
        <P>Os fibratos podem induzir o aparecimento de cálculos biliares, estando contraindicados para pacientes com esta doença;</P>
        <P>Os efeitos adversos dos fibratos são desordens no sangue (anemia, leucopenia, trombocitopenia), angina, arritmias cardíacas, pancreatite,
          cálculos biliares, problemas no fígado e nos rins, sintomas gripais, piora de úlcera, coceiras e alergia de pele;</P>
        <P>Não há relatos de efeitos do uso de ácido nicotínico na gravidez;</P>
        <P>Os efeitos adversos do ácido nicotínico (com doses mais altas) são arritmias cardíacas, diarreia, tonturas, secura dos olhos e de pele,
          aumento de glicose no sangue, náusea, vômitos, dor de estômago, coceiras; e são efeitos de menor incidência dor de cabeça, calorões no
          rosto e no pescoço;</P>
        <P>O risco de rabdomiólise aumenta com o uso concomitante dos medicamentos.</P>
        <p className="mt-2">Estou ciente de que o uso destes medicamentos não substitui outras medidas para diminuição dos níveis de colesterol e
          triglicerídeos, tais como dieta adequada, controle do peso corporal e prática de atividade física.</p>
        <p>Estou também ciente de que o medicamento somente pode ser utilizado por mim, comprometendo-me a devolvê-lo caso não queira ou não possa
          utilizá-lo ou se o tratamento for interrompido. Sei que continuarei a ser atendido(a), inclusive em caso de desistir de usar o medicamento.</p>
        <p className="mt-2">Autorizo o Ministério da Saúde e as Secretarias de Saúde a fazerem uso de informações relativas ao meu tratamento, desde que
          assegurado o anonimato. <X on={d.termo.autoriza === "sim"} /> Sim <X on={d.termo.autoriza === "nao"} /> Não</p>
        <p>Meu tratamento constará do(s) seguinte(s) medicamento(s):</p>
        <p className="mt-1">{TERMO_MEDS.map(([f, n]) => <span key={f} className="mr-6"><X on={tem(f)} /> {n}</span>)}</p>
      </div>
      <table className="w-full border-collapse border border-black mt-2 text-[10.5px]">
        <tbody>
          <tr><td className="border border-black px-2 py-0.5" colSpan={2}>
            <div className="flex justify-between gap-4"><span>Nome do paciente: <b>{pac.nome}</b></span><span>Data do atendimento: <Data iso={d.termo.data} /></span></div></td></tr>
          <tr><td className="border border-black px-2 py-0.5" colSpan={2}>
            <div className="flex justify-between gap-4"><span>Nome do responsável legal: <b>{r.responsavel}</b></span><span>Ident. do responsável: <b>{r.respDoc}</b></span></div></td></tr>
          <tr><td className="border border-black px-2 pt-7 pb-0.5 text-center" colSpan={2}>
            <div className="w-96 mx-auto border-t border-black pt-0.5">Assinatura do paciente ou do responsável legal</div></td></tr>
          <tr><td className="border border-black px-2 py-0.5">Médico Responsável: <b>{med.nome}</b></td>
            <td className="border border-black px-2 py-0.5 w-44">CRM: <b className="mr-4">{med.crm}</b> UF: <b>{med.uf}</b></td></tr>
          <tr><td className="border border-black px-2 pt-7 pb-0.5 text-center" colSpan={2}>
            <div className="w-72 mx-auto border-t border-black pt-0.5">Assinatura e carimbo do médico</div></td></tr>
        </tbody>
      </table>
      <p className="text-[9.5px] mt-1">
        OBSERVAÇÃO: Este Termo é obrigatório ao se solicitar o fornecimento de medicamento do Componente Especializado da Assistência Farmacêutica e
        deverá ser preenchido em duas vias: uma será arquivada na farmácia, e a outra, entregue ao usuário ou ao seu responsável legal.
      </p>
    </div>
    </>
  );
}

/* ================= TERMO PARA MULHERES EM IDADE FÉRTIL ================= */
export function TermoFertil({ pac, d, up, der }) {
  const r = resp(pac);
  return (
    <>
    <div className="space-y-4 print:hidden">
      {!der.fertil && <Aviso tom="slate">Este termo só é exigido para mulher com potencial gestacional. Pelo cadastro (sexo, idade e potencial gestacional), não se aplica a este paciente.</Aviso>}
      {der.fertil && <Faltando itens={der.faltaFertil} ok="Termo pronto para imprimir e a paciente assinar (em duas vias)." />}
      <Cartao titulo="Termo de responsabilidade — mulheres em idade fértil" sub="Orientação sobre contraindicações e riscos de atorvastatina, bezafibrato e fenofibrato na gestação. Assinado pela paciente (não pelo médico).">
        <Txt className="max-w-[12rem]" rot="Data do atendimento" tipo="date" valor={d.termo.data} onChange={(x) => up("termo.data", x)} dica="a mesma do termo de esclarecimento" />
      </Cartao>
      <Imprimir label="Gerar PDF / imprimir termo" />
    </div>

    <div className="hidden print:block text-black text-[11.5px] leading-[1.35]">
      <CabecalhoSESAB />
      <div className="flex items-center justify-center gap-4 mt-4 mb-4">
        <div className="text-center">
          <div className="font-bold text-[14px]">TERMO DE ESCLARECIMENTO E RESPONSABILIDADE</div>
          <div className="font-bold text-[12px]">Dislipidemia – Atorvastatina, Bezafibratos e Fenofibrato</div>
        </div>
        <svg width="58" height="58" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill="none" stroke="#9ca3af" strokeWidth="9" />
          <circle cx="47" cy="22" r="7" fill="#111" />
          <path d="M40 34 h12 q12 8 12 22 q0 10 -10 12 v22 h-6 v-22 h-8 z" fill="#111" />
          <line x1="20" y1="20" x2="80" y2="80" stroke="#9ca3af" strokeWidth="9" />
        </svg>
      </div>
      <p className="text-justify">
        Eu, <Lacuna v={pac.nome} w="300px" /> (nome da paciente), declaro ter sido claramente orientada a respeito das contraindicações e riscos do uso
        do medicamento <b>Atorvastatina, Bezafibrato e Fenofibrato</b> na gestação.
      </p>
      <p className="text-justify">
        Estou ciente de que esse medicamento somente pode ser utilizado por mim, comprometendo-me a devolvê-lo caso não queira ou não possa utilizá-lo
        ou se o tratamento for interrompido. Sei também que continuarei a ser atendido(a), inclusive se desistir de usar o medicamento.
      </p>
      <table className="w-full border-collapse border border-black mt-4">
        <tbody>
          <tr><td className="border border-black px-2 py-0.5"><div className="flex justify-between gap-4"><span>Nome do paciente: <b>{pac.nome}</b></span><span>Data do atendimento: <Data iso={d.termo.data} /></span></div></td></tr>
          <tr><td className="border border-black px-2 py-0.5"><div className="flex justify-between gap-4"><span>Nome do responsável legal: <b>{r.responsavel}</b></span><span>Doc. Identificação: <b>{r.respDoc}</b></span></div></td></tr>
          <tr><td className="border border-black px-2 pt-8 pb-1 text-center"><div className="w-96 mx-auto border-t border-black pt-0.5">Assinatura do paciente ou do responsável legal</div></td></tr>
        </tbody>
      </table>
      <p className="font-bold text-[10px] mt-2">
        Observação: Este Termo é obrigatório ao se solicitar o fornecimento de medicamento do Componente Especializado da Assistência Farmacêutica e
        deverá ser preenchido em duas vias: uma será arquivada na farmácia, e a outra, entregue ao usuário ou ao seu responsável legal.
      </p>
    </div>
    </>
  );
}

/* ================= FORMULÁRIO DE ACESSO (modelo abril/2026) ================= */
const C = ({ on }) => <span className="font-mono">({on ? "X" : " "})</span>;
const MEDS_FORM = ["ator10", "ator20", "ator40", "ator80", "beza400", "feno200"];
const NOME_FORM = {
  ator10: "Atorvastatina 10 mg (por comprimido)", ator20: "Atorvastatina 20 mg (por comprimido)", ator40: "Atorvastatina 40 mg (por comprimido)",
  ator80: "Atorvastatina 80 mg (por comprimido)", beza400: "Bezafibrato 400 mg (por comprimido de desintegração lenta)", feno200: "Fenofibrato 200 mg (por capsula)",
};
const Barra = () => <div className="border-b-[3px] border-black mt-0.5 mb-1" />;

export function Acesso(props) {
  const { pac, d, up, der, med } = props;
  const f = d.form;
  const aps = der.itens.map((i) => i.ap);
  const q = f.quadro || {};
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaAcesso} ok="Formulário completo — gere o PDF para imprimir e assinar." />
      {der.alertas.length > 0 && <Aviso>{der.alertas.map((a) => <span key={a} className="block">{a}</span>)}</Aviso>}
      <Aviso tom="slate">Os blocos abaixo são os mesmos de Paciente e história — o que você marcar aqui aparece lá também. O preenchimento do formulário não é obrigatório: o relatório médico pode substituí-lo.</Aviso>
      <CartaoLipidios {...props} />
      <CartaoCriterios {...props} />
      <div className="grid sm:grid-cols-2 gap-3 max-w-md">
        <Txt rot="Data do atendimento" tipo="date" valor={f.data} onChange={(x) => up("form.data", x)} />
        <Txt rot="Telefone do serviço" valor={f.tel} onChange={(x) => up("form.tel", x)} />
      </div>
      <Imprimir label="Gerar PDF / imprimir formulário" />
    </div>

    <div className="hidden print:block text-black text-[10.5px] leading-[1.3]">
      <CabecalhoSESAB />
      <div className="text-center font-bold text-[11.5px] leading-snug">
        FORMULÁRIO PARA DISPENSAÇÃO DE MEDICAMENTOS PARA<br />TRATAMENTO DE DISLIPIDEMIA<br />PORTARIA CONJUNTA Nº 8, de 30 de julho de 2019.
      </div>
      <p className="text-center font-bold text-[10px] px-4 mt-0.5">Obs.: o preenchimento deste formulário não é obrigatório. Caso prefira, o médico poderá descrever em relatório médico a presença de
        critérios de inclusão e ausência dos critérios de exclusão (conforme PCDT da Dislipidemia: prevenção de eventos cardiovasculares e pancreatite de 2019).</p>
      <div className="flex justify-between font-bold mt-2"><span>Data do Atendimento: <Data iso={f.data} /></span><span>CID 10: <span className="font-normal">{d.cid}</span></span></div>
      <div className="font-bold">IDENTIFICAÇÃO</div>
      <Barra />
      <div className="font-bold space-y-0.5">
        <div className="flex justify-between gap-3"><span>NOME DO PACIENTE: <span className="font-normal">{pac.nome}</span></span><span>IDADE: <span className="font-normal">{der.idade}</span></span></div>
        <div className="flex justify-between gap-3"><span>NOME DO MÉDICO RESPONSÁVEL: <span className="font-normal">{med.nome}</span></span><span>CRM <span className="font-normal mr-3">{med.crm}</span> UF <span className="font-normal">{med.uf}</span></span></div>
        <div className="flex justify-between gap-3"><span>SERVIÇO: <span className="font-normal">{med.estabelecimento}</span></span><span>TELEFONE: <span className="font-normal">{f.tel}</span></span></div>
      </div>
      <div className="font-bold mt-2">MEDICAMENTO SOLICITADO:</div>
      <Barra />
      {MEDS_FORM.map((ap) => <div key={ap}><C on={aps.includes(ap)} /> {NOME_FORM[ap]}</div>)}
      <p className="italic">Anexar receita médica em 02 (duas) vias</p>
      <div className="font-bold mt-2">EXAMES COMPLEMENTARES – ANEXAR CÓPIA</div>
      <Barra />
      <p>Colesterol Total, HDL-colesterol, LDL- colesterol, Triglicerídeos, TGO, TGP, CPK, TSH e creatinina:</p>
      <p className="pl-20">B-HCG (mulher idade fértil)- validade 30dias</p>
      <div className="font-bold mt-2">CRITÉRIOS DE INCLUSÃO</div>
      <Barra />
      <div className="font-bold"><C on={f.hipercol} /> Hipercolesterolemia</div>
      <div className="font-bold"><C on={f.hipertrig} /> Hipertrigliceridemia</div>
      <p className="font-bold mt-1">Associado a pelo menos um dos critérios abaixo</p>
      <p className="mt-0.5"><b>a.</b> <C on={f.dm} /> <b>Diabetes Mellitus</b> em homens com idade &gt; 45 anos e em mulheres com idade &gt; 50 anos associado a pelo menos um dos seguintes fatores</p>
      <div className="pl-5">{fatoresDM.map(([id, n]) => <div key={id}><C on={f.dm && f.fatores?.[id]} /> {n}</div>)}</div>
      <p className="mt-0.5"><b>b.</b> <C on={f.fram} /> <b>Escore de risco de Framingham</b> superior a 10% em 10 anos{f.fram && f.framPct ? ` (${String(f.framPct).replace(".", ",")}%)` : ""}</p>
      <p className="mt-0.5"><b>c. Evidência clínica de doença aterosclerótica</b> (qualquer uma das abaixo)</p>
      <div className="pl-5">{aterosclerose.map((t, i) => <div key={i}><C on={f.ateros[i]} /> {t}</div>)}</div>

      <div style={{ breakBefore: "page" }} />
      <CabecalhoSESAB />
      <p className="font-bold mt-2"><b>d.</b> <C on={f.hf} /> Diagnóstico <u>definitivo</u> de hiperlipidemia familiar (Vide quadro 1).</p>
      <table className="w-full border-collapse border border-black mt-2 text-[10px]">
        <thead>
          <tr><th colSpan={3} className="border border-black px-1.5 py-0.5">QUADRO 1 - Critérios Diagnósticos de Hipercolesterolemia Familiar (OMS)<br />
            <i>* preencher esse quadro apenas nos casos de investigação de Hiperlipidemia Familiar.</i></th></tr>
        </thead>
        <tbody>
          {quadroHF.map((it, i) => it.sec
            ? <tr key={i} className="font-bold"><td className="border border-black px-1.5 py-0.5">{it.sec}</td><td className="border border-black px-1.5 w-14 text-center">{i === 0 ? "Pontos" : ""}</td><td className="border border-black w-14 text-center">{i === 0 ? "Marcado" : ""}</td></tr>
            : <tr key={it.id}><td className="border border-black px-1.5 py-0.5">{it.txt}</td><td className="border border-black text-center">{it.pts}</td><td className="border border-black text-center">{f.hf && q[it.id] ? "X" : ""}</td></tr>)}
          <tr className="font-bold"><td className="border border-black px-1.5 py-0.5">TOTAL DE PONTOS</td><td className="border border-black text-center" colSpan={2}>{f.hf ? der.hf.total : ""}</td></tr>
        </tbody>
      </table>
      <p className="mt-2">Obs: O diagnóstico de Hipercolesterolemia Familiar é :</p>
      <div className="pl-10">Definitivo se mais de 8 pontos<br />Provável de 6-8 pontos<br />Possível de 3-5 pontos</div>
      <p className="mt-4 text-justify">Declaro que as informações acima prestadas são verdadeiras, e assumo a inteira responsabilidade pelas mesmas.</p>
      <div className="mt-24 flex justify-between items-end font-bold">
        <div className="w-80 border-t border-black pt-0.5">Carimbo e assinatura do médico assistente</div>
        <div className="w-56 border-t border-black pt-0.5">Telefone para contato{f.tel ? `: ${f.tel}` : ""}</div>
      </div>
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
      <Aviso tom="slate">O relatório substitui o formulário de acesso. Reúne CID-10, perfil lipídico, critérios de inclusão, ausência dos critérios de exclusão e tratamento — puxados das outras abas.</Aviso>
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
