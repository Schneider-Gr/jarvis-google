# Spec Delta

## Purpose

Permitir que o Jarvis conheça cada aplicativo por um arquivo curto, de modo que um app novo possa ser controlado sem alterar o código.

## ADDED Requirements

### Requirement: Perfil por aplicativo
Cada aplicativo controlável SHALL ter um perfil com nome, apelidos falados, caminho preferido (CLI, Acessibilidade ou tela), comando de início, textos que indicam permissão, término e trabalho, e as respostas de aprovação e negação.

#### Scenario: Perfil válido
- **WHEN** o Jarvis inicia e encontra um perfil completo
- **THEN** o agente passa a poder ser chamado pelo nome ou por qualquer apelido

#### Scenario: Perfil incompleto
- **WHEN** um perfil não tem os campos obrigatórios
- **THEN** o Jarvis o ignora e informa qual arquivo e qual campo faltam

### Requirement: Perfis iniciais
O Jarvis SHALL trazer perfis para o Antigravity e para o Codex.

#### Scenario: Chamar pelo apelido
- **WHEN** a Andreia diz "peça ao Codex" ou "peça ao Antigravity"
- **THEN** o Jarvis escolhe o perfil correspondente

### Requirement: Caminho preferido
Para cada app o Jarvis SHALL tentar primeiro o caminho preferido do perfil e cair para os outros só se ele não servir.

#### Scenario: App com CLI
- **WHEN** o perfil prefere a CLI
- **THEN** o Jarvis usa o Terminal e não clica na interface do app

#### Scenario: App sem perfil
- **WHEN** a Andreia pede para controlar um app que não tem perfil
- **THEN** o Jarvis usa o operador genérico (Acessibilidade e depois tela)

### Requirement: Interface do Antigravity
Para operar a interface do Antigravity, o Jarvis SHALL registrar no perfil se a Acessibilidade expõe os controles do app e quais atalhos de teclado funcionam.

#### Scenario: Acessibilidade expõe controles
- **WHEN** o teste mostra que os botões do app aparecem na leitura da janela
- **THEN** o perfil marca a Acessibilidade como caminho da interface

#### Scenario: Acessibilidade não expõe
- **WHEN** o teste mostra que a janela vem vazia
- **THEN** o perfil marca a tela como caminho da interface e lista só atalhos de teclado verificados

### Requirement: Erros claros
Quando uma CLI não estiver instalada ou não estiver logada, o Jarvis SHALL dizer qual e o que fazer.

#### Scenario: CLI ausente
- **WHEN** o comando do perfil não existe no Mac
- **THEN** o Jarvis informa que o agente não está instalado e não abre aba
