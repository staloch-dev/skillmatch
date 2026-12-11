<div align="center">

# 🎯 SkillMatch JS: Motor de Matching entre Candidato e Vagas de Tecnologia

![JavaScript](https://img.shields.io/badge/JavaScript-puro-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-24.21.0-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![VS Code](https://img.shields.io/badge/VS_Code-1.145.2-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white)
![Git](https://img.shields.io/badge/Git-2.56.1-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-repositório_público-181717?style=for-the-badge&logo=github&logoColor=white)

Simulador em JavaScript puro que compara o perfil de um candidato com vagas de tecnologia, calcula a compatibilidade de cada vaga, indica a melhor e recomenda o que estudar. Os dados chegam por um servidor simulado, com atraso e tratamento de erros.

</div>

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Como Executar](#-como-executar)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Regras de Negócio](#-regras-de-negócio)
- [Arquitetura Cliente-Servidor](#-arquitetura-cliente-servidor)
- [Conceitos do Módulo 01 Aplicados](#-conceitos-do-módulo-01-aplicados)
- [Versionamento (GitFlow Simplificado)](#-versionamento-gitflow-simplificado)
- [Extensões do VS Code](#-extensões-do-vs-code)
- [Exemplo de Saída](#-exemplo-de-saída)
- [Decisões de Projeto e Limitações](#-decisões-de-projeto-e-limitações)

## 🌐 Visão Geral

O **SkillMatch JS** simula o trabalho de triagem de um time de RH: dado o perfil de um candidato e uma lista de vagas, o sistema descobre o quanto o candidato atende a cada vaga, o que falta para chegar lá e qual vaga vale mais a pena.

A solução oferece:

- **Perfil do candidato** (nome, nível, idioma, habilidades e anos de experiência) e **14 vagas fictícias**, 7 nacionais e 7 internacionais
- **Percentual de compatibilidade** de 0 a 100 para cada vaga, com classificação em **Alta**, **Média** ou **Baixa**
- **Lista de habilidades faltantes** por vaga
- **Elegibilidade** por experiência mínima e, nas vagas internacionais, por nível de idioma
- **Melhor vaga** entre as elegíveis, com desempate pelo salário convertido para reais
- **Recomendação de estudos** priorizada pelas habilidades que mais faltam
- **Servidor simulado** com Promise, atraso de rede e tratamento de falhas

## 🛠 Tecnologias Utilizadas

| Tecnologia | Versão | Justificativa |
|---|---|---|
| JavaScript | puro | Linguagem do projeto, sem frameworks nem bibliotecas externas. |
| Node.js | 24.21.0 | Ambiente que executa o código no terminal. É a versão em que o projeto foi desenvolvido e testado. |
| VS Code | 1.145.2 | Editor utilizado no desenvolvimento. |
| Git | 2.56.1 | Versionamento do código, com branches por funcionalidade. |
| GitHub | — | Repositório público e Pull Requests para integrar cada branch. |
| Trello | — | Quadro Kanban com as tarefas do projeto. |

> 💡 O projeto não tem dependências externas. Não existe `package.json` nem é preciso rodar `npm install`.

## ▶ Como Executar

### Pré-requisito

| Ferramenta | Versão | Link |
|---|---|---|
| Node.js | 24.21.0 (versão testada) | https://nodejs.org/ |

### Passo a passo

```bash
git clone https://github.com/staloch-dev/skillmatch.git
cd skillmatch
node src/skillmatch.js
```

A execução leva cerca de 2 segundos, por causa do atraso simulado de cada busca ao servidor.

### Testando o tratamento de falha

No topo de `src/skillmatch.js`, mude a constante e execute de novo:

```javascript
const SIMULAR_FALHA = true;
```

O sistema avisa que as buscas falharam, informa que não há vagas para analisar e termina sem quebrar. Volte para `false` para o funcionamento normal.

## 📁 Estrutura do Projeto

```
skillmatch/
├── src/
│   ├── skillmatch.js
│   ├── candidato.js
│   ├── bd_vagas.js
│   ├── bd_vagas_internacionais.js
│   ├── vaga.js
│   └── vaga_internacional.js
├── .gitignore
└── README.md
```

| Arquivo | Responsabilidade |
|---|---|
| `skillmatch.js` | Ponto de entrada. Simula o servidor, carrega e instancia as vagas e imprime o relatório completo. |
| `candidato.js` | Objeto literal com o perfil do candidato: nome, área de interesse, nível, idioma, habilidades e anos de experiência. |
| `bd_vagas.js` | Array com as 7 vagas nacionais. Funciona como o "banco de dados" do servidor simulado. |
| `bd_vagas_internacionais.js` | Array com as 7 vagas internacionais, com país, moeda e idioma exigido. |
| `vaga.js` | Classe `Vaga`: cálculo de aderência, elegibilidade por experiência, melhor vaga e recomendação de estudos. |
| `vaga_internacional.js` | Classe `VagaInternacional`, que herda de `Vaga` e acrescenta idioma e conversão de moeda. |

### Por que herança?

Uma vaga internacional **é uma vaga**: tem requisitos, salário e experiência mínima. Ela só acrescenta o que é dela: país, moeda e idioma exigido. Por isso `VagaInternacional extends Vaga` e **sobrescreve** `exibirDetalhes`, `salarioEmReais`, `calcularPercentualAderencia`, `compararRequisitos` e `gerarRecomendacao`. Quem usa a lista não precisa saber o tipo de cada vaga: chama o mesmo método, e cada classe responde do seu jeito (polimorfismo).

## 📐 Regras de Negócio

Todas as regras estão implementadas nas classes `Vaga` e `VagaInternacional` e se aplicam igualmente a todas as vagas.

### Compatibilidade

| Código | Regra |
|---|---|
| RN01 | O percentual de aderência é `requisitos atendidos ÷ total de requisitos × 100`. A comparação **ignora maiúsculas e minúsculas**. Uma vaga sem requisitos vale 100%. |
| RN02 | A classificação usa duas constantes: **80% ou mais** é **Alta**, de **50% a 79%** é **Média** e **abaixo de 50%** é **Baixa** (`ADERENCIA_MINIMA_ALTA` e `ADERENCIA_MINIMA_MEDIA`). |
| RN03 | Para cada vaga, o sistema lista os requisitos que o candidato **possui** e os que **faltam**. |

> 💡 O percentual considera **apenas habilidades**. Experiência e idioma não entram no cálculo: eles decidem a elegibilidade.

### Elegibilidade

| Código | Regra |
|---|---|
| RN04 | Se a experiência do candidato for **menor** que a exigida (`experienciaMinimaAnos`), a vaga fica **inelegível** (`elegivel: false`). Quando a vaga não informa experiência, vale 0. |
| RN05 | Nas vagas internacionais, o idioma segue uma **hierarquia de níveis**. O candidato atende se o nível dele for **igual ou maior** que o exigido. Um nível que não existe na tabela torna a vaga inelegível. |
| RN06 | A vaga internacional só é elegível se atender **experiência e idioma**. A subclasse soma sua condição à da classe-mãe (`resultado.elegivel && atendeIdioma`) sem desfazer a regra de experiência. |

> **🌐 Hierarquia de idiomas:**
>
> `1` Inglês Básico ➔ `2` Inglês Técnico ➔ `3` Inglês Intermediário ➔ `4` Inglês Avançado ➔ `5` Inglês Fluente
>
> 💡 **Por que "Técnico" vem antes de "Intermediário"?** Inglês técnico envolve ler documentação e termos da área, enquanto o intermediário pressupõe comunicação geral.

### Melhor vaga

| Código | Regra |
|---|---|
| RN07 | A melhor vaga é a de **maior aderência entre as elegíveis**. Vagas inelegíveis nunca são escolhidas. |
| RN08 | Em caso de **empate** na aderência, vence a vaga com maior **salário em reais** (`salarioEmReais()`). |
| RN09 | O salário das vagas internacionais é convertido por **cotações simuladas** fixas. Uma moeda sem cotação lança erro, evitando um `NaN` silencioso. |

> **💱 Cotações simuladas utilizadas na conversão:**
>
> * `USD` **Dólar Americano** ➔ `R$ 5,50`
> * `EUR` **Euro** ➔ `R$ 6,00`
> * `CHF` **Franco Suíço** ➔ `R$ 6,50`
> * `PLN` **Zlóti Polonês** ➔ `R$ 1,50`

### Recomendação de estudos

| Código | Regra |
|---|---|
| RN10 | Entram na recomendação as vagas do **nível do candidato** ou do **nível imediatamente acima**, com **50% ou mais** de aderência e algo a estudar. Vagas de dois ou mais níveis acima não entram, para não sugerir habilidades distantes do momento do candidato. |
| RN11 | **Critério de prioridade:** as habilidades faltantes são ordenadas pelo **número de vagas em que aparecem**. Em caso de empate, vem primeiro a habilidade da vaga de **maior aderência**. |
| RN12 | O **idioma é apenas informativo**: o relatório diz quantas vagas exigem inglês acima do nível do candidato, sem sugerir um nível a estudar. |
| RN13 | A recomendação **ignora a experiência**, porque experiência não é algo que se estuda. Por isso uma vaga do nível acima, mesmo inelegível por experiência, pode gerar recomendação de habilidades. É a progressão de carreira. |

> **📈 Hierarquia de níveis de carreira:**
>
> `1` Júnior ➔ `2` Pleno ➔ `3` Sênior ➔ `4` Especialista
