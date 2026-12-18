<?php
/**
 * Modelo AFRO — salões de cachos, crespos e tranças.
 * Página própria (não usa o esqueleto de _base.php): preto, dourado e branco; Gloock + Jost embutidas no HTML.
 * Abertura: cortina de mechas em 3D (cabelo.js, WebGL2 sem biblioteca) que muda de textura quando a pessoa
 * escolhe o tipo de cabelo. Agendador: serviço, dia e período montam o pedido no WhatsApp (nada é gravado).
 * Fotos e produtos vêm do painel. Na prévia sem fotos aparecem quadros marcados "espaço para foto";
 * fora da prévia, galeria sem foto e produto marcado como exemplo somem da página.
 */
$aqui = __DIR__;
$b64 = fn(string $arq, string $mime) => "data:$mime;base64," . base64_encode((string)file_get_contents("$aqui/$arq"));
$previa = $barra === 'previa' || $barra === 'demo';
$end = $f['endereco'] ?? [];
$nome = $f['nome'] ?? '';
$curto = ($f['nome_curto'] ?? '') ?: $nome;
$ouro = cor($c['destaque'] ?? '', '#d9a334');
$castanho = cor($c['escuro'] ?? '', '#2a120b');

$M['tipo_schema'] = $v('tipo_schema') ?: 'HairSalon';
$M['cor_tema'] = '#000000';
$M['favicon'] = ['#000000', $ouro];

$fotosLista = array_values(array_filter($f['fotos'] ?? [], fn($x) => !empty($x['arquivo'])));
$servicos = array_values(array_filter($f['servicos'] ?? [], fn($x) => !empty($x['nome'])));
$grupos = [];
foreach ((array)($f['grupos'] ?? []) as $g) if (trim((string)$g) !== '') $grupos[trim((string)$g)] = [];
foreach ($servicos as $i => $s) { $grupos[trim((string)($s['grupo'] ?? '')) ?: 'Serviços'][] = $s + ['id' => $i]; }
$grupos = array_filter($grupos);
$produtos = array_values(array_filter($f['produtos'] ?? [], fn($x) => !empty($x['nome']) && ($previa || empty($x['exemplo']))));
$faqs = array_values(array_filter($f['faq'] ?? [], fn($x) => !empty($x['pergunta'])));
$sobre = array_values(array_filter((array)$v('sobre.paragrafos', []), fn($p) => trim((string)$p) !== ''));
$horarios = $f['horarios'] ?? [];
$endLinha = trim(($end['rua'] ?? '') . ', ' . ($end['bairro'] ?? '') . ', ' . ($end['cidade'] ?? '') . ' - ' . ($end['uf'] ?? '') . ' ' . ($end['cep'] ?? ''), ' ,-');
$mapaBusca = trim($curto . ', ' . $endLinha, ' ,');
$mapaEmbed = str_starts_with((string)$v('mapa_embed'), 'https://www.google.com/maps/embed')
    ? $v('mapa_embed') : 'https://www.google.com/maps?q=' . rawurlencode($mapaBusca) . '&hl=pt-BR&z=17&output=embed';
$mapaLink = 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode($mapaBusca);
$mapaRota = 'https://www.google.com/maps/dir/?api=1&destination=' . rawurlencode($mapaBusca);

$extra = ['hasMap' => $mapaLink];
if ($curto !== $nome) $extra['alternateName'] = $curto;
if (is_numeric($v('geo.lat')) && is_numeric($v('geo.lng'))) $extra['geo'] = ['@type' => 'GeoCoordinates', 'latitude' => (float)$v('geo.lat'), 'longitude' => (float)$v('geo.lng')];
if (!$fotosLista) $extra['image'] = $galeria . 'assets/modelos/salao-afro.jpg';
$M['schema_extra'] = $extra;

// quadros da galeria: fotos reais; na prévia, completa com as texturas marcadas como espaço
$texturas = [['tranca', 'Tranças'], ['cacheado', 'Cachos soltos'], ['crespo', 'Permanente afro'], ['mechas', 'Mechas'], ['ondulado', 'Corte e finalização'], ['ruivo', 'Coloração']];
$quadros = array_map(fn($ft) => ['src' => 'fotos/' . $ft['arquivo'], 'alt' => $ft['descricao'] ?? '', 'legenda' => $ft['descricao'] ?? '', 'espaco' => false], $fotosLista);
if ($previa) foreach (array_slice($texturas, count($quadros)) as [$arq, $leg]) $quadros[] = ['src' => $b64("texturas/$arq.webp", 'image/webp'), 'alt' => '', 'legenda' => $leg, 'espaco' => true];

$dias = ['dom' => 0, 'seg' => 1, 'ter' => 2, 'qua' => 3, 'qui' => 4, 'sex' => 5, 'sab' => 6];
$aberto = [];
foreach ($horarios as $h) if (empty($h['fechado'])) foreach ((array)($h['schema'] ?? []) as $d) if (isset($dias[$d])) $aberto[$dias[$d]] = [$h['abre'] ?? '', $h['fecha'] ?? ''];

$sugestoes = [];
foreach ((array)($f['texturas'] ?? []) as $t) if (!empty($t['tipo'])) {
    $ids = [];
    foreach (explode(',', (string)($t['servicos'] ?? '')) as $n) foreach ($servicos as $i => $s) if (mb_strtolower(trim($n)) === mb_strtolower($s['nome'])) $ids[] = $i;
    $sugestoes[$t['tipo']] = $ids;
}
$dadosJs = json_seguro(['zap' => $whats, 'salao' => $curto, 'servicos' => array_column($servicos, 'nome'), 'aberto' => (object)$aberto, 'sugestoes' => (object)$sugestoes], false);

$logo = (string)$v('logo_svg');
$temLogo = str_starts_with(ltrim($logo), '<path');
$marca = fn(string $vb, string $cls) => $temLogo ? '<svg class="' . $cls . '" viewBox="' . $vb . '" role="img" aria-label="' . e($curto) . '"><use href="#logo"/></svg>' : '<span class="marca-texto">' . e($curto) . '</span>';

$desenhos = [
    'creme'  => '<path d="M34 62h92v62a12 12 0 0 1-12 12H46a12 12 0 0 1-12-12z"/><path class="tampa" d="M28 36h104v26H28z"/><path class="fio" d="M52 112c0-22 26-22 26-6s-18 12-14 2M108 112c0-22-26-22-26-6s18 12 14 2"/>',
    'oleo'   => '<path d="M54 66h52v62a8 8 0 0 1-8 8H62a8 8 0 0 1-8-8z"/><path class="tampa" d="M66 44h28v22H66zM73 14h14l3 30H70z"/><path class="fio" d="M80 84c10 13 14 18 14 25a14 14 0 0 1-28 0c0-7 4-12 14-25z"/>',
    'touca'  => '<path d="M22 96c0-44 26-72 58-72s58 28 58 72z"/><path class="tampa" d="M18 96h124v18a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8z"/><path class="fio" d="M80 26c-22 18-30 44-30 68M80 26c22 18 30 44 30 68M80 26v68"/>',
];
$fotoCapa = $fotosLista ? $url . 'fotos/' . $fotosLista[0]['arquivo'] : $galeria . 'assets/modelos/salao-afro.jpg';
[$ldNeg, $ldFaq] = montar_jsonld($f, $M, $url);
$favic = favicon_svg(mb_strtoupper(mb_substr($curto, 0, 1)), '#000000', $ouro);
$zapServico = fn(string $s) => $zap("Olá! Vim pelo site e quero agendar: $s.");

ob_start(); ?><!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= e($v('seo.titulo') ?: $nome) ?></title>
<meta name="description" content="<?= e($v('seo.descricao')) ?>">
<link rel="canonical" href="<?= e($url) ?>">
<meta name="robots" content="<?= $indexar ? 'index, follow, max-image-preview:large' : 'noindex, nofollow' ?>">
<meta name="theme-color" content="#000000">
<meta name="geo.region" content="BR-<?= e($end['uf'] ?? 'SP') ?>">
<meta name="geo.placename" content="<?= e($end['cidade'] ?? '') ?>">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="<?= e($curto) ?>">
<meta property="og:title" content="<?= e($v('seo.titulo') ?: $nome) ?>">
<meta property="og:description" content="<?= e($v('seo.descricao')) ?>">
<meta property="og:url" content="<?= e($url) ?>">
<meta property="og:image" content="<?= e($fotoCapa) ?>">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="<?= e($favic) ?>">
<script>if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.IntersectionObserver)document.documentElement.className='anima'+(innerHeight>=540&&innerWidth>=768?' cena':'')</script>
<style>
@font-face{font-family:Gloock;src:url(<?= $b64('fontes/gloock.woff2', 'font/woff2') ?>) format("woff2");font-display:swap}
@font-face{font-family:Jost;src:url(<?= $b64('fontes/jost.woff2', 'font/woff2') ?>) format("woff2");font-weight:100 900;font-display:swap}
:root{--ouro:<?= $ouro ?>;--castanho:<?= $castanho ?>}
<?= file_get_contents("$aqui/estilo.css") ?>
</style>
<script type="application/ld+json"><?= $ldNeg ?></script>
<?php if ($faqs): ?><script type="application/ld+json"><?= $ldFaq ?></script><?php endif; ?>
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<?php if ($temLogo): ?><svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="logo" overflow="visible"><?= $logo ?></symbol></svg><?php endif; ?>
<?php if ($barra === 'previa'): ?>
<div class="faixa" role="note"><span>Prévia feita pela WGL Software</span><?php if (!empty($f['proposta']['ativa'])): ?><a href="proposta.html">Ver a proposta</a><?php endif; ?></div>
<?php elseif ($barra === 'demo'): ?>
<div class="faixa" role="note"><span>Demonstração com negócio fictício</span><a href="<?= e($galeria) ?>">Ver todos os modelos da WGL Software</a></div>
<?php endif; ?>

<header class="topo" id="inicio">
  <a class="marca" href="#inicio" aria-label="<?= e($curto) ?>, início"><?= $marca('0 0 552 197', 'logo') ?></a>
  <nav aria-label="Seções">
    <?php if ($grupos): ?><a href="#servicos">Serviços</a><?php endif; ?>
    <?php if ($quadros): ?><a href="#trabalhos">Trabalhos</a><?php endif; ?>
    <?php if ($produtos): ?><a href="#produtos">Produtos</a><?php endif; ?>
    <a href="#onde-fica">Onde fica</a>
  </nav>
  <a class="botao botao-ouro" href="#agendar">Agendar</a>
</header>

<main id="conteudo">
<div class="palco">
<section class="abertura" aria-labelledby="t-abertura">
  <div class="cortina" aria-hidden="true"><canvas></canvas></div>
  <div class="abertura-texto">
    <h1 id="t-abertura"><?php foreach (preg_split('/\s+/u', trim((string)$v('hero.titulo'))) as $n => $p): ?><?= $n ? ' ' : '' ?><span class="pal"><i style="--n:<?= $n ?>"><?= e($p) ?></i></span><?php endforeach; ?></h1>
    <p><?= e($v('hero.subtitulo')) ?></p>
    <div class="acoes">
      <a class="botao botao-ouro" href="#agendar"><?= e($v('hero.cta') ?: 'Agendar um horário') ?></a>
      <a class="botao botao-linha" href="<?= e($zap()) ?>" target="_blank" rel="noopener"><?= $ICONE ?>Conversar no WhatsApp</a>
    </div>
  </div>
  <div class="fases" aria-hidden="true">
    <?php foreach ((array)($f['texturas'] ?? []) as $t): if (empty($t['tipo'])) continue; $rot = ['liso' => 'Liso', 'ondulado' => 'Ondulado', 'cacheado' => 'Cacheado', 'crespo' => 'Crespo', 'tranca' => 'Trançado'][$t['tipo']] ?? ''; ?>
    <div class="fase" data-fase="<?= e($t['tipo']) ?>"><p class="fase-nome"><?php foreach (mb_str_split($rot) as $n => $letra): ?><span><i style="--n:<?= $n ?>"><?= e($letra) ?></i></span><?php endforeach; ?></p><p class="fase-frase"><?= e($t['frase'] ?? '') ?></p></div>
    <?php endforeach; ?>
  </div>
  <div class="tipos">
    <fieldset>
      <legend>Como é o seu cabelo?</legend>
      <div class="tipos-lista">
        <?php foreach (['liso' => 'Liso', 'ondulado' => 'Ondulado', 'cacheado' => 'Cacheado', 'crespo' => 'Crespo', 'tranca' => 'Com tranças'] as $id => $rot): ?>
        <label><input type="radio" name="tipo" value="<?= $id ?>"><span><?= $rot ?></span></label>
        <?php endforeach; ?>
      </div>
    </fieldset>
    <p class="tipos-dica"></p>
  </div>
</section>
</div>

<?php if ($grupos): ?>
<section class="servicos" id="servicos" aria-labelledby="t-servicos">
  <div class="miolo">
    <header class="cab">
      <h2 id="t-servicos"><?= e($v('servicos_titulo') ?: 'Serviços') ?></h2>
      <?php if ($v('servicos_intro')): ?><p><?= e($v('servicos_intro')) ?></p><?php endif; ?>
    </header>
    <?php foreach ($grupos as $g => $lista): ?>
    <div class="grupo">
      <h3><?= e($g) ?></h3>
      <ul>
        <?php foreach ($lista as $s): ?>
        <li>
          <div><h4><?= e($s['nome']) ?></h4><?php if (!empty($s['descricao'])): ?><p><?= e($s['descricao']) ?></p><?php endif; ?></div>
          <?php if (isset($s['preco']) && is_numeric($s['preco'])): ?><span class="preco"><?= !empty($s['a_partir']) ? '<small>a partir de</small> ' : '' ?><?= e(reais($s['preco'])) ?></span><?php endif; ?>
          <a class="escolher" data-servico="<?= (int)$s['id'] ?>" href="<?= e($zapServico($s['nome'])) ?>" target="_blank" rel="noopener" aria-label="Escolher <?= e($s['nome']) ?>">Escolher</a>
        </li>
        <?php endforeach; ?>
      </ul>
    </div>
    <?php endforeach; ?>
  </div>
</section>
<?php endif; ?>

<section class="agendar" id="agendar" aria-labelledby="t-agendar">
  <div class="miolo agendar-grade">
    <form class="agenda" novalidate>
      <h2 id="t-agendar"><?= e($v('agenda.titulo') ?: 'Peça seu horário') ?></h2>
      <p class="agenda-intro"><?= e($v('agenda.intro') ?: 'Escolha o serviço e o dia. O pedido vai pronto para o WhatsApp do salão, que confirma com você.') ?></p>
      <div class="campo">
        <label for="ag-servico">Serviço</label>
        <select id="ag-servico"><option value="">Escolha um ou mais serviços</option>
          <?php foreach ($grupos as $g => $lista): ?><optgroup label="<?= e($g) ?>"><?php foreach ($lista as $s): ?><option value="<?= (int)$s['id'] ?>"><?= e($s['nome']) ?></option><?php endforeach; ?></optgroup><?php endforeach; ?>
        </select>
        <ul class="escolhidos" aria-label="Serviços escolhidos"></ul>
      </div>
      <fieldset class="campo"><legend>Dia</legend><div class="dias"></div></fieldset>
      <fieldset class="campo"><legend>Período</legend><div class="periodos">
        <label><input type="radio" name="periodo" value="de manhã"><span>Manhã</span></label>
        <label><input type="radio" name="periodo" value="à tarde"><span>Tarde</span></label>
        <label><input type="radio" name="periodo" value="em qualquer horário" checked><span>Qualquer horário</span></label>
      </div></fieldset>
      <div class="campo"><label for="ag-nome">Seu nome</label><input id="ag-nome" autocomplete="name"></div>
    </form>
    <div class="pedido">
      <h3>Seu pedido</h3>
      <p class="pedido-texto" aria-live="polite"><?= e($f['mensagem_padrao'] ?? '') ?></p>
      <a class="botao botao-ouro pedido-enviar" href="<?= e($zap()) ?>" target="_blank" rel="noopener"><?= $ICONE ?>Enviar no WhatsApp</a>
      <p class="pedido-erro" role="alert"></p>
      <p class="pedido-nota">O horário vale depois que o salão confirmar a conversa.</p>
    </div>
  </div>
</section>

<?php if ($quadros): ?>
<section class="trabalhos" id="trabalhos" aria-labelledby="t-trabalhos">
  <div class="miolo">
    <header class="cab">
      <h2 id="t-trabalhos"><?= e($v('fotos_titulo') ?: 'Trabalhos do salão') ?></h2>
      <?php if ($v('instagram')): ?><p><a href="https://www.instagram.com/<?= e($v('instagram')) ?>/" target="_blank" rel="noopener">Ver mais no Instagram</a></p><?php endif; ?>
    </header>
    <ul class="mosaico">
      <?php foreach ($quadros as $q): ?>
      <li><figure><img src="<?= e($q['src']) ?>" alt="<?= e($q['alt']) ?>" loading="lazy" width="800" height="1000"><?php if ($q['legenda'] !== ''): ?><figcaption><?= e($q['legenda']) ?><?php if ($q['espaco']): ?><small>Espaço para a foto do salão</small><?php endif; ?></figcaption><?php endif; ?></figure></li>
      <?php endforeach; ?>
    </ul>
  </div>
</section>
<?php endif; ?>

<?php if ($produtos): ?>
<section class="produtos" id="produtos" aria-labelledby="t-produtos">
  <div class="miolo">
    <header class="cab">
      <h2 id="t-produtos"><?= e($v('produtos_titulo') ?: 'Para cuidar em casa') ?></h2>
      <p><?= e($v('produtos_intro') ?: 'Escolha o produto e combine a retirada pelo WhatsApp.') ?></p>
    </header>
    <ul class="vitrine">
      <?php foreach ($produtos as $p): $n = (int)($p['foto'] ?? 0); $ft = $n >= 1 ? ($fotosLista[$n - 1] ?? null) : null; $ex = !empty($p['exemplo']); ?>
      <li>
        <div class="vitrine-foto"><?php if ($ft): ?><img src="fotos/<?= e($ft['arquivo']) ?>" alt="<?= e($ft['descricao'] ?: $p['nome']) ?>" loading="lazy" width="600" height="600"><?php else: ?><svg viewBox="0 0 160 150" aria-hidden="true"><?= $desenhos[$p['desenho'] ?? 'creme'] ?? $desenhos['creme'] ?></svg><?php endif; ?></div>
        <h3><?= e($p['nome']) ?></h3>
        <?php if (!empty($p['detalhe'])): ?><p><?= e($p['detalhe']) ?></p><?php endif; ?>
        <div class="vitrine-pe"><strong><?= isset($p['preco']) && is_numeric($p['preco']) ? e(reais($p['preco'])) : ($ex ? 'R$ 00,00' : 'Consulte') ?></strong>
        <?php if ($ex): ?><span class="exemplo">Produto de exemplo</span><?php else: ?><a href="<?= e($zap('Olá! Vi no site o produto ' . $p['nome'] . ' e quero comprar.')) ?>" target="_blank" rel="noopener">Quero este</a><?php endif; ?></div>
      </li>
      <?php endforeach; ?>
    </ul>
  </div>
</section>
<?php endif; ?>

<?php if ($sobre): ?>
<section class="sobre" id="sobre" aria-labelledby="t-sobre">
  <div class="sobre-foto"><img src="<?= $b64('texturas/cortina.webp', 'image/webp') ?>" alt="" loading="lazy" width="900" height="1100"></div>
  <div class="sobre-texto">
    <h2 id="t-sobre"><?= e($v('sobre.titulo')) ?></h2>
    <?php foreach ($sobre as $p): ?><p><?= e($p) ?></p><?php endforeach; ?>
  </div>
</section>
<?php endif; ?>

<?php if ($faqs): ?>
<section class="duvidas" id="duvidas" aria-labelledby="t-duvidas">
  <div class="miolo duvidas-grade">
    <h2 id="t-duvidas">Perguntas frequentes</h2>
    <div><?php foreach ($faqs as $i => $q): ?><details<?= $i ? '' : ' open' ?>><summary><?= e($q['pergunta']) ?></summary><p><?= e($q['resposta'] ?? '') ?></p></details><?php endforeach; ?></div>
  </div>
</section>
<?php endif; ?>

<section class="local" id="onde-fica" aria-labelledby="t-local">
  <div class="miolo local-grade">
    <div>
      <h2 id="t-local"><?= e($v('local_titulo') ?: 'Onde fica') ?></h2>
      <address><?= e($end['rua'] ?? '') ?><br><?= e(($end['bairro'] ?? '') . ', ' . ($end['cidade'] ?? '') . ' (' . ($end['uf'] ?? '') . ')') ?><?php if (!empty($end['cep'])): ?><br>CEP <?= e($end['cep']) ?><?php endif; ?></address>
      <p class="agora" hidden></p>
      <table><caption class="so-leitor">Horário de atendimento</caption><tbody>
        <?php foreach ($horarios as $h): ?><tr><th scope="row"><?= e($h['dias'] ?? '') ?></th><td><?= !empty($h['fechado']) ? 'Fechado' : e(hora($h['abre'] ?? '') . ' às ' . hora($h['fecha'] ?? '')) ?></td></tr><?php endforeach; ?>
      </tbody></table>
      <?php if ($v('horario_obs')): ?><p class="obs"><?= e($v('horario_obs')) ?></p><?php endif; ?>
      <div class="acoes">
        <a class="botao botao-ouro" href="<?= e($mapaRota) ?>" target="_blank" rel="noopener">Traçar rota</a>
        <a class="botao botao-linha" href="<?= e($zap()) ?>" target="_blank" rel="noopener"><?= $ICONE ?><?= e($v('telefone_exibicao') ?: 'WhatsApp') ?></a>
      </div>
    </div>
    <div class="mapa"><a href="<?= e($mapaLink) ?>" target="_blank" rel="noopener">Abrir no Google Maps</a><iframe src="<?= e($mapaEmbed) ?>" title="Mapa: <?= e($curto) ?>, <?= e($endLinha) ?>" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
  </div>
</section>
</main>

<footer class="rodape">
  <?= $marca('0 0 552 232', 'logo logo-grande') ?>
  <p><?= e($curto) ?>, <?= e($v('rodape_texto') ?: ($end['cidade'] ?? '')) ?><?php if ($v('documento')): ?><br><?= e($v('documento')) ?><?php endif; ?></p>
  <p class="rodape-links"><?php if ($v('instagram')): ?><a href="https://www.instagram.com/<?= e($v('instagram')) ?>/" target="_blank" rel="noopener">Instagram</a><?php endif; ?><a href="politica-de-privacidade.html">Política de privacidade</a><a href="<?= e($wglSite) ?>" rel="noopener">Site por WGL Software</a></p>
</footer>
<a class="atalho" href="#agendar" hidden></a>
<script>
var SITE=<?= $dadosJs ?>;
<?= file_get_contents("$aqui/cabelo.js") ?>
<?= file_get_contents("$aqui/pagina.js") ?>
</script>
</body>
</html>
<?php
$pagina = (string)ob_get_clean();
if (trim((string)($f['html_sob_medida'] ?? '')) === '') $f['html_sob_medida'] = $pagina;
