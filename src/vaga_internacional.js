const Vaga = require("./vaga");

const NIVEIS_IDIOMA = {
  "Inglês Básico": 1,
  "Inglês Técnico": 2,
  "Inglês Intermediário": 3,
  "Inglês Avançado": 4,
  "Inglês Fluente": 5
};

const COTACOES = {
  USD: 5.50,
  EUR: 6.00,
  CHF: 6.50,
  PLN: 1.50
};

class VagaInternacional extends Vaga {
  constructor(id, titulo, empresa, nivel, requisitos, idiomaExigido, experienciaMinimaAnos, salarioBase, pais, moeda) {
    super(id, titulo, empresa, nivel, requisitos, experienciaMinimaAnos, salarioBase);
    this.idiomaExigido = idiomaExigido;
    this.pais = pais;
    this.moeda = moeda;
  }

  exibirDetalhes() {
    console.log(`Vaga Internacional #${this.id}: ${this.titulo} na ${this.empresa} (${this.nivel}) - Local: ${this.pais} | Idioma: ${this.idiomaExigido} | Salário Base: ${this.salarioBase.toFixed(2)} ${this.moeda} | Requisitos: ${this.requisitos.join(", ")}`);
  }

  salarioEmReais() {
    const cotacao = COTACOES[this.moeda];

    if (cotacao === undefined) {
      throw new Error(`Cotação não encontrada para a moeda ${this.moeda}`);
    }

    return this.salarioBase * cotacao;
  }

  calcularPercentualAderencia(habilidades, idioma) {
    const resultado = super.calcularPercentualAderencia(habilidades);

    const pesoCandidato = NIVEIS_IDIOMA[idioma];
    const pesoExigido = NIVEIS_IDIOMA[this.idiomaExigido];

    const atendeIdioma =
      pesoCandidato !== undefined &&
      pesoExigido !== undefined &&
      pesoCandidato >= pesoExigido;

    resultado.atendeIdioma = atendeIdioma;
    resultado.elegivel = atendeIdioma;

    return resultado;
  }

  compararRequisitos(habilidades, idioma) {
    super.compararRequisitos(habilidades, idioma);

    const { atendeIdioma } = this.calcularPercentualAderencia(habilidades, idioma);
    console.log(
      atendeIdioma
        ? `Idioma: seu nível (${idioma}) atende ao exigido (${this.idiomaExigido}).`
        : `Idioma: vaga desqualificada. Exigido: ${this.idiomaExigido} | Seu nível: ${idioma}.`
    );
  }

  gerarRecomendacao(habilidades, idioma) {
    const recomendacao = super.gerarRecomendacao(habilidades, idioma);
    const { atendeIdioma } = this.calcularPercentualAderencia(habilidades, idioma);

    if (!atendeIdioma) {
      recomendacao.idiomaNecessario = this.idiomaExigido;
    }

    return recomendacao;
  }
}

module.exports = VagaInternacional;
