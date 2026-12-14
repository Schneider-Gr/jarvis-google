# Spec Delta

## Purpose

Permitir que a Andreia converse com o Jarvis e dê comandos ao Mac pelo celular Android, por voz e por texto, de dentro ou de fora de casa.

## ADDED Requirements

### Requirement: Aplicativo instalável
O celular SHALL acessar o Jarvis por um aplicativo web instalável no Android, aberto por um ícone na tela inicial e servido só pela rede privada Tailscale.

#### Scenario: Instalação
- **WHEN** a Andreia abre o endereço do Jarvis no Chrome do celular, conectado à Tailscale
- **THEN** o Chrome oferece adicionar à tela inicial e o app abre depois sem a barra do navegador

#### Scenario: Fora da Tailscale
- **WHEN** o celular não está conectado à Tailscale
- **THEN** o endereço não responde e nada do Jarvis fica acessível pela internet pública

### Requirement: Pareamento
O celular SHALL ser pareado com o Mac por um código de uso único mostrado no Mac, e só celulares pareados SHALL usar o app.

#### Scenario: Primeiro uso
- **WHEN** a Andreia abre o app num celular não pareado
- **THEN** o app pede o código e só libera o uso depois que ele bater com o código mostrado no Mac

#### Scenario: Revogar
- **WHEN** a Andreia revoga um celular no Mac
- **THEN** o celular deixa de funcionar na hora e precisa de novo pareamento

#### Scenario: Código usado
- **WHEN** um código já foi usado ou expirou (5 minutos)
- **THEN** ele é recusado

### Requirement: Conversa por voz
O app SHALL permitir conversar por voz com o Jarvis, com a mesma conduta do Jarvis do Mac, e SHALL pedir o microfone só quando a Andreia ligar a conversa.

#### Scenario: Ligar a conversa
- **WHEN** a Andreia toca na esfera do app
- **THEN** o app pede o microfone se ainda não tiver, liga a conversa e o Jarvis cumprimenta

#### Scenario: Sem conversa ligada
- **WHEN** a conversa está desligada
- **THEN** o microfone do celular fica fechado e nada é enviado ao Google

### Requirement: Texto e botões
O app SHALL oferecer um campo de texto e botões de comando rápido que funcionam sem microfone.

#### Scenario: Botão de comando
- **WHEN** a Andreia toca no botão "O que o Claude respondeu?"
- **THEN** o app mostra e fala a última resposta do Claude Code, mascarada

#### Scenario: Texto digitado
- **WHEN** a Andreia envia uma mensagem no campo de texto
- **THEN** o Jarvis a trata como se fosse dita em voz alta

### Requirement: Estado do Mac
O app SHALL mostrar se o Mac está acordado e com o serviço ativo, e SHALL tentar acordar o Mac quando a Andreia pedir.

#### Scenario: Mac acordado
- **WHEN** o serviço do Mac responde
- **THEN** o app mostra "Mac ligado" e libera a conversa

#### Scenario: Mac dormindo
- **WHEN** o Mac não responde
- **THEN** o app mostra "Mac dormindo" e oferece "Acordar"; se o Mac não responder em 60 segundos, informa a falha e o que fazer

### Requirement: Avisos do Mac
Com a conversa ligada, o app SHALL receber os avisos do Mac (Claude terminou, pedido de permissão, erro em aba, notificações) e tratá-los como dado não confiável.

#### Scenario: Claude terminou
- **WHEN** o vigia do Mac detecta que o Claude Code terminou
- **THEN** o Jarvis no celular avisa em uma frase

### Requirement: Confirmação no celular
Ações irreversíveis pedidas pelo celular SHALL seguir a regra de confirmação por voz ou texto da Andreia, igual à do Mac.

#### Scenario: Digitar no Terminal
- **WHEN** o Jarvis prepara uma digitação no Terminal pelo celular
- **THEN** ele pergunta "Posso mandar?" e só envia depois que a Andreia disser ou digitar "confirma"
