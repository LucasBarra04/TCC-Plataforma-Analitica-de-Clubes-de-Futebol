import type { ResultadoCorrelacao } from "./types";

export type TomInterpretacao = "significativo" | "inconclusivo";
export type Favorece = "H1" | "H2" | "H3" | "direcaoInesperada" | "inconclusivo";

export interface Interpretacao {
  rotulo: string;
  texto: string;
  tom: TomInterpretacao;
  favorece: Favorece;
}

const NOMES_VARIAVEL: Record<string, string> = {
  gastoContratacoes: "gasto em contratações",
  despesaOperacional: "despesas operacionais",
  receitaBruta: "receita bruta",
  endividamento: "endividamento",
  custoFutebol: "custo do futebol",
  concentracaoReceita: "concentração de receita",
  pontuacaoCbfBruta: "desempenho CBF",
  pontuacaoConmebolBruta: "desempenho CONMEBOL",
};

const LIMIAR = 0.05;
const LIMIAR_INDICIO = 0.1;

export function nomeVariavel(chave: string): string {
  return NOMES_VARIAVEL[chave] ?? chave;
}

function avaliarPar(r: ResultadoCorrelacao) {
  const pearsonSig = r.pearsonP !== null && r.pearsonP < LIMIAR;
  const spearmanSig = r.spearmanP !== null && r.spearmanP < LIMIAR;
  const significativo = pearsonSig || spearmanSig;

  const menorP = Math.min(r.pearsonP ?? 1, r.spearmanP ?? 1);
  const indicioFraco = !significativo && menorP < LIMIAR_INDICIO;

  const coefDirecao = pearsonSig || !spearmanSig ? r.pearsonR : r.spearmanR;
  const positiva = (coefDirecao ?? 0) > 0;

  let onde = "";
  if (pearsonSig && spearmanSig) onde = "em Pearson e em Spearman";
  else if (pearsonSig) onde = "só em Pearson";
  else if (spearmanSig) onde = "só em Spearman";

  return { significativo, indicioFraco, positiva, onde };
}

function formatarP(r: ResultadoCorrelacao): string {
  const p = r.pearsonP !== null ? r.pearsonP.toFixed(3) : "N/D";
  const ps = r.spearmanP !== null ? r.spearmanP.toFixed(3) : "N/D";
  return `Pearson p=${p}; Spearman p=${ps}`;
}

export function interpretarResultado(r: ResultadoCorrelacao, tipo: "volume" | "qualidade"): Interpretacao {
  const varX = nomeVariavel(r.variavelX);
  const varY = nomeVariavel(r.variavelY);

  if (r.pearsonP === null && r.spearmanP === null) {
    return {
      rotulo: "Sem resultado",
      texto: `Não foi possível calcular a correlação entre ${varX} e ${varY}. ${r.nota}`,
      tom: "inconclusivo",
      favorece: "inconclusivo",
    };
  }

  const { significativo, indicioFraco, positiva, onde } = avaliarPar(r);
  const ps = formatarP(r);

  if (tipo === "volume") {
    if (significativo && positiva) {
      return {
        rotulo: "Favorece H2",
        texto: `Associação positiva e significativa ${onde} (${ps}) entre ${varX} e ${varY}: mais recurso aparece junto de mais desempenho.`,
        tom: "significativo",
        favorece: "H2",
      };
    }
    if (significativo && !positiva) {
      return {
        rotulo: "Significativo, direção inesperada",
        texto: `Associação negativa e significativa ${onde} (${ps}) entre ${varX} e ${varY}, o oposto do previsto em H2.`,
        tom: "significativo",
        favorece: "direcaoInesperada",
      };
    }
    if (indicioFraco) {
      return {
        rotulo: "Indício fraco",
        texto: `${ps}: perto do limiar de 0,05, mas sem significância. Com N=${r.n}, não é conclusivo para nenhum dos lados.`,
        tom: "inconclusivo",
        favorece: "inconclusivo",
      };
    }
    return {
      rotulo: "Sem evidência para rejeitar H1",
      texto: `Sem associação estatisticamente significativa entre ${varX} e ${varY} (${ps}). Não há evidência suficiente para rejeitar H1.`,
      tom: "significativo",
      favorece: "H1",
    };
  }

  if (significativo && !positiva) {
    return {
      rotulo: "Favorece H3",
      texto: `Associação negativa e significativa ${onde} (${ps}): mais ${varX} aparece junto de menor ${varY}. Como valor maior em ${varX} indica pior controle financeiro, isso favorece H3.`,
      tom: "significativo",
      favorece: "H3",
    };
  }
  if (significativo && positiva) {
    return {
      rotulo: "Significativo, direção inesperada",
      texto: `Associação positiva e significativa ${onde} (${ps}) entre ${varX} e ${varY}, o oposto do sentido que favoreceria H3.`,
      tom: "significativo",
      favorece: "direcaoInesperada",
    };
  }
  if (indicioFraco) {
    return {
      rotulo: "Indício fraco",
      texto: `${ps}: perto do limiar de 0,05, mas sem significância com N=${r.n}.`,
      tom: "inconclusivo",
      favorece: "inconclusivo",
    };
  }
  return {
    rotulo: "Sem associação",
    texto: `Sem associação estatisticamente significativa entre ${varX} e ${varY} (${ps}). Não há evidência suficiente para rejeitar a nulidade de H3.`,
    tom: "inconclusivo",
    favorece: "inconclusivo",
  };
}
