# Spec Delta

## Purpose

Permitir que a Andreia abra o Jarvis por um pedido falado ao sistema e comece a conversar na hora, sem nenhum microfone aberto antes do pedido.

## ADDED Requirements

### Requirement: Abertura por pedido falado
O Jarvis SHALL poder ser aberto por um pedido falado à Siri contendo o nome do aplicativo.

#### Scenario: Pedido pela Siri
- **WHEN** a Andreia diz "Ei Siri, abrir Jarvis" com o Mac desbloqueado
- **THEN** o aplicativo Jarvis abre e a janela com a esfera aparece

#### Scenario: Nome não entendido
- **WHEN** a Siri não reconhece o nome "Jarvis"
- **THEN** existe um Atalho com um nome alternativo, documentado, que abre o mesmo aplicativo

### Requirement: Conversa ligada na abertura
Quando aberto pelo lançador, o Jarvis SHALL ligar a conversa sozinho e cumprimentar em uma frase curta.

#### Scenario: Abertura pelo lançador
- **WHEN** o aplicativo é aberto pelo lançador em `/Applications/Jarvis.app`
- **THEN** a conversa liga, o Jarvis cumprimenta e espera a Andreia falar

#### Scenario: Primeira vez sem permissão de microfone
- **WHEN** a permissão do microfone ainda não foi concedida
- **THEN** o macOS pede a permissão e o Jarvis explica por voz ou na tela que ela é necessária

### Requirement: Abertura com o Jarvis já em execução
Se o Jarvis já estiver aberto, a abertura pelo lançador SHALL reiniciá-lo e começar uma conversa nova.

#### Scenario: Pedido com o app aberto
- **WHEN** a Andreia pede para abrir o Jarvis e ele já está em execução
- **THEN** o aplicativo anterior encerra, um novo abre e a conversa começa do zero

### Requirement: Sem escuta antes do pedido
Antes de ser aberto ou ligado pela Andreia, o Jarvis SHALL NOT capturar áudio do microfone nem enviar dados ao Google.

#### Scenario: Aplicativo fechado
- **WHEN** o Jarvis não está em execução
- **THEN** nenhum processo do Jarvis usa o microfone

#### Scenario: Aplicativo aberto sem conversa
- **WHEN** o Jarvis foi aberto por outro caminho que não o lançador e a conversa está desligada
- **THEN** o microfone fica fechado até a Andreia ligar a conversa

### Requirement: Só por pedido
O Jarvis SHALL NOT abrir nem ligar a conversa por conta própria, inclusive no login do Mac.

#### Scenario: Login
- **WHEN** a Andreia faz login no Mac
- **THEN** o Jarvis não abre e não fala
