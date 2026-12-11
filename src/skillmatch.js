const candidato = require("./candidato");
const vagasDados = require("./bd_vagas");
const vagasInternacionaisDados = require("./bd_vagas_internacionais");
const Vaga = require("./vaga");
const VagaInternacional = require("./vaga_internacional");

const SIMULAR_FALHA = false;
const ATRASO_MS = 1000;

const BANCOS = {
  nacionais: vagasDados,
  internacionais: vagasInternacionaisDados
};

function criarContadorDeBuscas() {
  let total = 0;

  return function () {
    total += 1;
    return total;
  };
}

const registrarBusca = criarContadorDeBuscas();

function informarCarregamento(tipo, quantidade) {
  console.log(`Servidor: ${quantidade} vagas ${tipo} carregadas.`);
}

function buscarVagas(tipo, aoConcluir, falhar) {
  const numero = registrarBusca();
  console.log(`Busca nº ${numero}: solicitando vagas ${tipo}...`);

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (falhar) {
        reject(new Error(`Falha de conexão ao buscar vagas ${tipo}.`));
        return;
      }

      const dados = BANCOS[tipo];

      if (dados === undefined) {
        reject(new Error(`Tipo de vaga desconhecido: ${tipo}.`));
        return;
      }

      aoConcluir(tipo, dados.length);
      resolve(dados);
    }, ATRASO_MS);
  });
}

async function carregarVagas(tipo) {
  try {
    return await buscarVagas(tipo, informarCarregamento, SIMULAR_FALHA);
  } catch (erro) {
    console.log(`Falha ao carregar vagas ${tipo}: ${erro.message}`);
    return [];
  }
}

function criarVagas(dadosNacionais, dadosInternacionais) {
  const nacionais = dadosNacionais.map(
    (v) => new Vaga(v.id, v.titulo, v.empresa, v.nivel, v.requisitos, v.experienciaMinimaAnos, v.salarioBase)
  );

  const internacionais = dadosInternacionais.map(
    (v) => new VagaInternacional(
      v.id, v.titulo, v.empresa, v.nivel, v.requisitos, v.idiomaExigido,
      v.experienciaMinimaAnos, v.salarioBase, v.pais, v.moeda
    )
  );

  return [...nacionais, ...internacionais];
}

function exibirComparacoes(vagas) {
  console.log("\n~~~ Compatibilidade com Cada Vaga ~~~");

  for (const vaga of vagas) {
    console.log("~".repeat(100));
    vaga.exibirDetalhes();
    vaga.compararRequisitos(candidato);
  }
}

function exibirMelhorVaga(vagas) {
  const melhor = Vaga.encontrarMelhorVaga(vagas, candidato);

  console.log("\n~~~ Melhor Vaga ~~~");

  if (melhor) {
    const experienciaExigida = melhor.vaga.experienciaMinimaAnos;
    
    melhor.vaga.exibirDetalhes();
    console.log(`Aderência: ${melhor.resultado.percentual.toFixed(1)}% | Salário: R$ ${melhor.vaga.salarioEmReais().toFixed(2)}`);
    console.log(
      experienciaExigida === 0
        ? "Experiência: não exigida."
        : `Experiência: sua experiência (${candidato.experienciaAnos}) atende ao mínimo exigido (${exigida} ${exigida === 1 ? "ano" : "anos"}).`
    );
  } else {
    console.log("Nenhuma vaga elegível para o seu perfil.");
  }
}

function exibirRecomendacaoEstudos(vagas) {
  const { vagasComIdioma, habilidades } = Vaga.recomendarEstudos(vagas, candidato);

  console.log("\n~~~ Recomendação de Estudos ~~~");

  if (vagasComIdioma === 0 && habilidades.length === 0) {
    console.log("Nenhuma recomendação: não há vagas do seu nível com 50% ou mais de aderência que exijam novos estudos.");
    return;
  }

  if (vagasComIdioma > 0) {
    console.log(`Idioma: ${vagasComIdioma} ${vagasComIdioma === 1 ? "vaga exige" : "vagas exigem"} inglês acima do seu nível (${candidato.idioma}).`
    );
  }

  if (habilidades.length > 0) {
    console.log("\nHabilidades prioritárias (as que mais faltam primeiro):");

    for (let i = 0; i < habilidades.length; i++) {
      const h = habilidades[i];
      console.log(`${i + 1}. ${h.habilidade} (falta em ${h.vagas} ${h.vagas === 1 ? "vaga" : "vagas"})`);
    }
  }
}

function executarSecao(nome, secao) {
  try {
    secao();
  } catch (erro) {
    console.log(`Não foi possível gerar a seção "${nome}": ${erro.message}`);
  }
}

async function main() {
  try {
    const nacionais = await carregarVagas("nacionais");
    const internacionais = await carregarVagas("internacionais");

    const todasAsVagas = criarVagas(nacionais, internacionais);

    if (todasAsVagas.length === 0) {
      console.log("Nenhuma vaga disponível para análise.");
      return;
    }

    console.log(`Total: ${todasAsVagas.length} vagas instanciadas.\n`);

    executarSecao("Compatibilidade", () => exibirComparacoes(todasAsVagas));
    executarSecao("Melhor vaga", () => exibirMelhorVaga(todasAsVagas));
    executarSecao("Recomendação", () => exibirRecomendacaoEstudos(todasAsVagas));
  } catch (erro) {
    console.log(`Erro inesperado: ${erro.message}`);
  }
}

main();
