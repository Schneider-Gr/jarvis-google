# Spec Delta

## Purpose

Permitir que a Andreia opere por voz qualquer aplicativo do Mac, além do Terminal, com ações previsíveis e verificáveis.

## ADDED Requirements

### Requirement: Abrir e focar apps
O Jarvis SHALL abrir ou trazer à frente um aplicativo pelo nome falado.

#### Scenario: Abrir app
- **WHEN** a Andreia diz "abre o Safari"
- **THEN** o Safari abre ou vai para a frente e o Jarvis confirma por voz

#### Scenario: App inexistente
- **WHEN** o nome não corresponde a nenhum app instalado
- **THEN** o Jarvis diz que não achou e sugere o mais parecido

### Requirement: Ler a tela
O Jarvis SHALL descrever o conteúdo da janela em foco quando pedido.

#### Scenario: Pedido de leitura
- **WHEN** a Andreia diz "o que está na tela?"
- **THEN** o Jarvis resume os elementos visíveis da janela em foco, com dados sensíveis mascarados

### Requirement: Agir em elementos
O Jarvis SHALL clicar, digitar, rolar e usar atalhos de teclado na janela em foco, por comando de voz, e SHALL verificar o efeito depois da ação.

#### Scenario: Clicar num botão
- **WHEN** a Andreia diz "clica em Salvar" e existe um elemento com esse nome
- **THEN** o Jarvis clica e informa o resultado observado

#### Scenario: Elemento ambíguo
- **WHEN** há mais de um elemento que corresponde ao nome falado
- **THEN** o Jarvis lista as opções e pergunta qual, sem clicar

#### Scenario: Ação sem efeito
- **WHEN** a tela não muda depois da ação
- **THEN** o Jarvis diz que não funcionou e não repete mais de uma vez

### Requirement: Alternativa por tela
Quando um app não expõe seus elementos, o Jarvis SHALL operar por captura de tela e coordenadas, só com a janela em foco.

#### Scenario: App sem acessibilidade
- **WHEN** o app não expõe elementos acessíveis
- **THEN** o Jarvis usa a captura da janela em foco para localizar o alvo e age nela

### Requirement: Permissões do sistema
O Jarvis SHALL avisar por voz qual permissão do macOS falta e como concedê-la, em vez de falhar em silêncio.

#### Scenario: Falta permissão
- **WHEN** uma ação exige uma permissão que não foi concedida
- **THEN** o Jarvis diz qual permissão é e abre o painel correspondente das Configurações

### Requirement: Parar
O Jarvis SHALL interromper qualquer operação em andamento quando a Andreia disser "para".

#### Scenario: Interrupção
- **WHEN** a Andreia diz "para" durante uma sequência de ações
- **THEN** nenhuma ação nova é executada e o Jarvis informa onde parou
