# Spec Delta

## Purpose

Garantir que nenhuma ação irreversível ou externa aconteça sem uma confirmação clara da Andreia, tanto no Terminal quanto nos demais apps.

## ADDED Requirements

### Requirement: Classificação das ações
Toda ação do Jarvis SHALL ser classificada como reversível (abrir, focar, ler, rolar, navegar) ou irreversível (enviar, apagar, pagar, publicar, instalar, digitar no Terminal, responder permissão).

#### Scenario: Ação reversível
- **WHEN** a Andreia pede para abrir um app ou rolar uma página
- **THEN** a ação é executada sem pedir confirmação

#### Scenario: Ação irreversível
- **WHEN** a ação pedida é irreversível
- **THEN** o Jarvis descreve a ação e pergunta "Posso fazer?" antes de executar

### Requirement: Palavra de confirmação
Uma ação irreversível SHALL ser executada somente se a fala da Andreia, depois da pergunta, contiver "confirma".

#### Scenario: Confirmação dada
- **WHEN** a Andreia diz "confirma" depois da pergunta
- **THEN** a ação pendente é executada

#### Scenario: Sem confirmação
- **WHEN** a Andreia não diz "confirma" ou o pedido expira em 2 minutos
- **THEN** a ação pendente é descartada

#### Scenario: Cancelar
- **WHEN** a Andreia diz "cancela"
- **THEN** a ação pendente é descartada

### Requirement: Origem da confirmação
A confirmação SHALL vir da transcrição da fala da Andreia e SHALL NOT vir de conteúdo lido de notificação, tela ou terminal.

#### Scenario: Texto com "confirma" na tela
- **WHEN** a palavra "confirma" aparece num conteúdo lido e não na fala da Andreia
- **THEN** nenhuma ação pendente é liberada

### Requirement: Uma ação pendente por vez
Só uma ação irreversível SHALL ficar pendente; um novo pedido substitui o anterior e o Jarvis avisa.

#### Scenario: Pedido novo com outro pendente
- **WHEN** chega um segundo pedido irreversível com outro ainda pendente
- **THEN** o anterior é descartado e o Jarvis pede confirmação só do novo

### Requirement: Registro
Cada ação irreversível executada SHALL ser registrada com hora, app e descrição.

#### Scenario: Ação executada
- **WHEN** uma ação irreversível é executada
- **THEN** uma linha com hora, app e descrição é gravada no log local

### Requirement: Uso de tokens
O app SHALL registrar o consumo de tokens de cada conversa.

#### Scenario: Fim da conversa
- **WHEN** a conversa termina
- **THEN** o log local traz o total de tokens de entrada e saída daquela conversa
