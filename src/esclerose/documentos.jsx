import { Txt, Escolha, Cartao, Aviso, TextoPronto, Imprimir, Faltando, CabecalhoSESAB, Lacuna, fmt } from "../comum.jsx";
import { LME as LMEBase } from "../lmeTela.jsx";
import { apresentacoes, ordemFam, familias, formas, mcdonald, mudancas, sistemas } from "./dados.js";
import { textoEvento, textoPreviaCurto } from "./processo.js";
import { anamneseLME, textoRelatorio, cidDesc } from "./textos.js";
import { semPonto } from "../textoComum.js";
import { Alertas, CartaoClassificacao, CartaoMcDonald, CartaoTratamentos, CartaoMudanca, CartaoExclusao, TelaEDSS } from "./telas.jsx";

/* ================= LME ================= */
export function dadosLME(pac, d, der, med) {
  const anamnese = d.lme.anamneseEditada ? d.lme.anamnese : anamneseLME(pac, d, der);
  return {
    cnes: med.cnes, estabelecimento: med.estabelecimento,
    nome: pac.nome, mae: pac.mae, peso: pac.peso, altura: pac.altura,
    meds: der.itens.map((i) => ({ lme: apresentacoes[i.ap].lme, meses: i.meses })), cid: d.cid, diagnostico: cidDesc(d.cid), anamnese,
    tratPrevio: der.tratPrevio, tratTexto: der.usados.map(textoPreviaCurto).join("; "),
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
const Assin = ({ children, alto = "pt-9" }) => <div className={alto + " pb-1"}><div className="w-80 mx-auto border-t border-black text-center pt-0.5">{children}</div></div>;
const Pag = ({ children, nova }) => <div style={nova ? { breakBefore: "page" } : undefined}>{children}</div>;

/* ================= TERMO DE ESCLARECIMENTO E RESPONSABILIDADE ================= */
/* o modelo da SESAB traz "Beta-interferona" duas vezes: a primeira fica para a 1a, a segunda para a 1b */
export function Termo({ pac, d, up, der, med }) {
  const r = resp(pac), t = der.tem;
  const b1b = der.itens.some((i) => i.ap === "ifn1b"), b1a = der.itens.some((i) => apresentacoes[i.ap]?.fam === "ifn" && i.ap !== "ifn1b");
  const P = "text-justify";
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaTER} ok="Termo pronto para imprimir e assinar (em duas vias)." />
      {t("teri") && <Aviso tom="slate">A teriflunomida tem também um termo próprio, na aba seguinte.</Aviso>}
      <Cartao titulo="Lacunas do termo" sub="Nome do paciente, médico, CRM e medicamento já vêm preenchidos.">
        <div className="space-y-3">
          <div>
            <span className="block text-[11px] text-slate-500 mb-1">Autoriza o Ministério da Saúde e as Secretarias de Saúde a usarem informações do tratamento, assegurado o anonimato? <span className="text-rose-500">*</span></span>
            <Escolha valor={d.termo.autoriza} onChange={(x) => up("termo.autoriza", x)} opcoes={[["sim", "Sim"], ["nao", "Não"]]} />
          </div>
          <Txt className="max-w-[12rem]" rot="Data" tipo="date" valor={d.termo.data} onChange={(x) => up("termo.data", x)} />
        </div>
      </Cartao>
      <Imprimir label="Gerar PDF / imprimir termo" />
    </div>

    <div className="hidden print:block text-black text-[11px] leading-[1.36]">
      <Pag>
        <CabecalhoSESAB variante="em" />
        <div className="text-center font-bold leading-relaxed mb-3">TERMO DE ESCLARECIMENTO E RESPONSABILIDADE<br />ESCLEROSE MÚLTIPLA<br />
          <span className="text-[10.5px]">ALENTUZUMABE, AZATIOPRINA, BETA- INTERFERONAS, CLADRIBINA, FINGOLIMODE, FUMARATO DE DIMETILA, GLATIRÂMER, NATALIZUMABE E TERIFLUNOMIDA.</span></div>
        <div className={P}>
          <p>Eu, <Lacuna v={pac.nome} w="320px" /> (nome do(a) paciente), declaro ter sido informado(a) claramente sobre benefícios, riscos, contraindicações
            e principais eventos adversos relacionados ao uso de alentuzumabe, azatioprina, beta-interferonas, fingolimode, fumarato de dimetila, glatirâmer,
            natalizumabe e teriflunomida, indicados para o tratamento de esclerose múltipla.</p>
          <p>Os termos médicos foram explicados e todas as dúvidas foram resolvidas pelo médico <Lacuna v={med.nome} w="300px" /> (nome do médico que prescreve).
            Assim, declaro que fui claramente informado(a) de que o medicamento que passo a receber pode trazer as seguintes contraindicações, potenciais
            eventos adversos e riscos do uso do medicamento:</p>
          <p>- Não se sabe ao certo os riscos do uso da beta-interferona, teriflunomida, fumarato de dimetila, fingolimode, natalizumabe e alentuzumabe na
            gravidez; portanto, caso engravide, devo avisar imediatamente o médico;</p>
          <p>- há evidências de riscos ao bebê com o uso de azatioprina, mas um benefício potencial pode ser maior que os riscos;</p>
          <p>- Eventos adversos da azatioprina: diminuição das células brancas, vermelhas e plaquetas do sangue, náusea, vômitos, diarreia, dor abdominal,
            fezes com sangue, problemas no fígado, febre, calafrios, diminuição de apetite, vermelhidão de ele, queda de cabelo, aftas, dores nas juntas,
            problemas nos olhos (retinopatia), falta de ar, pressão baixa;</p>
          <p>- eventos adversos das beta-interferonas: reações no local de aplicação, sintomas de tipo gripal, distúrbios menstruais, depressão (inclusive com
            ideação suicida), ansiedade, cansaço, perda de peso, tonturas, insônia, sonolência, palpitações, dor no peito, aumento da pressão arterial,
            problemas no coração, diminuição das células brancas, vermelhas e plaquetas do sangue, falta de ar, inflamação na garganta, convulsões, dor de
            cabeça e alterações das enzimas do fígado;</p>
          <p>- eventos adversos do glatirâmer: dor e irritação no local da injeção, dor no peito e dores difusas, aumento dos batimentos do coração, dilatação
            dos vasos, ansiedade, depressão, tonturas, coceira na pele, tremores, falta de ar e suor;</p>
          <p>- eventos adversos da teriflunomida: cefaleia, diarreia, náusea, alopecia e aumento da enzima alanina aminotransferase (ALT/TGP);</p>
          <p>- eventos adversos do fumarato de dimetila: rubor, eventos gastrointestinais (diarreia, náusea, dor abdominal, dor abdominal superior),
            linfopenia, leucopenia, sensação de queimação, fogacho, vômito, gastrite, prurido, eritema, proteinúria e aumento de aminotransferases.
            Leucoencefalopatia multifocal progressiva (LEMP) reação adversa grave, já foi relatada, portanto, os pacientes devem ser monitorizados
            regularmente para que sejam detectados quaisquer sinais ou sintomas que possam sugerir LEMP, como infecções e reações de hipersensibilidade;</p>
          <p>- eventos adversos do fingolimode: dor de cabeça, dor nas costas, diarreia, tosse, tontura, fraqueza, queda de cabelo, falta de ar, elevação das
            enzimas do fígado, infecções virais, sinusite, problemas de visão e diminuição dos batimentos no coração que podem acontecer logo após a
            administração da primeira dose do medicamento e até seis horas após. LEMP, já foi relatada, portanto, os pacientes devem ser monitorizados
            regularmente para que sejam detectados quaisquer sinais ou sintomas que possam sugerir LEMP, como infecções e reações de hipersensibilidade;</p>
          <p>- eventos adversos do natalizumabe: dor de cabeça, tontura, vômitos, náusea, alergias, arrepios, cansaço e alterações nas enzimas do fígado.
            LEMP, já foi relatada, portanto, os pacientes devem ser monitorizados regularmente para que sejam detectados quaisquer sinais ou sintomas que
            possam sugerir LEMP, como infecções e reações de hipersensibilidade.</p>
          <p>- eventos adversos do alentuzumabe: linfopenia, leucopenia, taquicardia, hipertireoidismo, náusea, pirexia, fadiga, calafrios, infecção do trato
            urinário, infecção do trato respiratório superior, cefaleia, erupção cutânea, urticária, prurido, erupção cutânea generalizada, ruborização.</p>
          <p>O tratamento com alentuzumabe pode resultar na formação de autoanticorpos e aumento do risco de condições mediadas por autoimunidade, que podem
            ser graves e com risco de vida. LEMP foi relatada na pós-comercialização, portanto, os pacientes devem ser monitorizados regularmente para que
            sejam detectados quaisquer sinais ou sintomas que possam sugerir LEMP, como infecções e reações de hipersensibilidade</p>
          <p>Estou ciente de que o medicamento somente pode ser utilizado por mim, comprometendo-me a devolvê-lo caso não queira ou não possa utilizá-lo ou
            se o tratamento for interrompido. Sei também que continuarei a ser atendido(a), inclusive em caso de desistir de usar o medicamento.</p>
        </div>
        <div className="text-right text-[9px] mt-2">Pag.1/2</div>
      </Pag>
      <Pag nova>
        <CabecalhoSESAB variante="em" />
        <p className={P}>Autorizo o Ministério da Saúde e as Secretarias de Saúde a fazerem uso de informações relativas ao meu tratamento, desde que assegurado o
          anonimato. <C on={d.termo.autoriza === "sim"} /> Sim <C on={d.termo.autoriza === "nao"} /> Não</p>
        <p className="mt-3 leading-[1.7]">O meu tratamento constará do seguinte medicamento: <C on={t("alen")} /> alentuzumabe <C on={t("aza")} /> azatioprina<br />
          <C on={b1a} /> Beta-interferona <C on={b1b} /> Beta-interferona <C on={t("clad")} /> Cladribina <C on={t("fing")} /> Fingolimode<br />
          <C on={t("dmf")} /> Fumarato de dimetila <C on={t("glat")} /> Glatirâmer <C on={t("nata")} /> Natalizumabe <C on={t("teri")} /> Teriflunomida</p>
        <table className="w-full border-collapse border border-black mt-3">
          <tbody>
            <tr><td className={TD} colSpan={3}><div className="flex justify-between gap-4"><span>Nome do paciente: <b>{pac.nome}</b></span><span>Data: <Data iso={d.termo.data} /></span></div></td></tr>
            <tr><td className={TD} colSpan={3}><div className="flex justify-between gap-4"><span>Nome do responsável legal: <b>{r.responsavel}</b></span><span className="min-w-[11rem]">identificação: <b>{r.respDoc}</b></span></div></td></tr>
            <tr><td className="border border-black" colSpan={3}><Assin>Assinatura do paciente ou do responsável legal</Assin></td></tr>
            <tr><td className={TD}>Médico Responsável: <b>{med.nome}</b></td><td className={TD + " w-32"}>CRM: <b>{med.crm}</b></td><td className={TD + " w-20"}>UF: <b>{med.uf}</b></td></tr>
            <tr><td className="border border-black" colSpan={3}><Assin>Assinatura e carimbo do médico</Assin></td></tr>
          </tbody>
        </table>
        <p className="font-bold text-[10px] mt-3 text-justify">OBSERVAÇÃO:<br />Nota 1: Verificar na Relação Nacional de Medicamentos Essenciais (RENAME) vigente em qual
          componente da Assistência Farmacêutica se encontram os medicamentos preconizados neste Protocolo. Nota 2: A administração intravenosa de
          metilprednisolona é compatível com o procedimento 03.03.02.001-6 - Pulsoterapia I (por aplicação), da Tabela de Procedimentos, Medicamentos,
          Órteses, Próteses e Materiais do SUS.</p>
        <div className="text-right text-[9px] mt-2">Pag.2/2</div>
      </Pag>
    </div>
    </>
  );
}

/* ================= TERMO DA TERIFLUNOMIDA ================= */
const DIAG = "Esclerose múltipla (G35)";
const endereco = (pac) => [pac.endereco, pac.bairro].filter(Boolean).join(", ");

function TeriGeral({ pac, d, der, med }) {
  const r = resp(pac), t = d.teri;
  return (
    <div className="hidden print:block text-black text-[11.5px] leading-[1.42]">
      <CabecalhoSESAB />
      <div className="text-center font-bold mb-3">TERMO DE RESPONSABILIDADE / ESCLARECIMENTO<br />MEDICAMENTO TERIFLUNOMIDA<br />PARA MULHERES COM MAIS DE 55 ANOS DE IDADE OU PARA HOMENS DE QUALQUER IDADE</div>
      <div className="text-justify">
        <p className="font-bold">A ser preenchido pelo (a) médico(a):</p>
        <p>Eu, Dr.(a) <Lacuna v={med.nome} w="330px" /> CRM <Lacuna v={med.crm} w="90px" /></p>
        <p>Sou o responsável pelo tratamento e acompanhamento do(a) paciente do sexo Masculino <C on={pac.sexo === "M"} /> Feminino <C on={pac.sexo === "F"} />,
          Idade: <Lacuna v={der.idade} w="40px" />, Com Diagnóstico de (nome da patologia) <Lacuna v={DIAG} w="180px" /> para quem estou indicando medicamento à base de Teriflunomida.</p>
        <p>1.Informei verbalmente ao paciente que este produto tem alto risco de causar graves defeitos congênitos no corpo dos bebês de mulheres que o utilizam
          na gravidez, que não evita filhos e que não provoca aborto. Portanto somente pode ser utilizado por ele (a). Não pode ser passado para nenhuma outra pessoa.</p>
        <p>2.Informei verbalmente ao paciente que poderá ser responsabilizado (a), caso repasse o medicamento a base de TERIFLUNOMIDA a outra pessoa; deixe
          alguém tomar este medicamento no seu lugar ou use-o indevidamente.</p>
        <p>3.Informei que o medicamento deve ser guardado em local seguro.</p>
        <p>4.Recomendei ao paciente do sexo masculino que utilize preservativo durante todo o tratamento com TERIFLUNOMIDA e mesmo após a interrupção do
          tratamento, uma vez que este medicamento permanece no corpo por um período de até 2 anos. Conforme estudos, somente quando a concentração
          plasmática da droga estiver abaixo de 0,02 mg/L, o risco de causar má formação no feto será mínimo.</p>
        <p>5.Recomendei ao paciente do sexo masculino que informe a sua parceira e familiares o potencial risco da droga.</p>
        <p>6.Informei que em caso de interrupção do uso deste medicamento, por qualquer motivo, este deve ser entregue à Autoridade Sanitária competente que
          providenciará a inutilização.</p>
        <p>7.Certifiquei-me que o (a) paciente compreendeu as informações acima descritas.</p>
        <p className="mt-2">Data: <Data iso={t.data} /></p>
      </div>
      <Assin>Assinatura e carimbo do (a) médico (a)</Assin>
      <div className="text-justify mt-2">
        <p className="font-bold">Dados do (a) paciente:</p>
        <p>Nome do Paciente: <b>{pac.nome}</b></p>
        <p>Carteira de Identidade nº <Lacuna v={pac.rg} w="180px" /> Órgão Expedidor: <Lacuna v={t.orgao} w="110px" /></p>
        <p>Endereço: <b>{endereco(pac)}</b></p>
        <p>Cidade: <Lacuna v={pac.municipio} w="180px" /> Estado: <Lacuna v={pac.uf} w="40px" /> Telefone: <Lacuna v={pac.tel1} w="140px" /></p>
        <p className="mt-2">Recebi pessoalmente as informações do prescritor sobre o tratamento e:</p>
        <p><C on={t.concorda === false} /> NÂO CONCORDO COM O TRATAMENTO E NÃO UTILIZAREI A TERIFLUNOMIDA</p>
        <p><C on={t.concorda === true} /> CONCORDO que vou fazer e declaro que entendi as orientações prestadas. Entendo que este medicamento é só meu e que não devo passá-lo para ninguém.</p>
        <p>Caso o (a) paciente seja menor de 18 anos, analfabeto, incapaz ou impossibilitado de locomoção:</p>
        <p>Nome do responsável pelo paciente: Eu, <Lacuna v={r.responsavel} w="260px" />, R.G. <Lacuna v={r.respDoc} w="100px" />, órgão expedidor <Lacuna v={t.respOrgao} w="70px" />, responsável
          pelo (a) paciente <Lacuna v={r.responsavel ? pac.nome : ""} w="240px" />, comprometo-me a repassar todas estas orientações do prescritor ao (a) paciente e estou ciente da minha
          responsabilidade solidária de evitar o uso indevido do medicamento.</p>
      </div>
      <p className="mt-8">Assinatura: ____________________________________________ Data: ____/____/______</p>
    </div>
  );
}

function TeriMulher({ pac, d, der, med }) {
  const r = resp(pac), t = d.teri, ex = d.exames.bhcg || {};
  const Tit = () => <div className="text-center font-bold mb-3">Termo de Responsabilidade / Esclarecimento<br />Medicamento Teriflunomida<br />Para pacientes do sexo feminino, menores de 55 anos de idade</div>;
  return (
    <div className="hidden print:block text-black text-[11.5px] leading-[1.45]">
      <Pag>
        <CabecalhoSESAB />
        {Tit()}
        <div className="text-justify">
          <p className="font-bold">A ser preenchido pelo (a) médico (a):</p>
          <p>Eu, Dr.(a) <Lacuna v={med.nome} w="330px" /> CRM <Lacuna v={med.crm} w="90px" /></p>
          <p className="text-left">Sou o responsável pelo tratamento e acompanhamento do(a) paciente <Lacuna v={pac.nome} w="320px" /> Idade: <Lacuna v={der.idade} w="40px" />, com diagnóstico
            de:(nome da patologia) <Lacuna v={DIAG} w="180px" />, para quem estou indicando o medicamento à base de TERIFLUNOMIDA.</p>
          <p>1.Informei verbalmente a paciente, com diagnóstico de <Lacuna v={DIAG} w="180px" />, que o medicamento a base de TERIFLUNOMIDA tem altíssimo risco de
            causar deficiências graves no corpo do bebê se for consumido pela mãe durante a gravidez. Estas deficiências ocorrem no período bem inicial de
            formação do bebê, quando a maioria das mulheres ainda não sabe que está grávida.</p>
          <p>2.Expliquei verbalmente que como este remédio pode ficar no corpo durante 2 (dois) anos após o tratamento e pode causar defeitos em bebês mesmo
            quando ela já terminou o tratamento, ela deve aguardar até a concentração plasmática do medicamento estar abaixo de 0,02 mg/L ou utilizar o
            processo de eliminação acelerada até a concentração plasmática do medicamento estar abaixo de 0,02 mg/L, o que implica em risco mínimo conforme
            estudos, antes de tentar engravidar após terminar o tratamento com TERIFLUNOMIDA.</p>
          <p>3.Informei verbalmente à paciente que poderá ser responsabilizada, caso repasse o medicamento a base de TERIFLUNOMIDA a outra pessoa; deixe alguém
            tomar este medicamento no seu lugar ou use-o indevidamente.</p>
          <p>4.Informei que o medicamento deve ser guardado em local seguro.</p>
          <p>5.Constatei, por meio de teste de gravidez de ALTA SENSIBILIDADE (que detecta gravidez desde o primeiro dia de atraso menstrual), que a paciente não está grávida:</p>
          <p>Data do Teste: <Lacuna v={ex.feito ? fmt(ex.data) : ""} w="110px" /> Resultado: <Lacuna v={ex.feito ? ex.resultado : ""} w="260px" /></p>
          <p>Nome do laboratório onde foi realizado o teste: <Lacuna v={t.lab} w="300px" /></p>
          <p>6.Certifiquei-me que a paciente está utilizando 2 (dois) métodos para evitar gravidez altamente eficazes, sendo um deles de barreira:</p>
          <p>Métodos anticoncepcionais em uso: <Lacuna v={t.met1} w="200px" /> Data do Início: <Lacuna v={fmt(t.met1d)} w="100px" /></p>
          <p><Lacuna v={t.met2} w="200px" /> Data do Início: <Lacuna v={fmt(t.met2d)} w="100px" /></p>
          <p>1.Informei a paciente que o seu parceiro deve usar preservativo nas relações sexuais ocorridas durante o tratamento.</p>
          <p>2.Solicitei à paciente que me mantenha sempre informado (a) sobre as reações adversas à medicação, ou sobre qualquer problema com a anticoncepção
            durante o tratamento, retornando à consulta periodicamente conforme estabelecido.</p>
          <p>3.Informei verbalmente a paciente que caso venha a suspeitar que esteja grávida, deverá parar imediatamente o tratamento e me procurar.</p>
          <p>4.Informei que em caso de interrupção do uso deste medicamento, por qualquer motivo, este deve ser entregue à Autoridade Sanitária competente que
            providenciará a inutilização.</p>
          <p>5.Certifiquei – me que a paciente compreendeu todas as informações por mim prestadas.</p>
        </div>
        <Assin alto="pt-14">Assinatura e Carimbo do (a) Médico (a)</Assin>
        <div className="text-right text-[9px] mt-2">Pag.1/2</div>
      </Pag>
      <Pag nova>
        <CabecalhoSESAB />
        {Tit()}
        <div className="text-justify leading-[1.6]">
          <p className="font-bold mb-2">Dados do Paciente:</p>
          <p>Nome do paciente <Lacuna v={pac.nome} w="380px" />, Idade: <Lacuna v={der.idade} w="40px" /></p>
          <p>Cartão Nacional do SUS: Nº <Lacuna v={pac.cns} w="180px" /> Identidade: Nº <Lacuna v={pac.rg} w="130px" /></p>
          <p>Endereço: <Lacuna v={endereco(pac)} w="300px" /> Cidade: <Lacuna v={pac.municipio} w="150px" /></p>
          <p>Estado: <Lacuna v={pac.uf} w="60px" /> Telefone: <Lacuna v={pac.tel1} w="150px" /></p>
          <p className="mt-4">Recebi pessoalmente as informações do prescritor sobre o tratamento e:</p>
          <p><C on={t.concorda === false} /> Não concordo com o tratamento e não utilizarei a TERIFLUNOMIDA:</p>
          <p><C on={t.concorda === true} /> Concordo que vou fazer o tratamento e declaro que recebi pessoalmente as informações sobre o tratamento que vou fazer e declaro
            que entendi as orientações prestadas e me comprometo a cumprir as medidas para evitar a gravidez durante o tratamento e no prazo previsto no item 2,
            após o tratamento. Entendo que este medicamento é só meu e que não devo passá-lo para ninguém.</p>
          <p className="mt-4">Nome do responsável: <Lacuna v={r.responsavel} w="330px" />, caso a paciente seja menor de 18 anos, analfabeto, incapaz ou impossibilitado de locomoção:</p>
          <p>Eu, <Lacuna v={r.responsavel} w="280px" />, R.G. <Lacuna v={r.respDoc} w="110px" />, órgão expedidor <Lacuna v={t.respOrgao} w="80px" />, responsável pelo
            paciente <Lacuna v={r.responsavel ? pac.nome : ""} w="280px" />, comprometo-me a repassar todas estas orientações do prescritor à paciente e estou ciente da minha
            responsabilidade solidária de evitar o uso indevido do medicamento.</p>
        </div>
        <Assin alto="pt-16">Assinatura do responsável pelo paciente</Assin>
        <div className="text-right text-[9px] mt-2">Pag.2/2</div>
      </Pag>
    </div>
  );
}

export function TermoTeri(props) {
  const { pac, d, up, der } = props;
  const t = d.teri, ex = d.exames.bhcg || {};
  if (!der.tem("teri")) return <Aviso tom="slate">Este termo só é exigido com teriflunomida. O medicamento vem da prescrição.</Aviso>;
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaTeri} ok="Termo da teriflunomida pronto para imprimir e assinar." />
      <Cartao titulo={der.teriFem ? "Modelo para mulheres com menos de 55 anos" : "Modelo para homens e mulheres a partir de 55 anos"} sub="Escolhido pelo sexo e pela idade. RG, endereço e responsável vêm de Paciente e história.">
        <div className="grid sm:grid-cols-2 gap-3">
          {der.teriFem && <>
            <Txt rot="Data do teste de gravidez" obrig tipo="date" valor={ex.data} onChange={(x) => up("exames.bhcg", { ...ex, feito: true, data: x })} />
            <Txt rot="Resultado do teste" obrig ph="ex.: negativo" valor={ex.resultado} onChange={(x) => up("exames.bhcg", { ...ex, feito: true, resultado: x })} />
            <Txt className="sm:col-span-2" rot="Laboratório" obrig valor={t.lab} onChange={(x) => up("teri.lab", x)} />
            <Txt rot="Método anticoncepcional 1" obrig ph="ex.: DIU" valor={t.met1} onChange={(x) => up("teri.met1", x)} />
            <Txt rot="Em uso desde" tipo="date" valor={t.met1d} onChange={(x) => up("teri.met1d", x)} />
            <Txt rot="Método 2 (um deles de barreira)" obrig ph="ex.: preservativo" valor={t.met2} onChange={(x) => up("teri.met2", x)} />
            <Txt rot="Em uso desde" tipo="date" valor={t.met2d} onChange={(x) => up("teri.met2d", x)} />
          </>}
          {!der.teriFem && <Txt rot="Órgão expedidor do RG" valor={t.orgao} onChange={(x) => up("teri.orgao", x)} />}
          {(pac.incapaz || pac.responsavel) && <Txt rot="Órgão expedidor do RG do responsável" valor={t.respOrgao} onChange={(x) => up("teri.respOrgao", x)} />}
          {!der.teriFem && <Txt rot="Data" tipo="date" valor={t.data} onChange={(x) => up("teri.data", x)} />}
          <div className="sm:col-span-2"><span className="block text-[11px] text-slate-500 mb-1">O paciente concorda com o tratamento? <span className="text-rose-500">*</span></span>
            <Escolha valor={t.concorda} onChange={(x) => up("teri.concorda", x)} opcoes={[[true, "Concorda"], [false, "Não concorda"]]} /></div>
        </div>
      </Cartao>
      <Imprimir label="Gerar PDF / imprimir termo da teriflunomida" />
    </div>
    {der.teriFem ? <TeriMulher {...props} /> : <TeriGeral {...props} />}
    </>
  );
}

/* ================= FORMULÁRIO DE ACESSO ================= */
const Nota = ({ children }) => <p className="text-justify">{children}</p>;
const ADIC = {
  a: "Nenhum(c)", b: "Nenhum(c)",
  c: <>Disseminação no espaço demonstrada por:<br />● Novo surto em localização diferente no SNC OU<br />● Ressonância Magnética(d)</>,
  d: <>Disseminação no tempo demonstrada por:<br />● Novo surto OU<br />● Ressonância Magnética(e) OU<br />● Presença de bandas oligoclonais no LCR(f)</>,
  e: <>Disseminação no espaço demonstrada por:<br />● Novo surto em localização diferente no SNC OU<br />● Ressonância Magnética(d) E<br />Disseminação no tempo demonstrada por:<br />● Novo surto OU<br />● Ressonância Magnética(e) OU<br />● Presença de bandas oligoclonais no LCR(f)</>,
};

export function Acesso(props) {
  const { pac, d, up, der, med } = props;
  const f = d.form, mud = f.mud || {};
  const H = "font-bold mt-4";
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaAcesso} ok="Formulário completo. Gere o PDF para imprimir e assinar." />
      <Alertas der={der} />
      <Aviso tom="slate">O relatório do neurologista pode substituir este formulário. Os blocos abaixo são os mesmos de Paciente e história.</Aviso>
      <CartaoClassificacao {...props} />
      <CartaoMcDonald {...props} />
      <CartaoTratamentos {...props} />
      <CartaoMudanca {...props} />
      <CartaoExclusao {...props} />
      <Txt className="max-w-[12rem]" rot="Data" tipo="date" valor={f.data} onChange={(x) => up("form.data", x)} />
      <Imprimir label="Gerar PDF / imprimir formulário" />
    </div>

    <div className="hidden print:block text-black text-[12px] leading-[1.4]">
      <Pag>
        <CabecalhoSESAB variante="em" />
        <div className="text-center font-bold text-[13px] mb-3">FORMULÁRIO DE ACESSO - ESCLEROSE MÚLTIPLA (EM)</div>
        <div className="border border-black font-bold">
          <div className="px-2 py-1.5 border-b border-black flex justify-between gap-4"><span>Nome do Paciente: <span className="font-normal">{pac.nome}</span></span><span>Data: <Data iso={f.data} /></span></div>
          <div className="px-2 py-1.5 flex justify-between gap-4"><span>Médico Responsável: <span className="font-normal">{med.nome}</span></span><span>CRM: <span className="font-normal mr-5">{med.crm}</span> UF: <span className="font-normal">{med.uf}</span></span></div>
        </div>
        <p className={H}>1. Qual a forma de evolução clínica da Esclerose Múltipla do(a) paciente?</p>
        {formas.map(([id, n]) => <p key={id}><C on={f.forma === id} /> {n}</p>)}
        <p className={H}>2. Qual o valor do escore na escala Expandida do Estudo de Incapacidade (EDSS) atual? <Lacuna v={der.edssTxt} w="70px" /></p>
        <p className={H}>3. Qual a classificação* da doença do(a) paciente?</p>
        <p><C on={f.atividade === "baixa"} /> Baixa ou moderada atividade&emsp;&emsp;&emsp;<C on={f.atividade === "alta"} /> Alta atividade</p>
        <div className="text-[9.5px] leading-[1.3] text-justify mt-2">
          <p><b>*</b><u>Baixa ou moderada atividade</u>: caracterizada por indícios de atividade da doença, contudo sem se enquadrar nos critérios para classificação como de alta atividade.</p>
          <p><u>Alta atividade:</u> Incidência de dois ou mais surtos incapacitantes com resolução incompleta e evidência de pelo menos uma nova lesão captante no gadolínio ou
            aumento significativo da carga da lesão em T2 no ano anterior em pacientes não tratados; <b>OU</b> Atividade da doença no ano anterior, durante a utilização adequada de
            pelo menos um MMCD, na ausência de toxicidade (intolerância, hipersensibilidade ou outro evento adverso) ou não adesão ao tratamento, apresentando pelo menos um surto
            no último ano durante o tratamento e evidência de pelo menos nove lesões hiper-intensas em T2 ou pelo menos uma nova lesão captante de gadolínio.</p>
        </div>
        <p className={H}>4. Paciente possui diagnóstico de Leucoencefalopatia Multifocal Progressiva (LEMP)?</p>
        <p><C on={f.lemp === false} /> Não</p><p><C on={f.lemp === true} /> Sim</p>
        <p className={H}>5. Paciente já utilizou algum medicamento para o tratamento de EM?</p>
        <p><C on={der.tratPrevio === false} /> Não</p>
        <p><C on={der.usados.length > 0} /> Sim. Qual(is)? <b>{der.usados.map((r) => familias[r.id].nome).join(", ")}</b></p>
        <p className={H}>6. Paciente apresentou ocorrência de falha ou contraindicação a algum medicamento?</p>
        <p><C on={der.tratPrevio != null && !der.comEvento.length} /> Não</p>
        <p><C on={der.comEvento.length > 0} /> Sim. Qual(is) medicamento(s)? Ocorrência de falha ou contraindicação?</p>
        <div className="pl-7 mt-1.5">
          {ordemFam.map((id) => { const r = der.comEvento.find((x) => x.id === id); return <p key={id}><C on={!!r} /> {familias[id].nome}{r ? ":" : ""} <span className="font-semibold">{r ? textoEvento(r) : ""}</span></p>; })}
        </div>
        <div className="text-right text-[9px] font-bold mt-2">Pag.1/3</div>
      </Pag>
      <Pag nova>
        <CabecalhoSESAB variante="em" />
        <p className="font-bold text-[13px] mb-3">7. Qual o Critério de McDonald o (a) paciente apresenta? Assinalar com um X.</p>
        <table className="w-full border-collapse border border-black">
          <thead><tr className="text-left align-top">{["", <>Número de surtos<span className="font-normal">(a)</span></>, "Número de lesões com evidência clínica objetiva(b)", "Critérios adicionais para o diagnóstico de EM"].map((x, i) => <th key={i} className={TD}>{x}</th>)}</tr></thead>
          <tbody>{mcdonald.map((m) => <tr key={m.id}><td className={TD + " w-12 text-center"}><C on={f.mcd === m.id} /></td><td className={TD}>{m.surtos}</td><td className={TD + " w-[32%]"}>{m.lesoes}</td><td className={TD + " w-[36%]"}>{ADIC[m.id]}</td></tr>)}</tbody>
        </table>
        <div className="mt-2 px-3 text-[11.5px]">
          <Nota>(a) Definição de surto constantes na seção “Diagnóstico” deste PCDT;</Nota>
          <Nota>(b) O diagnóstico baseado em evidência clínica objetiva de duas lesões é o mais seguro. Evidência histórica de um surto prévio, na ausência de achados neurológicos
            objetivamente documentados, pode incluir eventos históricos com sintomas e evolução característicos de um evento desmielinizante inflamatório prévio. Pelo menos um
            surto, entretanto, deve ter seu suporte em achados objetivos. Na ausência de evidência objetiva residual, é necessária cautela;</Nota>
          <Nota>(c) Nos critérios de McDonald originais (revisão de 2017), não são necessários testes adicionais, entretanto, para efeito deste PCDT adotou-se que qualquer
            diagnóstico de EM deve ser realizado com acesso à neuroimagem;</Nota>
          <Nota>(d) Ressonância Magnética para disseminação no espaço conforme descrito na seção “Diagnóstico” deste PCDT;</Nota>
          <Nota>(e) Ressonância Magnética para disseminação no tempo conforme descrito na seção “Diagnóstico” deste PCDT;</Nota>
          <Nota>(f) A presença de bandas oligoclonais no líquor não demostra disseminação no tempo, <b>contudo pode substituir a demonstração de disseminação no tempo.</b></Nota>
        </div>
        <div className="text-right text-[9px] font-bold mt-4">Pag.2/3</div>
      </Pag>
      <Pag nova>
        <CabecalhoSESAB variante="em" />
        <p className="font-bold">8. Existe necessidade de realizar mudança no tratamento?</p>
        <p><C on={!der.troca} /> Não</p>
        <p><C on={der.troca} /> Sim, justifique:</p>
        <div className="pl-7 mt-2 space-y-1.5">
          {mudancas.map(([id, , papel]) => { const r = der.troca && mud[id]?.on ? mud[id] : null; return (
            <p key={id}><C on={!!r} /> {papel || <>Falha terapêutica (definida pela incidência de um surto e evidência de no mínimo 4 novas lesões em T2 no período de 12 meses – ANEXAR RM COMPROVANDO NOVAS LESÕES EM T2).</>} <b>{r ? semPonto(r.txt) : ""}</b></p>); })}
        </div>
        <p className="mt-8 text-justify">Declaro, para os devidos fins, que o(a) paciente não apresenta critérios de exclusão, não apresenta contraindicações ao uso do medicamento
          solicitado (conforme estabelecido no item 7.7 da Portaria conjunta saes/sectics nº 08, de 12 de setembro de 2024) e satisfaz os critérios de inclusão.</p>
        <Assin alto="pt-24">Assinatura e carimbo do(a) médico(a)</Assin>
        <div className="text-right text-[9px] font-bold mt-4">Pag.3/3</div>
      </Pag>
    </div>
    </>
  );
}

/* ================= ESCALA EDSS ================= */
function TabelaEDSS({ lista, sf, extra }) {
  return (
    <table className="w-full border-collapse border border-black text-[11px] leading-[1.25]">
      <tbody>
        {lista.map((s) => [
          <tr key={s.id}><td colSpan={2} className={TD + " text-center font-bold uppercase"}>{s.nome}</td></tr>,
          ...[...s.graus.map((t, i) => [i, t]), ["x", "Desconhecido"]].map(([v, t]) => {
            const on = sf?.[s.id] === v;
            return <tr key={s.id + v}><td className={TD + (on ? " font-bold" : "")}>{t}</td><td className={TD + " w-16 text-center whitespace-pre" + (on ? " font-bold" : "")}>{on ? "X  " : ""}{v === "x" ? "(*)" : v}</td></tr>;
          }),
        ])}
        {extra}
      </tbody>
    </table>
  );
}
export function EDSS(props) {
  const { pac, d, der } = props;
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaEDSS} ok="Escala completa." />
      <TelaEDSS {...props} />
      <Imprimir label="Gerar PDF / imprimir escala" />
    </div>
    <div className="hidden print:block text-black">
      <Pag>
        <CabecalhoSESAB />
        <div className="text-center font-bold text-[13px] mb-4">ESCALA DE EDSS- SISTEMAS FUNCIONAIS (SF) PARA A ESCALA EDSS</div>
        <div className="flex justify-between text-[12px] font-bold mb-3"><span>Nome do Paciente: {pac.nome}</span><span>Data: <Data iso={d.edss.data} /></span></div>
        <TabelaEDSS lista={sistemas.slice(0, 4)} sf={d.edss.sf} />
      </Pag>
      <Pag nova>
        <CabecalhoSESAB />
        <TabelaEDSS lista={sistemas.slice(4)} sf={d.edss.sf} extra={
          <tr><td className={TD + " font-bold"}>EDSS (escore final)</td><td className={TD + " text-center font-bold"}>{der.edssTxt || " "}</td></tr>} />
        <div className="text-[11.5px]"><Assin alto="pt-12">Assinatura e carimbo do(a) médico(a)</Assin></div>
        <div className="text-right text-[9px] font-bold">2/2</div>
      </Pag>
    </div>
    </>
  );
}

/* ================= RELATÓRIO DO NEUROLOGISTA ================= */
export function Relatorio({ pac, d, up, der, med }) {
  const texto = textoRelatorio(pac, d, der, med);
  const usado = () => up("rel.usadoEm", new Date().toISOString());
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Aviso tom="slate">O relatório substitui o formulário de acesso. A SESAB pede que seja do neurologista e traga os critérios de McDonald e a ausência de critério de exclusão.</Aviso>
      <Faltando itens={der.faltaRel.filter((x) => !x.startsWith("copiar"))} ok="Relatório com todos os elementos exigidos." />
      <Alertas der={der} />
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
