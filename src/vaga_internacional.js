const Vaga = require("./vaga");

const NIVEIS_IDIOMA = {
  "Inglês Básico": 1,
  "Inglês Técnico": 2,
  "Inglês Intermediário": 3,
  "Inglês Avançado": 4,
  "Inglês Fluente": 5
};

class VagaInternacional extends Vaga {
  constructor(id, titulo, empresa, nivel, requisitos, salarioBase, pais, moeda, idiomaExigido) {
    super(id, titulo, empresa, nivel, requisitos, salarioBase);
    this.pais = pais;
    this.moeda = moeda;
    this.idiomaExigido = idiomaExigido;
  }

  exibirDetalhes() {
    console.log(`Vaga Internacional #${this.id}: ${this.titulo} na ${this.empresa} (${this.nivel}) - Local: ${this.pais} | Idioma: ${this.idiomaExigido} | Salário Base: ${this.salarioBase.toFixed(2)} ${this.moeda} | Requisitos: ${this.requisitos.join(", ")}`);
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
}

module.exports = VagaInternacional;
