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
- [Versionamento e GitFlow](#-versionamento-e-gitflow)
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

## 🏗 Arquitetura Cliente-Servidor

### Como a internet funciona

Quando você abre um site, o seu dispositivo (o **cliente**) envia uma **requisição** pela internet a outro computador (o **servidor**). O servidor processa o pedido e devolve uma **resposta**. Esse caminho leva tempo, e a resposta pode chegar com atraso ou nem chegar. Por isso quem faz o pedido precisa **esperar** sem travar o resto do programa e saber **o que fazer quando algo dá errado**.

### Como aparece neste projeto

O projeto não usa um servidor real: ele **simula** um. Os arquivos de dados são o "banco" do servidor, e o `skillmatch.js` faz o papel de cliente.

```mermaid
sequenceDiagram
    autonumber
    participant C as Cliente (main)
    participant S as Servidor Simulado (buscarVagas)

    C->>+S: carregarVagas("nacionais")
    Note right of S: Espera 1s (setTimeout)
    S-->>-C: 7 vagas (resolve)

    C->>+S: carregarVagas("internacionais")
    Note right of S: Espera 1s (setTimeout)
    S-->>-C: 7 vagas (resolve)

    C->>C: criarVagas()
    C->>C: Gerar relatório completo
```

| Peça | Papel |
|---|---|
| `buscarVagas` | **Servidor.** Devolve uma **Promise** que só se resolve depois de `ATRASO_MS` (`setTimeout`) ou rejeita com erro. |
| `carregarVagas` | **Cliente.** Pede as vagas e **espera com `await`**. Se falhar, avisa e devolve lista vazia, e o programa continua. |
| `criarContadorDeBuscas` | **Closure.** Guarda o total de buscas feitas sem usar variável global. |
| `informarCarregamento` | **Callback.** Função passada a `buscarVagas` e chamada quando a busca termina. |
| `executarSecao` | **Callback com `try/catch`.** Recebe cada seção do relatório como função, e uma falha isolada não derruba as outras. |
| `main` | **Programa principal.** `async`, com `try/catch` externo para qualquer erro inesperado. |

> 💡 As duas buscas acontecem **em sequência** (`await` em cada uma). Com `Promise.all` elas rodariam em paralelo, o que fica como melhoria futura.

## 🎓 Conceitos do Módulo 01 Aplicados

| Conceito | Onde aparece |
|---|---|
| Tipos de dados (string, número, booleano, array, objeto) | `candidato.js`, `bd_vagas.js` e `bd_vagas_internacionais.js` |
| `const` e `let` | Em todo o código: `const` por padrão, `let` só quando o valor muda (`faixa` e `total`) |
| Operadores lógicos e matemáticos | `calcularPercentualAderencia` (percentual) e `elegivel && atendeIdioma` |
| `if / else` | Classificação em Alta, Média e Baixa, e desqualificação por experiência |
| Operador ternário | Mensagens do relatório, como `vagas exigem` ou `vaga exige` |
| `for` e `for...of` | `exibirComparacoes` (`for...of`) e a lista de habilidades da recomendação (`for`) |
| Funções e arrow functions | Todo o `skillmatch.js` e os callbacks dos métodos de array |
| Métodos de array | `map` (`criarVagas`), `filter` (possui, falta e elegíveis), `find` e `sort` (`recomendarEstudos`) e `reduce` (`encontrarMelhorVaga`) |
| Objetos e chaves e valores | Candidato, vagas, `BANCOS`, `COTACOES`, `NIVEIS_IDIOMA` e `NIVEIS_CARREIRA` |
| Classe, construtor, atributos e métodos | `Vaga` e `VagaInternacional` |
| Herança | `VagaInternacional extends Vaga`, com `super` e sobrescrita de métodos |
| `this` | Nos métodos das classes, como `this.requisitos` e `this.experienciaMinimaAnos` |
| Método estático | `Vaga.encontrarMelhorVaga` e `Vaga.recomendarEstudos` |
| Callback | `informarCarregamento` e `executarSecao` |
| Closure | `criarContadorDeBuscas` |
| Promise | `buscarVagas` |
| `async / await` | `carregarVagas` e `main` |
| `try / catch` | `carregarVagas`, `executarSecao` e `main` |

### `var`, `let` e `const`

| Palavra | Escopo | Reatribuição | Uso neste projeto |
|---|---|---|---|
| `var` | Função, com *hoisting* (sobe para o topo) | Permite, e permite redeclarar | **Não usado** |
| `let` | Bloco | Permite | Quando o valor muda |
| `const` | Bloco | Não permite | Padrão para tudo |

O `var` não foi usado porque o escopo de função e a possibilidade de redeclarar a mesma variável facilitam bugs difíceis de achar. `const` e `let` têm escopo de bloco e deixam claro o que pode ou não mudar.

## 🌿 Versionamento e GitFlow

O trabalho foi feito em **branches curtas e descritivas**, criadas a partir da `develop` e integradas por **Pull Request**. A `develop` protege a `main` e só no final é integrada nela.

| Branch | PR | Objetivo |
|---|---|---|
| `main` | — | Versão final e estável |
| `develop` | — | Integração das funcionalidades |
| `chore/configuracao` | #1 | Configuração inicial do projeto |
| `feat/candidato` | #2 | Perfil do candidato |
| `feat/vagas` | #3 | Banco de dados de vagas nacionais |
| `feat/vagas-internacionais` | #4 | Banco de dados de vagas internacionais |
| `feat/classe-vaga` | #5 | Superclasse `Vaga` |
| `feat/classe-vaga-internacional` | #6 | Subclasse `VagaInternacional` (herança) |
| `refactor/calculo-compatibilidade` | #7 | Cálculo de aderência, faixas e requisitos |
| `refactor/separar-responsabilidade-calculo` | #8 | Cálculo separado da exibição |
| `feat/validacao-idioma-internacional` | #9 | Elegibilidade por nível de idioma |
| `feat/conversao-moeda-desempate` | #10 | Conversão para reais e desempate |
| `feat/melhor-vaga` | #11 | Busca da melhor vaga |
| `feat/recomendacao-estudos` | #12 | Recomendação de estudos |
| `feat/fluxo-assincrono` | #13 | Promise, `async/await`, callback, closure e relatório completo |
| `feat/tempo-experiencia` | #14 | Experiência mínima como critério de elegibilidade |
| `docs/readme` | #15 | Documentação do projeto |

> 💡 A `chore/configuracao` foi criada antes da `develop` existir e chegou a instalar o `prompt-sync`, mas a ideia de entrada manual via terminal foi descartada antes do uso e o pacote foi removido na `feat/fluxo-assincrono`. Hoje o projeto roda apenas com Node.js puro.

Os commits seguem o padrão **Conventional Commits** (`feat`, `fix`, `refactor`, `style`, `chore` e `docs`), com verbo no imperativo, sem acentos e preservando maiúsculas apenas para nomes de classes, títulos e siglas (como `Vaga` e `README`).

## 🧩 Extensões do VS Code

Nenhuma extensão é necessária para executar o projeto. Recomendadas, opcionais:

| Extensão | Para que serve |
|---|---|
| [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) | Aponta erros e más práticas no código. |
| [Prettier - Code formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) | Formatação automática, mantém a indentação padronizada. |
| [Markdown Preview GitHub Styling](https://marketplace.visualstudio.com/items?itemName=bierner.markdown-preview-github-styles) | Renderiza o `README.md` no preview local com o mesmo visual do GitHub. |

## 📊 Exemplo de Saída

Trecho da execução com `SIMULAR_FALHA = false`. O relatório completo mostra as 14 vagas.

```
Busca nº 1: solicitando vagas nacionais...
Servidor: 7 vagas nacionais carregadas.
Busca nº 2: solicitando vagas internacionais...
Servidor: 7 vagas internacionais carregadas.
Total: 14 vagas instanciadas.

~~~ Compatibilidade com Cada Vaga ~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Vaga #1: Desenvolvedor Front-End Júnior na TechSolutions (Nível Júnior) - Salário: R$3500.00 | Requisitos: HTML, CSS, JavaScript, Git
Aderência: 100.0% | Compatibilidade: Alta
Requisitos atendidos: HTML, CSS, JavaScript, Git.
Você atende a todos os requisitos desta vaga!
Experiência: não exigida.
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Vaga #4: Desenvolvedor Backend Java Pleno na Global Tech Corp (Nível Pleno) - Salário: R$7800.00 | Requisitos: Java, Spring Boot, MySQL, APIs REST, Docker, AWS, Microservices, JUnit
Aderência: 50.0% | Compatibilidade: Média
Requisitos atendidos: Java, Spring Boot, MySQL, APIs REST.
Requisitos faltando: Docker, AWS, Microservices, JUnit.
Experiência: vaga desqualificada. Mínimo exigido: 3 anos | Sua experiência: 0.
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Vaga Internacional #2: Junior Full Stack Engineer na Silicon Valley Startup (Júnior) - Local: Estados Unidos | Idioma: Inglês Avançado | Salário Base: 5000.00 USD | Requisitos: Java, Spring Boot, JavaScript, SQL, Git
Aderência: 100.0% | Compatibilidade: Alta
Requisitos atendidos: Java, Spring Boot, JavaScript, SQL, Git.
Você atende a todos os requisitos desta vaga!
Experiência: vaga desqualificada. Mínimo exigido: 1 ano | Sua experiência: 0.
Idioma: vaga desqualificada. Exigido: Inglês Avançado | Seu nível: Inglês Técnico.
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Vaga Internacional #7: Remote Java Backend Developer na DevOps Global Networks (Júnior) - Local: Estados Unidos | Idioma:Inglês Técnico | Salário Base: 4200.00 USD | Requisitos: Java, Spring Boot, APIs Rest, SQL, Git
Aderência: 100.0% | Compatibilidade: Alta
Requisitos atendidos: Java, Spring Boot, APIs Rest, SQL, Git.
Você atende a todos os requisitos desta vaga!
Experiência: não exigida.
Idioma: seu nível (Inglês Técnico) atende ao exigido (Inglês Técnico).

~~~ Melhor Vaga ~~~
Vaga Internacional #7: Remote Java Backend Developer na DevOps Global Networks (Júnior) - Local: Estados Unidos | Idioma:Inglês Técnico | Salário Base: 4200.00 USD | Requisitos: Java, Spring Boot, APIs Rest, SQL, Git
Aderência: 100.0% | Salário: R$23100.00
Experiência: não exigida.

~~~ Recomendação de Estudos ~~~
Idioma: 5 vagas exigem inglês acima do seu nível (Inglês Técnico).

Habilidades prioritárias (as que mais faltam primeiro):
1. React (falta em 2 vagas)
2. TypeScript (falta em 1 vaga)
3. Docker (falta em 1 vaga)
4. AWS (falta em 1 vaga)
5. Microservices (falta em 1 vaga)
6. JUnit (falta em 1 vaga)
```

### Como ler o resultado

- A **melhor vaga** é a internacional #7: 100% de aderência, sem exigência de experiência, idioma atendido e o maior salário entre as empatadas (R$ 23.100,00). Ela empata em 100% com as nacionais #1 e #2, e o salário em reais desempata.
- A **nacional #3** também tem 100%, mas pede 1 ano de experiência e fica fora da disputa.
- A **internacional #2** tem 100% de habilidades, mas exige Inglês Avançado e experiência, então é desqualificada.
- O **idioma** aparece na recomendação como contagem: 5 vagas exigem inglês acima do nível do candidato.
- A **vaga #4 (Pleno)** não é elegível por experiência, mas suas habilidades faltantes alimentam a recomendação: é a progressão de carreira.

### Caso de falha (`SIMULAR_FALHA = true`)

```
Busca nº 1: solicitando vagas nacionais...
Falha ao carregar vagas nacionais: Falha de conexão ao buscar vagas nacionais.
Busca nº 2: solicitando vagas internacionais...
Falha ao carregar vagas internacionais: Falha de conexão ao buscar vagas internacionais.
Nenhuma vaga disponível para análise.
```

## 🧭 Decisões de Projeto e Limitações

### Decisões

| Decisão | Motivo |
|---|---|
| Experiência e idioma decidem a **elegibilidade**, sem entrar no percentual | O percentual mede só habilidades. Vaga que o candidato não pode ocupar não deve ser sugerida como melhor. |
| Hierarquia de idioma por pesos | Quem tem um nível maior atende os menores. |
| Idioma na recomendação **só informativo** | Sugerir "estude Fluente" para quem está no Técnico é um salto irreal. |
| Recomendação ignora a experiência | Experiência não é algo que se estuda. |
| Recomendação limitada a **um nível acima** | Mostra progressão de carreira sem sugerir habilidades distantes. |
| Métodos recebem o objeto `candidato` | Evita parâmetros que a `Vaga` não usa (como o idioma) e permite novos critérios sem mudar assinaturas. |
| Cotações simuladas e fixas | Dispensa uma API real e deixa o resultado reprodutível. |
| Sem dependências externas | Roda nativamente apenas com Node.js puro. |

### Limitações

- A busca da **melhor vaga não considera o nível** (Júnior, Pleno...). Uma vaga de nível maior, mas elegível, pode vencer.
- A recomendação olha **um nível de carreira por vez** e **não sugere um nível de idioma** para estudar.
- A `Vaga` reserva o campo `idiomaNecessario` para a recomendação, um pequeno acoplamento de **nome** com a subclasse. Generalizar esse campo para outros pré-requisitos é uma melhoria futura.
- Os construtores recebem muitos **parâmetros posicionais**, e uma troca de ordem passa despercebida. Receber um objeto único seria mais seguro.
- As duas buscas ao servidor são **sequenciais**. Com `Promise.all` rodariam em paralelo.
- Os dados e as cotações são **fixos e fictícios**.
- Os requisitos aparecem com capitalizações diferentes em alguns dados (`APIs REST` e `APIs Rest`). Funciona porque a comparação ignora maiúsculas, mas é uma inconsistência cosmética.

---

<div align="center">

Feito com muito ☕ e JavaScript

</div>
