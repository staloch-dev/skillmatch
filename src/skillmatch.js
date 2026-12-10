const candidato = require("./candidato");
const vagasDados = require("./bd_vagas");
const vagasInternacionaisDados = require("./bd_vagas_internacionais");
const Vaga = require("./vaga");
const VagaInternacional = require("./vaga_internacional");

function criarContadorDeBuscas() {
  let total = 0;

  return function () {
    total += 1;
    return total;
  };
}

const proximaBusca = criarContadorDeBuscas();

const SIMULAR_FALHA = false;
const ATRASO_MS = 1000;

const BANCOS = {
  nacionais: vagasDados,
  internacionais: vagasInternacionaisDados
};

function informarCarregamento(tipo, quantidade) {
  console.log(`Servidor: ${quantidade} vagas ${tipo} carregadas.`);
}

function buscarVagas(tipo, aoConcluir, falhar) {
  const numero = proximaBusca();
  console.log(`Busca nº ${numero}: solicitando vagas ${tipo}...`);

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (falhar) {
        reject(new Error(`Falha de conexão ao buscar vagas ${tipo}.`));
        return;
      }

      const dados = BANCOS[tipo];

      if (dados === undefined) {
        reject(new Error(`Tipo de vaga desconhecida: ${tipo}.`));
        return;
      }

      aoConcluir(tipo, dados.length);
      resolve(dados);
    }, ATRASO_MS);
  });
}

function criarVagas(dadosNacionais, dadosInternacionais) {
  const nacionais = dadosNacionais.map(
    (v) => new Vaga(v.id, v.titulo, v.empresa, v.nivel, v.requisitos, v.salarioBase)
  );

  const internacionais = dadosInternacionais.map(
    (v) => new VagaInternacional(
      v.id, v.titulo, v.empresa, v.nivel, v.requisitos, v.salarioBase,
      v.pais, v.moeda, v.idiomaExigido
    )
  );

  return [...nacionais, ...internacionais];
}

function exibirMelhorVaga(vagas) {
  const melhor = Vaga.encontrarMelhorVaga(vagas, candidato);

  if (melhor) {
    console.log("Melhor vaga:");
    melhor.vaga.exibirDetalhes();
    console.log(`Aderência: ${melhor.resultado.percentual.toFixed(1)}% | Salário: R$ ${melhor.vaga.salarioEmReais().toFixed(2)}`);
  } else {
    console.log("Nenhuma vaga elegível para o seu perfil.");
  }
}

function exibirRecomendacaoEstudos(vagas) {
  const { vagasComIdioma, habilidades } = Vaga.recomendarEstudos(vagas, candidato);

  console.log("\nRecomendação de Estudos:");

  if (vagasComIdioma > 0 || habilidades.length > 0) {
    if (vagasComIdioma > 0) {
      console.log(
        `Idioma: ${vagasComIdioma} ${vagasComIdioma === 1 ? "vaga exige" : "vagas exigem"} inglês acima do seu nível (${candidato.idioma}).`
      );
    }

    if (habilidades.length > 0) {
      console.log("\nHabilidades prioritárias (as que mais faltam primeiro):");

      for (let i = 0; i < habilidades.length; i++) {
        const h = habilidades[i];
        console.log(`${i + 1}. ${h.habilidade} (falta em ${h.vagas} ${h.vagas === 1 ? "vaga" : "vagas"})`);
      }
    }
  } else {
    console.log("Nenhuma recomendação: não há vagas do seu nível com 50% ou mais de aderência que exijam novos estudos.");
  }
}

function exibirComparacoes(vagas) {
  console.log("~~~ Compatibilidade com cada vaga ~~~");

  for (const vaga of vagas) {
    console.log("\n" + "-".repeat(60));
    vaga.exibirDetalhes();
    vaga.compararRequisitos(candidato.habilidades, candidato.idioma);
  }
}

function executarSecao(nome, secao) {
  try {
    secao();
  } catch (erro) {
    console.log(`Não foi possível gerar a seção "${nome}": ${erro.message}`);
  }
}

async function carregarVagas(tipo) {
  try {
    return await buscarVagas(tipo, informarCarregamento, SIMULAR_FALHA);
  } catch (erro) {
    console.log(`Falha ao carregar vagas ${tipo}: ${erro.message}`);
    return [];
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
