import { ComoInstalar, DURACAO_INSTALAR, DURACAO_INSTALAR_VOZ } from "./ComoInstalar";
import { Composition } from "remotion";
import { Episodio01, DURACAO_EP01 } from "./Episodio01";
import { Episodio02, DURACAO_EP02 } from "./Episodio02";
import { Episodio03, DURACAO_EP03 } from "./Episodio03";
import { Episodio04, DURACAO_EP04 } from "./Episodio04";
import { Episodio05, DURACAO_EP05 } from "./Episodio05";
import { STORIES, Stories } from "./Stories";
import { Episodio06, DURACAO_EP06 } from "./Episodio06";
import { DURACAO_COPA, ModoCopaVideo } from "./ModoCopaVideo";
import { CarreiraEp01, DURACAO_CAR01 } from "./carreira/CarreiraEp01";
import { DURACAO_T1E01, T1E01 } from "./carreira/T1E01";
import { CadaCopa, DURACAO_COPAS } from "./CadaCopa";
import { Brasileirao2027, DURACAO_BR2027 } from "./Brasileirao2027";
import { SalaDeTrofeus, DURACAO_SALA } from "./SalaDeTrofeus";
import { NovoEndereco, DURACAO_ENDERECO } from "./NovoEndereco";
import { MercadoNovo, DURACAO_MERCADO } from "./MercadoNovo";
import { BaseDoClube, DURACAO_BASE, DURACAO_BASE_VOZ } from "./BaseDoClube";
import { CansacoELesoes, DURACAO_LESOES, DURACAO_LESOES_VOZ } from "./CansacoELesoes";
import { TaticasNovas, DURACAO_TATICAS, DURACAO_TATICAS_VOZ } from "./TaticasNovas";
import { VisualNovo, DURACAO_VISUAL, DURACAO_VISUAL_VOZ } from "./VisualNovo";
import { DURACAO } from "./variantes/comum";
import { VersaoCompleta } from "./variantes/VersaoCompleta";
import { VersaoFlutuante } from "./variantes/VersaoFlutuante";
import { VersaoLegendas } from "./variantes/VersaoLegendas";
import { VersaoMural } from "./variantes/VersaoMural";

const tela = { fps: 30, width: 1080, height: 1920 };

export const Raiz = () => (
  <>
    <Composition id="Episodio01" component={Episodio01} durationInFrames={DURACAO_EP01} {...tela} />
    <Composition id="Episodio02" component={Episodio02} durationInFrames={DURACAO_EP02} {...tela} />
    <Composition id="Episodio03" component={Episodio03} durationInFrames={DURACAO_EP03} {...tela} />
    <Composition id="Episodio04" component={Episodio04} durationInFrames={DURACAO_EP04} {...tela} />
    <Composition id="Episodio05" component={Episodio05} durationInFrames={DURACAO_EP05} {...tela} />
    <Composition id="Episodio06" component={Episodio06} durationInFrames={DURACAO_EP06} {...tela} />
    <Composition id="Brasileirao2027" component={Brasileirao2027} durationInFrames={DURACAO_BR2027} {...tela} />
    <Composition id="SalaDeTrofeus" component={SalaDeTrofeus} durationInFrames={DURACAO_SALA} {...tela} />
    <Composition id="MercadoNovo" component={MercadoNovo} durationInFrames={DURACAO_MERCADO} {...tela} />
    <Composition id="MercadoNovoComVoz" component={MercadoNovo} defaultProps={{ comVoz: true }} durationInFrames={DURACAO_MERCADO} {...tela} />
    <Composition id="BaseDoClube" component={BaseDoClube} durationInFrames={DURACAO_BASE} {...tela} />
    <Composition id="BaseDoClubeComVoz" component={BaseDoClube} defaultProps={{ comVoz: true }} durationInFrames={DURACAO_BASE_VOZ} {...tela} />
    <Composition id="CansacoELesoes" component={CansacoELesoes} durationInFrames={DURACAO_LESOES} {...tela} />
    <Composition id="CansacoELesoesComVoz" component={CansacoELesoes} defaultProps={{ comVoz: true }} durationInFrames={DURACAO_LESOES_VOZ} {...tela} />
    <Composition id="TaticasNovas" component={TaticasNovas} durationInFrames={DURACAO_TATICAS} {...tela} />
    <Composition id="TaticasNovasComVoz" component={TaticasNovas} defaultProps={{ comVoz: true }} durationInFrames={DURACAO_TATICAS_VOZ} {...tela} />
    <Composition id="VisualNovo" component={VisualNovo} durationInFrames={DURACAO_VISUAL} {...tela} />
    <Composition id="VisualNovoComVoz" component={VisualNovo} defaultProps={{ comVoz: true }} durationInFrames={DURACAO_VISUAL_VOZ} {...tela} />
    <Composition id="ComoInstalar" component={ComoInstalar} durationInFrames={DURACAO_INSTALAR} {...tela} />
    <Composition id="ComoInstalarComVoz" component={ComoInstalar} defaultProps={{ comVoz: true }} durationInFrames={DURACAO_INSTALAR_VOZ} {...tela} />
    <Composition id="NovoEndereco" component={NovoEndereco} durationInFrames={DURACAO_ENDERECO} {...tela} />
    <Composition id="NovoEnderecoComVoz" component={NovoEndereco} defaultProps={{ comVoz: true }} durationInFrames={DURACAO_ENDERECO} {...tela} />
    <Composition id="CadaCopa" component={CadaCopa} durationInFrames={DURACAO_COPAS} {...tela} />
    <Composition id="ModoCopa" component={ModoCopaVideo} durationInFrames={DURACAO_COPA} {...tela} />
    <Composition id="Stories" component={Stories} durationInFrames={STORIES.length} {...tela} />
    <Composition id="Ep01-A-Mural" component={VersaoMural} durationInFrames={DURACAO} {...tela} />
    <Composition id="Ep01-B-Legendas" component={VersaoLegendas} durationInFrames={DURACAO} {...tela} />
    <Composition id="Ep01-D-Completo" component={VersaoCompleta} durationInFrames={DURACAO} {...tela} />
    <Composition id="Ep01-C-Flutuante" component={VersaoFlutuante} durationInFrames={DURACAO} {...tela} />
    <Composition id="Carreira-Ep01" component={CarreiraEp01} durationInFrames={DURACAO_CAR01} {...tela} />
    <Composition id="DoZeroAoTopo-Ep01" component={T1E01} durationInFrames={DURACAO_T1E01} {...tela} />
  </>
);
