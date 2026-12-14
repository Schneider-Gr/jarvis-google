# Spec Delta

## Purpose

Fazer o Mac atender, de forma segura, os pedidos do celular pareado: entregar acesso temporário ao Gemini, executar as ferramentas e conferir as confirmações.

## ADDED Requirements

### Requirement: Acesso só pela Tailscale
O serviço do Mac SHALL aceitar conexões apenas da interface da Tailscale, com HTTPS, e SHALL NOT escutar em outras interfaces.

#### Scenario: Conexão pela rede local
- **WHEN** um aparelho da rede local tenta falar com o serviço sem passar pela Tailscale
- **THEN** a conexão é recusada

### Requirement: Autenticação de cada pedido
Todo pedido ao serviço SHALL trazer a credencial do celular pareado, e pedidos sem ela ou com credencial revogada SHALL ser recusados.

#### Scenario: Pedido sem credencial
- **WHEN** chega um pedido sem credencial válida
- **THEN** o serviço responde que não está autorizado e não executa nada

#### Scenario: Tentativas repetidas
- **WHEN** há 5 tentativas com credencial inválida em 1 minuto
- **THEN** o serviço bloqueia o aparelho por 15 minutos

### Requirement: Token temporário
O serviço SHALL entregar ao celular só um token temporário de uso único para o Gemini Live e SHALL NOT enviar a chave de API ao celular.

#### Scenario: Pedir token
- **WHEN** o celular pareado pede para ligar a conversa
- **THEN** o serviço devolve um token efêmero e a chave de API continua só no Mac

### Requirement: Execução de ferramentas
O serviço SHALL executar no Mac as ferramentas pedidas pelo celular (terminal, notificações, operador de apps) com a mesma máscara de dados sensíveis do Jarvis do Mac.

#### Scenario: Ler terminal
- **WHEN** o celular pede a leitura de uma aba do Terminal
- **THEN** o serviço devolve o texto da aba com chaves, e-mails, códigos e valores mascarados

#### Scenario: Ferramenta desconhecida
- **WHEN** o celular pede uma ferramenta que o serviço não conhece
- **THEN** o pedido é recusado

### Requirement: Confirmação conferida no Mac
O serviço SHALL liberar uma ação irreversível só com um registro de confirmação do celular pareado, criado depois do preparo da ação e dentro da validade.

#### Scenario: Sem confirmação
- **WHEN** o celular pede para executar uma ação irreversível sem confirmação registrada
- **THEN** o serviço recusa a execução

#### Scenario: Confirmação vencida
- **WHEN** a confirmação foi dada há mais de 2 minutos
- **THEN** o serviço recusa e pede nova confirmação

### Requirement: Registro de ações
Cada ação irreversível executada pelo celular SHALL ser registrada no Mac com hora, aparelho e descrição.

#### Scenario: Digitação executada
- **WHEN** o serviço digita um texto numa aba por pedido do celular
- **THEN** uma linha com hora, nome do celular e descrição é gravada no log local

### Requirement: Disponibilidade
O serviço SHALL iniciar quando a Andreia fizer login no Mac e SHALL permitir que o Mac fique acordado quando ligado na tomada, conforme configuração documentada.

#### Scenario: Login
- **WHEN** a Andreia faz login no Mac
- **THEN** o serviço sobe em silêncio, sem abrir janela e sem usar o microfone

### Requirement: Sem microfone no serviço
O serviço SHALL NOT capturar áudio do microfone do Mac.

#### Scenario: Serviço ativo
- **WHEN** o serviço está em execução
- **THEN** nenhum processo dele usa o microfone
