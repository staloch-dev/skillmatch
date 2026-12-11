const ADERENCIA_MINIMA_ALTA = 80;
const ADERENCIA_MINIMA_MEDIA = 50;
const NIVEIS_CARREIRA = {
  "Júnior": 1,
  "Pleno": 2,
  "Sênior": 3,
  "Especialista": 4
};

class Vaga {
  constructor(id, titulo, empresa, nivel, requisitos, experienciaMinimaAnos, salarioBase) {
    this.id = id;
    this.titulo = titulo;
    this.empresa = empresa;
    this.nivel = nivel;
    this.requisitos = requisitos;
    this.experienciaMinimaAnos = experienciaMinimaAnos || 0;
    this.salarioBase = salarioBase;
  }

  exibirDetalhes() {
    console.log(
      `Vaga #${this.id}: ${this.titulo} na ${this.empresa} (Nível ${this.nivel}) - Salário: R$${this.salarioBase.toFixed(2)} | Requisitos: ${this.requisitos.join(", ")}`
    );
  }

  salarioEmReais() {
    return this.salarioBase;
  }

  calcularPercentualAderencia(candidato) {
    const habilidadesLower = candidato.habilidades.map((h) => h.toLowerCase());

    const possui = this.requisitos.filter((requisito) =>
      habilidadesLower.includes(requisito.toLowerCase())
    );

    const falta = this.requisitos.filter((requisito) =>
      !habilidadesLower.includes(requisito.toLowerCase())
    );

    const percentual = this.requisitos.length > 0
      ? (possui.length / this.requisitos.length) * 100
      : 100;

    let faixa;
    if (percentual >= ADERENCIA_MINIMA_ALTA) {
      faixa = "Alta";
    } else if (percentual >= ADERENCIA_MINIMA_MEDIA) {
      faixa = "Média";
    } else {
      faixa = "Baixa";
    }

    const atendeExperiencia = candidato.experienciaAnos >= this.experienciaMinimaAnos;

    return { possui, falta, percentual, faixa, atendeExperiencia, elegivel: atendeExperiencia };
  }

  compararRequisitos(candidato) {
    const { possui, falta, percentual, faixa, atendeExperiencia } =
      this.calcularPercentualAderencia(candidato);

    console.log(`Aderência: ${percentual.toFixed(1)}% | Compatibilidade: ${faixa}`);

    console.log(
      possui.length > 0
        ? `Requisitos atendidos: ${possui.join(", ")}.`
        : "Nenhum requisito atendido."
    );

    console.log(
      falta.length > 0
        ? `Requisitos faltando: ${falta.join(", ")}.`
        : "Você atende a todos os requisitos desta vaga!"
    );

    const anos = this.experienciaMinimaAnos === 1 ? "ano" : "anos";

    if (this.experienciaMinimaAnos === 0) {
      console.log("Experiência: não exigida.");
    } else if (atendeExperiencia) {
      console.log(`Experiência: sua experiência (${candidato.experienciaAnos}) atende ao mínimo exigido (${this.experienciaMinimaAnos} ${anos}).`);
    } else {
      console.log(`Experiência: vaga desqualificada. Mínimo exigido: ${this.experienciaMinimaAnos} ${anos} | Sua experiência: ${candidato.experienciaAnos}.`);
    }
  }

  static encontrarMelhorVaga(listaVagas, candidato) {
    const avaliadas = listaVagas
      .map((vaga) => ({
        vaga,
        resultado: vaga.calcularPercentualAderencia(candidato)
      }))
      .filter(({ resultado }) => resultado.elegivel);

    if (avaliadas.length === 0) {
      return null;
    }

    return avaliadas.reduce((melhor, atual) => {
      if (atual.resultado.percentual > melhor.resultado.percentual) {
        return atual;
      }

      const empate = atual.resultado.percentual === melhor.resultado.percentual;
      if (empate && atual.vaga.salarioEmReais() > melhor.vaga.salarioEmReais()) {
        return atual;
      }

      return melhor;
    });
  }

  gerarRecomendacao(candidato) {
    const { falta, percentual } = this.calcularPercentualAderencia(candidato);

    return {
      vaga: this,
      percentual,
      idiomaNecessario: null,
      habilidades: falta
    };
  }

  static recomendarEstudos(listaVagas, candidato) {
    const pesoCandidato = NIVEIS_CARREIRA[candidato.nivel];

    const recomendacoes = listaVagas
      .filter((vaga) => {
        const pesoVaga = NIVEIS_CARREIRA[vaga.nivel];
        return pesoVaga === pesoCandidato || pesoVaga === pesoCandidato + 1;
      })
      .filter((vaga) => {
        const { percentual } = vaga.calcularPercentualAderencia(candidato);
        return percentual >= ADERENCIA_MINIMA_MEDIA;
      })
      .map((vaga) => vaga.gerarRecomendacao(candidato))
      .filter((r) => r.habilidades.length > 0 || r.idiomaNecessario !== null);

    const vagasComIdioma = recomendacoes.filter((r) => r.idiomaNecessario !== null).length;

    const habilidades = [];
    for (const r of recomendacoes) {
      for (const nome of r.habilidades) {
        const item = habilidades.find((h) => h.habilidade === nome);

        if (item) {
          item.vagas += 1;
          if (r.percentual > item.melhorAderencia) {
            item.melhorAderencia = r.percentual;
          }
        } else {
          habilidades.push({ habilidade: nome, vagas: 1, melhorAderencia: r.percentual });
        }
      }
    }

    habilidades.sort((a, b) => {
      if (b.vagas !== a.vagas) {
        return b.vagas - a.vagas;
      }
      return b.melhorAderencia - a.melhorAderencia;
    });

    return { vagasComIdioma, habilidades };
  }
}

module.exports = Vaga;
