# WGL Modelos

Galeria e painel de sites prontos da **WGL Software**, no ar em https://modelos.wglsoftware.com.

- **Galeria pública** (`index.php`): modelos por nicho, demonstrações e a seção de sistemas sob medida.
- **Painel** (`/admin`): cria um site a partir de um modelo, edita por formulário, sobe fotos (convertidas para WebP), publica como Prévia (link secreto que vence em 15 dias, com página de proposta), Portfólio, Demonstração ou Rascunho, duplica, exporta `.zip` para o domínio do cliente.

PHP 8.1+, **sem banco de dados**: cada site é uma ficha JSON em `_app/dados/fichas/`, e a pasta `_app/` é bloqueada para o navegador.

## Estrutura

```
index.php                galeria pública
admin/                   painel (login com senha definida no primeiro acesso)
assets/                  logo e telas dos sistemas
_app/nucleo.php          funções comuns, configuração, leitura/gravação de fichas
_app/auth.php            login, sessão e limite de tentativas
_app/render.php          gera o HTML estático de cada site a partir da ficha + modelo
_app/modelos/<id>/       um modelo = modelo.php + estilo.css + schema.json + exemplo.json
_app/dados/              DADOS DO SERVIDOR (fora do Git, ver abaixo)
demo-*/                  demonstrações geradas a partir de _app/dados/fichas/demo-*.json
```

Modelos: beleza, serviços técnicos, alimentação, saúde e bem-estar, odontologia, pediatria, pet shop, academia, advocacia, profissional liberal e loja.

O modelo **advocacia** (`_app/modelos/advocacia/`) segue o Provimento 205/2021 da OAB: sem preço, sem promessa de resultado e sem depoimentos, com o número da OAB visível. Tem áreas de atuação em abas, formulário que monta a mensagem e abre no WhatsApp (nada é gravado), eventos `clique_whatsapp` e `envio_formulario` para o Google Tag Manager, que só carrega depois do aceite de cookies. Demonstração: `demo-advogada/`.

O modelo **odontologia** (`_app/modelos/odontologia/`) abre com o seletor "onde está incomodando": a pessoa toca no dente numa arcada desenhada em vista de espelho, escolhe o motivo e a mensagem sai pronta no WhatsApp com o número do dente (padrão FDI). Nada é gravado e o site não dá diagnóstico. Segue as regras de publicidade do CFO (Código de Ética Odontológica e Resolução CFO 196/2019): sem preço, sem forma de pagamento, sem promoção e sem depoimentos, com nome e CRO de cada profissional e, no rodapé, o responsável técnico e a inscrição da clínica. O evento `clique_whatsapp` vai para o Tag Manager sem o dente nem o motivo (dados de saúde). Demonstração: `demo-dentista/`.

O modelo **pediatria** (`_app/modelos/pediatria/`) é para pediatra com consultório e/ou teleconsulta. Abre com o agendador: a família escolhe presencial ou online, a idade da criança e o motivo, e a mensagem sai pronta no WhatsApp (nada é gravado). O aviso de sinais de urgência (pronto-socorro e 192) fica sempre visível e ganha destaque quando o motivo é "Está doente". Tem a régua das consultas de rotina (calendário mínimo da Caderneta da Criança, editável), em que cada idade abre o WhatsApp pedindo aquela consulta, os blocos presencial x online (dá para esconder um deles) e a apresentação com CRM e RQE, repetidos no rodapé. Segue a Resolução CFM 2.336/2023: sem promessa de resultado e sem depoimentos. O JSON-LD sai como `Physician` com `medicalSpecialty` Pediatric (via `$M['schema_extra']`, que qualquer modelo pode usar), e o evento `clique_whatsapp` não leva a idade nem o motivo. Demonstração: `demo-pediatra/`.

O modelo **loja** (`_app/modelos/loja/`) é para semijoias, moda, cosméticos e presentes: vitrine com 3 peças na abertura, coleção com filtro por categoria e sacola lateral. A pessoa ajusta as quantidades e o pedido sai pronto no WhatsApp (peças, códigos, valores, total, nome e cidade). Nada é pago nem gravado no servidor: a sacola fica no `localStorage` do navegador de quem compra. A foto de cada produto é o número da foto na seção Fotos (sem foto aparece um desenho da categoria) e a galeria solta fica escondida (`$M['ocultar'] = ['fotos']`). Os produtos entram no JSON-LD como `Offer` com preço e disponibilidade. Demonstração: `demo-semijoias/`.

O modelo **afro** (`_app/modelos/afro/`) é para salões de cachos, crespos e tranças. Tem página própria: `modelo.php` monta o HTML inteiro e o entrega por `html_sob_medida`, então não usa o `_base.php`. A abertura é uma cortina de mechas em 3D (`cabelo.js`, WebGL2 sem biblioteca) que muda de textura conforme o tipo de cabelo escolhido; no computador a rolagem conduz a troca em tela cheia e no celular a página rola normalmente, com a troca automática até a pessoa escolher; para quando sai da tela e respeita "reduzir movimento". O agendador junta serviço, dia (dos horários da ficha) e período numa mensagem de WhatsApp, sem gravar nada. Na prévia sem fotos, a galeria mostra quadros marcados "Espaço para a foto do salão"; no site exportado, quadros vazios e produtos marcados como exemplo somem. Fontes e imagens vão embutidas no HTML.

Um modelo pode esconder seções comuns que não servem ao nicho com `"ocultar_comuns"` no `schema.json` (e `$M['ocultar']` no `modelo.php`: `sobre`, `depoimentos` ou `fotos`), pode incluir um bloco antes do endereço em `$B['contato']` e uma linha no rodapé em `$B['rodape']`.

## O que fica fora do Git

O `.gitignore` deixa de fora tudo o que é gerado ou guardado no servidor:

- `_app/dados/config.json` (hash da senha do painel, WhatsApp, textos da galeria)
- `_app/dados/instalacao.json` e `tentativas.json`
- `_app/dados/fichas/*` (prévias de leads e sites de clientes), menos as fichas `demo-*`
- `_app/dados/lixeira/`
- as pastas dos sites criados no painel (cada uma na raiz), menos `demo-*`

Sem `config.json`, o painel usa os valores padrão e pede a criação da senha no primeiro acesso.

## Publicação pela Hostinger (Git)

O deploy pelo Git da Hostinger sobrescreve os arquivos versionados e não apaga os que estão fora do Git. Mas **a conexão inicial exige a pasta vazia**. Antes de conectar:

1. No gerenciador de arquivos, compacte e baixe `_app/dados/` e as pastas dos sites de clientes/prévias (todas as pastas da raiz que não sejam `_app`, `admin`, `assets` e `demo-*`).
2. Esvazie a pasta do site e conecte o repositório (branch `main`).
3. Envie de volta e descompacte o que foi baixado no passo 1.

Depois disso, cada `git push` na `main` publica sozinho, sem tocar na senha nem nos sites dos clientes.
