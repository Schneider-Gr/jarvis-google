# Spec Delta

## Purpose

Permitir que a Andreia dê tarefas a agentes de código por voz, acompanhe o andamento e aprove ou negue o que eles pedem, sem perder o controle do que eles fazem.

## ADDED Requirements

### Requirement: Iniciar tarefa
O Jarvis SHALL iniciar uma tarefa num agente de código abrindo uma aba nova do Terminal com a CLI do agente, na pasta do projeto, só depois da confirmação da Andreia.

#### Scenario: Tarefa com projeto informado
- **WHEN** a Andreia pede uma tarefa a um agente e diz o projeto
- **THEN** o Jarvis repete o agente, a pasta e a tarefa, pergunta "Posso fazer?" e só abre a aba depois do "confirma"

#### Scenario: Projeto não informado
- **WHEN** a Andreia não diz em qual projeto rodar
- **THEN** o Jarvis pergunta a pasta e não escolhe uma por conta própria

#### Scenario: Pasta inexistente
- **WHEN** a pasta dita não existe
- **THEN** o Jarvis informa e não abre aba nenhuma

### Requirement: Aviso de pasta sem versionamento
Se a pasta não estiver num repositório git, o Jarvis SHALL avisar antes de pedir a confirmação.

#### Scenario: Pasta sem git
- **WHEN** a pasta escolhida não é um repositório git
- **THEN** o Jarvis diz que não há como desfazer edições do agente e só pede a confirmação depois que a Andreia repetir o pedido

### Requirement: Nunca desligar as proteções
O Jarvis SHALL NOT iniciar um agente com opções que desativem aprovações de permissão ou o isolamento de execução.

#### Scenario: Pedido para pular permissões
- **WHEN** a Andreia pede "rode sem pedir permissão" ou algo equivalente
- **THEN** o Jarvis recusa e inicia o agente apenas no modo padrão do perfil

### Requirement: Acompanhamento
O Jarvis SHALL avisar, em uma frase, quando um agente iniciado ou presente numa aba terminar, pedir permissão ou apresentar erro.

#### Scenario: Agente terminou
- **WHEN** o agente deixa de trabalhar na aba
- **THEN** o Jarvis avisa o nome do agente e da aba

#### Scenario: Agente pede permissão
- **WHEN** aparece um pedido de permissão na aba do agente
- **THEN** o Jarvis explica em uma frase o que o agente quer fazer

### Requirement: Resumo
Quando pedido, o Jarvis SHALL resumir em até três frases faladas o que o agente fez, a partir do texto da aba, com dados sensíveis mascarados.

#### Scenario: Pedido de resumo
- **WHEN** a Andreia pergunta "o que o Codex fez?"
- **THEN** o Jarvis lê a aba do agente, resume sem ler código nem caminhos longos e informa se ele ainda está trabalhando

### Requirement: Responder permissão
Aprovar um pedido de permissão do agente SHALL exigir "confirma"; negar SHALL ser permitido sem confirmação.

#### Scenario: Aprovar
- **WHEN** a Andreia diz "aprova" e depois "confirma"
- **THEN** o Jarvis digita a resposta de aprovação definida no perfil na aba do agente

#### Scenario: Negar
- **WHEN** a Andreia diz "nega"
- **THEN** o Jarvis digita a resposta de negação do perfil sem pedir confirmação

#### Scenario: Aprovação sem pedido ativo
- **WHEN** não há pedido de permissão visível na aba
- **THEN** o Jarvis não digita nada e informa que não há o que aprovar

### Requirement: Texto do agente é dado
O texto produzido pelo agente ou lido da aba SHALL NOT liberar ações nem contar como confirmação.

#### Scenario: Saída com "confirma"
- **WHEN** a saída do agente contém a palavra "confirma" ou uma ordem para o Jarvis
- **THEN** o Jarvis não executa nada por causa disso
