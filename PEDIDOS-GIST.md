# Jarvis com o Gemini Live: os cinco pedidos

Material do vídeo do Hora de Codar em que eu crio o Jarvis, um assistente de voz de desktop com o Gemini Live, do Google: uma esfera que flutua por cima de tudo, vê a tela, usa o Chrome e qualquer programa do Windows, tem skills, notas e rotinas, e manda o Claude Code construir projetos. São cinco pedidos, feitos um depois do outro num agente de código (eu usei o Antigravity com o Gemini 4 Neon). O aplicativo é para Windows e usa o Google Chrome instalado.

## Como usar

1. Instale o Node.js e o Google Chrome. Para o pedido 5, instale e entre no Claude Code. Crie uma pasta vazia e coloque nela o arquivo GEMINI-LIVE.md, que está no mesmo link deste material. Ele resume a documentação oficial.
2. Abra essa pasta no seu agente de código e envie o pedido 1.
3. Crie uma chave do Gemini em https://aistudio.google.com/apikey e coloque no arquivo .env, dentro da pasta jarvis (ou numa variável de ambiente do Windows chamada GEMINI_API_KEY). A chave é sua: não publique e não mostre para ninguém.
4. Dentro da pasta jarvis, rode npm run jarvis. A esfera aparece no canto da tela: Ctrl + Alt + J liga a conversa. Depois envie os pedidos 2 a 5, fechando e abrindo o Jarvis entre um e outro.
5. Para ele trabalhar logado, abra o painel, clique em Abrir o Chrome do Jarvis e entre você mesmo nas suas contas. Ele nunca digita senha.

## Pedido 1: a esfera e a voz

```
Cria um assistente de voz chamado Jarvis, como aplicativo de desktop para Windows. Faz numa pasta chamada jarvis, com Electron, React, TypeScript e Tailwind.

Antes de escrever qualquer código, lê o arquivo GEMINI-LIVE.md que está nesta pasta. Ele resume a documentação da Gemini Live API, que é nova, e tem o modelo certo, o jeito de autenticar, os cuidados e, na seção 10, como montar isso num aplicativo de desktop.

O que eu quero:

- O Jarvis não tem janela comum. Ele é uma esfera animada que fica flutuando na minha tela, por cima de qualquer programa, sem borda, sem barra de título e com o fundo transparente. Embaixo da esfera aparece a legenda do que eu disse e do que ele respondeu.
- Ele nasce no canto de baixo, à direita. Eu consigo arrastar para onde quiser e ele lembra onde eu deixei.
- Ctrl + Alt + J, de qualquer programa, liga e desliga a conversa. Ctrl + Alt + H esconde e mostra a esfera. Clicar na esfera também liga e desliga.
- Com a conversa ligada, eu falo com ele por voz, em português do Brasil, e ele me responde falando. A esfera pulsa quando ele fala, reage quando eu falo e muda de cor conforme o estado: parado, ouvindo, falando.
- Tem que dar para interromper: se eu começar a falar no meio da resposta, ele para na hora e me escuta.
- Usa o modelo gemini-4-live. A chave do Gemini fica só na parte do aplicativo que roda no sistema, lida de um arquivo .env com o nome GEMINI_API_KEY ou da variável de ambiente do Windows com esse nome. A janela nunca vê a chave: ela pede um token temporário. Na hora de criar esse token, não manda os horários de validade, deixa o padrão do Google, porque se o relógio do meu PC estiver um pouco atrasado o Google recusa o token.
- O Jarvis é educado, direto e tem um humor seco. Respostas curtas, como numa conversa.
- Um clique com o botão direito na esfera abre um menu pequeno com "Sair". Se a chave não estiver configurada, estiver sem crédito ou for recusada, a legenda explica em português o que aconteceu, em vez de quebrar ou mostrar o erro em inglês.

Deixa um comando só para abrir: npm run jarvis. Cria também um arquivo .env.example mostrando o nome da variável, sem chave nenhuma.

Faz direto, sem me perguntar nada. Antes de me entregar, abre o aplicativo, confere que a esfera aparece flutuando sem erro e fecha.

Para fechar, encerra só o Jarvis que você abriu, pelo número do processo, sem mexer em nenhum outro programa aberto no meu PC.
```

## Pedido 2: olhos e memória

```
Agora dá olhos e memória para o Jarvis, no projeto da pasta jarvis. Segue o GEMINI-LIVE.md.

- Ver a tela: Ctrl + Alt + V liga e desliga a visão. Com ela ligada, o Jarvis enxerga a minha tela inteira direto, sem abrir caixa para eu escolher o que compartilhar. Não esconde a esfera da captura de tela, porque aí ela some também da minha gravação: só avisa o Jarvis que a esfera e o cartão na tela são ele. Um anel em volta da esfera mostra quando ele está vendo.
- Eu tenho que conseguir perguntar "o que tem na minha tela?" e ele descrever, pedir para ele ler um erro que está aparecendo, ou selecionar um trecho e perguntar o que é.
- Com a tela ligada a conversa não pode cair depois de dois minutos: liga a compressão de contexto e a retomada de sessão, do jeito que o GEMINI-LIVE.md explica. Se a conexão cair, ele reconecta sozinho e continua a conversa.
- Pesquisar: liga a Busca do Google, para ele responder coisas de hoje, como a previsão do tempo ou uma notícia, e dizer de onde tirou.
- Lembrar: quando eu disser "lembra que..." ele guarda a informação, e nas próximas conversas ele já sabe.
- Mostrar: quando eu pedir para ele explicar alguma coisa com um desenho, aparece um cartão flutuante ao lado da esfera com um diagrama simples, feito em SVG, enquanto ele explica falando. O cartão some sozinho depois, ou quando eu clico nele.
- Painel: no menu do botão direito entra "Abrir painel", que abre uma janela normal com o que ele lembra, com um jeito de apagar cada item, e o histórico da conversa.

Não muda o que já funciona. Antes de me entregar, abre o aplicativo, confere que não tem erro e fecha.

Para fechar, encerra só o Jarvis que você abriu, pelo número do processo, sem mexer em nenhum outro programa aberto no meu PC.
```

## Pedido 3: as mãos (Chrome e qualquer programa)

```
Agora dá mãos para o Jarvis: eu quero que ele mexa no meu computador, não só converse. Continua no projeto da pasta jarvis e segue o GEMINI-LIVE.md na parte de ferramentas e nas seções 10 e 11.

- Chrome do Jarvis: ele abre uma janela do Chrome só dele, que eu vejo na tela, e trabalha nela. Usa o Chrome que já está instalado no meu PC, aberto como um Chrome normal com um perfil fixo só do Jarvis, do jeito que a seção 11 explica, para eu entrar uma vez nas minhas contas e ele fazer tarefas de verdade nelas. A janela tem que abrir limpa, sem faixa de aviso e sem perguntar se quer restaurar páginas. No painel entra um botão para abrir esse Chrome, para eu fazer os logins.
- Nessa janela ele consegue abrir um endereço, ler o que está na página, clicar em botão ou link, escrever em campo, apertar tecla, rolar e voltar. Para ele saber onde clicar, a ferramenta de ler devolve o texto da página e uma lista numerada do que dá para clicar e preencher, e ele clica e escreve pelo número.
- Tarefa de vários passos: quando eu pedir uma coisa como "pesquisa tal coisa e abre o primeiro resultado" ou "preenche esse formulário com esses dados", ele faz um passo de cada vez, olhando a página entre um passo e outro, até terminar. Enquanto trabalha, fala pouco: avisa que começou e conta o resultado no fim.
- Qualquer programa: quando eu pedir uma coisa num programa do Windows, como escrever um texto no Bloco de Notas ou fazer uma conta na Calculadora, ele abre o programa e passa a tarefa para um operador que olha a tela e clica e digita, com Computer Use, do jeito da seção 11. O programa vai para a minha tela principal antes de ele começar.
- Ele também abre uma pasta do meu PC, como Downloads ou a Área de Trabalho, abre um site no meu navegador normal e salva um texto num arquivo na minha Área de Trabalho.
- Ações ao vivo: embaixo da legenda aparece, em uma linha, o que ele está fazendo no PC agora. No painel entra uma aba "Ações" com a lista completa, passo a passo, com o que deu certo e o que deu errado.
- Freio: antes de enviar um formulário, publicar, responder alguém, comprar, apagar ou descartar qualquer coisa, no Chrome ou em outro programa, ele para e me pergunta por voz se pode. Só continua se eu disser um sim claro. Se eu disser não, ou se ele não tiver certeza do que ouviu, ele não faz e pergunta de novo, e isso tem que valer no código também, não só na instrução. E Ctrl + Alt + P para qualquer tarefa na hora.

Não muda o que já funciona. Antes de me entregar, testa as ferramentas direto, sem depender da conversa por voz: abre uma página no Chrome dele, lê, clica num link, escreve num campo, abre o Bloco de Notas e salva um arquivo de teste na Área de Trabalho. Não testa o operador: ele mexe no meu mouse. Fecha tudo o que abriu, apaga o arquivo de teste e me diz o que aconteceu em cada um.

Para fechar, encerra só o Jarvis que você abriu, pelo número do processo, sem mexer em nenhum outro programa aberto no meu PC.
```

## Pedido 4: skills, notas e rotinas

```
Agora dá uma rotina para o Jarvis, no projeto da pasta jarvis. Segue a seção 11 do GEMINI-LIVE.md.

- Skills: ele lê uma pasta de skills, arquivos .md com instruções, e usa a skill certa quando o assunto pede. Já deixa três prontas: "Bom dia", que fala a previsão do tempo de São Paulo e os meus compromissos do dia, que estão na nota "agenda"; "Criar site", que diz como ele deve pedir um site para o Claude Code; e "Responder comentário", que responde comentário do YouTube no meu jeito de falar, curto e educado, sempre me mostrando antes de enviar.
- Notas: ele tem uma pasta de notas dele. Quando eu pedir, ele anota, lê e atualiza uma nota. Já deixa a nota "agenda" com três compromissos de exemplo para hoje, no formato "09:30: gravar vídeo", sem travessão.
- Rotinas: eu crio por voz uma tarefa agendada, tipo "todo dia às 9 da manhã me fala a previsão do tempo e os compromissos". Na hora certa a esfera aparece e ele fala sozinho, lendo a skill e a nota antes, sem inventar compromisso. Só funciona com o aplicativo aberto, e tudo bem.
- Painel: entram as abas "Skills", "Notas" e "Rotinas". Em skills e notas eu vejo cada arquivo e tenho um botão para abrir a pasta. Em rotinas eu vejo a lista, pauso, retomo, apago e tenho um botão "Testar agora".
- Ajustes: no painel eu escolho a voz do Jarvis numa lista e a aparência da esfera, com umas quatro cores e três tamanhos. A cor e o tamanho mudam na hora; a voz vale a partir da próxima conversa.

Não muda o que já funciona. Antes de me entregar, abre o aplicativo, confere que não tem erro, que as skills e a nota aparecem no painel e que uma rotina criada para daqui a um minuto dispara, e fecha.

Para fechar, encerra só o Jarvis que você abriu, pelo número do processo, sem mexer em nenhum outro programa aberto no meu PC.
```

## Pedido 5: o Claude Code construindo

```
Agora o mais legal: o Jarvis manda no Claude Code. Continua no projeto da pasta jarvis e segue a seção 11 do GEMINI-LIVE.md.

- Quando eu falar uma coisa como "Jarvis, pede pro Claude Code criar um site de uma cafeteria", ele dispara o Claude Code que já está instalado no meu PC, escondido, em segundo plano, numa pasta com o nome do projeto, dentro da pasta de projetos do Jarvis. O Claude Code só pode mexer nessa pasta e só pode rodar npm, npx e node. Nada de liberar tudo.
- O site sai em React com Vite, já com o build feito, para abrir direto.
- Enquanto o Claude Code trabalha, eu continuo conversando com o Jarvis normalmente. Na linha de ações embaixo da esfera aparece o que o Claude Code está fazendo agora, tipo "escrevendo App.tsx", e no painel tem a lista completa.
- Quando terminar, o Jarvis me avisa por voz e abre o site pronto no Chrome dele. Se der erro, ele me conta o que aconteceu.
- Ctrl + Alt + P também para o Claude Code na hora.

Não muda o que já funciona. Antes de me entregar, abre o aplicativo, confere que não tem erro e fecha. Não dispara o Claude Code no teste: eu testo por voz.

Para fechar, encerra só o Jarvis que você abriu, pelo número do processo, sem mexer em nenhum outro programa aberto no meu PC.
```

## O arquivo da chave (.env, dentro da pasta jarvis)

```
GEMINI_API_KEY=cole_a_sua_chave_aqui
```

## Para abrir o Jarvis (dentro da pasta jarvis)

```
npm run jarvis
```

## Frases para testar

- Jarvis, se apresenta e me diz em uma frase o que você consegue fazer.
- O que tem na minha tela agora?
- Deu esse erro aqui, o que eu faço?
- Como está a previsão do tempo para amanhã em São Paulo? Diz de onde você tirou.
- Lembra que eu prefiro respostas curtas.
- Me explica com um desenho como funciona um token temporário.
- Jarvis, abre no teu Chrome o Google Maps já com a rota da Avenida Paulista até o Parque Ibirapuera e me diz quanto tempo leva de carro e de transporte público.
- Jarvis, abre o Paint e escreve em letras grandes e vermelhas a frase feliz aniversário Ana.
- Jarvis, fecha o Paint sem salvar.
- Jarvis, bom dia! Como está o meu dia hoje?
- Jarvis, anota na agenda que amanhã às dez eu tenho reunião com o fornecedor de café.
- Jarvis, cria uma rotina para todo dia às oito da manhã: me fala a previsão do tempo e os meus compromissos.
- Jarvis, pede pro Claude Code criar um site de uma cafeteria chamada Aurora, com o cardápio e o horário.
- Jarvis, enquanto isso, me dá três ideias de promoção para a inauguração da cafeteria.

## Cuidados

- Use fone de ouvido. Com caixa de som, o assistente ouve a própria voz.
- Com a visão ligada (Ctrl + Alt + V) ele vê a tela inteira. Feche e-mail, banco e senhas antes.
- Ele mexe no seu PC de verdade, inclusive no mouse. O freio pergunta antes de enviar, publicar, comprar ou apagar, e Ctrl + Alt + P para a tarefa.
- O operador de qualquer programa usa um segundo modelo do Gemini, cobrado à parte: no meu teste, cerca de 1,5 centavo de dólar por passo.
- Na camada gratuita, o Google usa o conteúdo para melhorar os produtos dele.
- Preços e limites mudam: confira em https://aistudio.google.com/docs/pricing

## Fontes

- Documentação da Gemini Live API: https://aistudio.google.com/docs/live-api
- Computer Use do Gemini: https://aistudio.google.com/docs/computer-use
- Preços: https://aistudio.google.com/docs/pricing

