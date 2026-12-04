const candidato = require("./candidato");
const vagasDados = require("./bd_vagas");
const vagasInternacionaisDados = require("./bd_vagas_internacionais");
const Vaga = require("./vaga");
const VagaInternacional = require("./vaga_internacional");

function criarVagas() {
  const nacionais = vagasDados.map(
    (v) => new Vaga(v.id, v.titulo, v.empresa, v.nivel, v.requisitos, v.salarioBase)
  );

  const internacionais = vagasInternacionaisDados.map(
    (v) => new VagaInternacional(
      v.id, v.titulo, v.empresa, v.nivel, v.requisitos, v.salarioBase,
      v.pais, v.moeda, v.idiomaExigido
    )
  );

  return [...nacionais, ...internacionais];
}

const todasAsVagas = criarVagas();
const melhor = Vaga.encontrarMelhorVaga(todasAsVagas, candidato);

if (melhor) {
  console.log("Melhor vaga:");
  melhor.vaga.exibirDetalhes();
  console.log(`Aderência: ${melhor.resultado.percentual.toFixed(1)}% | Salário: R$ ${melhor.vaga.salarioEmReais().toFixed(2)}`);
} else {
  console.log("Nenhuma vaga elegível para o seu perfil.");
}
