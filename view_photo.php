<?php
/**
 * Képnéző prototípus – CakePHP 5 integráció előtt.
 *
 * Beágyazás (pl. sablonból):
 *   $viewerPhotos = [ ... ];
 *   $viewerConfig = [ 'returnUrl' => '...', 'startIndex' => 0, ... ];
 *   define('VP_EMBEDDED', true);
 *   include 'view_photo.php';
 *
 * Önálló demó URL paraméterek:
 *   src, title, return, index, pano (h|v|0|1|horizontal|vertical)
 *
 * Szép URL (CakePHP analógia): /{lang}/foto/{uuid}
 *   Pl. /hu/foto/a00fe6dd-6ed3-4840-aaaa-e20df09b0e80
 *   Lokálisan: .htaccess → view_photo.php (lásd fájl a gyökérben)
 *
 * CakePHP 5 (később): pl. 
 *	$routes->connect(
 *   	'/{lang}/foto/{id}',
 *   	['controller' => 'Photos', 'action' => 'view'],
 *   	['pass' => ['lang', 'id'], 'id' => UUID regex]
 * 	);
 * A sablonban: vp_photo_path($photo->id, $lang), $viewerConfig['syncBrowserUrl'] = true.
 */

declare(strict_types=1);

/** @return array{lang: string, id: string}|null */
function vp_parse_foto_route(): ?array
{
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?: '';
    if (preg_match('#^/(hu|en|de)/foto/([0-9a-fA-F-]{36})/?$#', $path, $m)) {
        return ['lang' => $m[1], 'id' => $m[2]];
    }

    return null;
}

function vp_photo_path(string $id, string $lang = 'hu'): string
{
    return '/' . $lang . '/foto/' . $id;
}

/** @param array<int, array<string, mixed>> $photos */
function vp_apply_photo_urls(array $photos, string $lang): array
{
    foreach ($photos as $i => $photo) {
        $id = (string) ($photo['uuid'] ?? $photo['id'] ?? '');
        if ($id === '') {
            continue;
        }
        if (empty($photo['url'])) {
            $photos[$i]['url'] = vp_photo_path($id, $lang);
        }
    }

    return $photos;
}

function vp_h(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function vp_return_url(): string
{
    if (!empty($_GET['return'])) {
        return (string) $_GET['return'];
    }
    if (!empty($_SERVER['HTTP_REFERER'])) {
        $ref = (string) $_SERVER['HTTP_REFERER'];
        $host = $_SERVER['HTTP_HOST'] ?? '';
        if ($host !== '' && stripos($ref, $host) !== false) {
            return $ref;
        }
    }

    return 'gallery.php';
}

function vp_bool_param(string $key): bool
{
    if (!isset($_GET[$key])) {
        return false;
    }
    $v = strtolower((string) $_GET[$key]);

    return in_array($v, ['1', 'true', 'yes', 'on'], true);
}

function vp_demo_photos(): array
{
    $demo = [
        [
            'uuid' => 'a00fe6dd-6ed3-4840-aaaa-e20df09b0e80',
            'title' => 'Canary Wharf',
            'src' => 'https://vzsfoto.hu/img/uploads/2026/09/43.jpg',
            'shield' => '',
            'description' => '',
            'original_name' => '29448.jpg',
            'location' => 'London',
            'tags' => ['építészet', 'nyár', 'utazás', 'utca', 'város'],
            'exif' => [
                'camera' => 'NIKON CORPORATION, NIKON D70',
                'exposure' => '1/200s',
                'aperture' => 'f/13',
                'focal' => '18mm',
                'date' => '2008.08.01',
                'time' => '17:36',
                'dimensions' => '1636×1088',
            ],
        ],
        [
            'uuid' => 'b11fe6dd-6ed3-4840-aaaa-e20df09b0e81',
            'title' => 'Londoni utcakép',
            'src' => 'https://vzsfoto.hu/img/uploads/2026/09/44.jpg',
            'shield' => '',
            'original_name' => '29449.jpg',
            'location' => 'London',
            'tags' => ['utca', 'város'],
            'exif' => [
                'camera' => 'NIKON CORPORATION, NIKON D70',
                'dimensions' => '1636×1088',
            ],
        ],
        [
            'uuid' => 'c22fe6dd-6ed3-4840-aaaa-e20df09b0e82',
            'title' => 'Panoráma demó (vízszintes)',
            'src' => 'https://vzsfoto.hu/img/uploads/2026/09/45.jpg',
            'shield' => '',
            'is_panorama' => true,
            'pano_axis' => 'horizontal',
            'location' => 'London',
            'tags' => ['panoráma', 'város'],
            'exif' => [
                'dimensions' => '3000×1000',
            ],
        ],
    ];

    if (!empty($_GET['src'])) {
        $one = [
            'uuid' => $_GET['uuid'] ?? 'demo-photo',
            'title' => $_GET['title'] ?? 'Fotó',
            'src' => (string) $_GET['src'],
            'shield' => (string) ($_GET['shield'] ?? ''),
            'description' => (string) ($_GET['description'] ?? ''),
            'original_name' => (string) ($_GET['filename'] ?? ''),
            'location' => (string) ($_GET['location'] ?? ''),
            'filesize' => (string) ($_GET['filesize'] ?? ''),
            'tags' => isset($_GET['tags']) ? array_map('trim', explode(',', (string) $_GET['tags'])) : [],
            'exif' => [
                'camera' => (string) ($_GET['camera'] ?? ''),
                'lens' => (string) ($_GET['lens'] ?? ''),
                'exposure' => (string) ($_GET['exposure'] ?? ''),
                'aperture' => (string) ($_GET['aperture'] ?? ''),
                'iso' => (string) ($_GET['iso'] ?? ''),
                'focal' => (string) ($_GET['focal'] ?? ''),
                'date' => (string) ($_GET['date'] ?? ''),
                'time' => (string) ($_GET['time'] ?? ''),
                'dimensions' => (string) ($_GET['dimensions'] ?? ''),
            ],
        ];
        if (!empty($_GET['pano'])) {
            $one['is_panorama'] = true;
            $one['pano_axis'] = (string) $_GET['pano'];
        }

        return [$one];
    }

    return $demo;
}

if (!isset($viewerPhotos) || !is_array($viewerPhotos)) {
    $viewerPhotos = vp_demo_photos();
}

if (!isset($viewerConfig) || !is_array($viewerConfig)) {
    $viewerConfig = [];
}

$vpRoute = vp_parse_foto_route();
$vpLang = $vpRoute['lang'] ?? ($_GET['lang'] ?? 'hu');
$vpOpenPhotoId = $vpRoute['id'] ?? ($_GET['uuid'] ?? $_GET['id'] ?? null);

$viewerDefaults = [
    'returnUrl' => vp_return_url(),
    'galleryBasePath' => '/' . $vpLang . '/galeria',
    'startIndex' => isset($_GET['index']) ? max(0, (int) $_GET['index']) : 0,
    'lang' => $vpLang,
    'openPhotoId' => $vpOpenPhotoId,
    'syncBrowserUrl' => true,
    'embedded' => defined('VP_EMBEDDED'),
    'titleSuffix' => 'VZSFoto',
    'updateTitle' => true,
    'assetBase' => '',
];

$viewerConfig = array_merge($viewerDefaults, $viewerConfig);
$viewerPhotos = vp_apply_photo_urls($viewerPhotos, (string) $viewerConfig['lang']);

if (!empty($viewerConfig['openPhotoId'])) {
    $startUuid = (string) $viewerConfig['openPhotoId'];
    foreach ($viewerPhotos as $i => $photo) {
        if (($photo['uuid'] ?? $photo['id'] ?? '') === $startUuid) {
            $viewerConfig['startIndex'] = $i;
            break;
        }
    }
}

$vpStandalone = !defined('VP_EMBEDDED') && basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'view_photo.php';

$vpI18n = [
    'id' => 'Azonosító',
    'location' => 'Helyszín',
    'camera' => 'Gép',
    'lens' => 'Objektív',
    'shutter' => 'Záridő',
    'aperture' => 'Rekesz',
    'iso' => 'ISO',
    'focal' => 'Fókusz',
    'date' => 'Dátum',
    'resolution' => 'Felbontás',
    'filesize' => 'Fájlméret',
    'shareFacebook' => 'Megosztás',
    'panoHintHorizontal' => 'húzd oldalra · egérkerék · nyilak',
    'panoHintVertical' => 'húzd felfelé-lefelé · egérkerék · nyilak',
    'panoOverviewClick' => 'Kattints a teljes méretű nézethez',
    'metaCollapse' => 'Adatok panel összecsukása',
    'metaExpand' => 'Adatok panel megnyitása',
];

$assetBase = rtrim((string) $viewerConfig['assetBase'], '/');
$cssHref = ($assetBase !== '' ? $assetBase : '.') . '/css/view_photo.css';
$faHref = ($assetBase !== '' ? $assetBase : '.') . '/css/font-awesome.css';
$jsHref = ($assetBase !== '' ? $assetBase : '.') . '/js/view_photo.js';

$photosJson = json_encode($viewerPhotos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
$configJson = json_encode($viewerConfig, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
$i18nJson = json_encode($vpI18n, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

$current = $viewerPhotos[$viewerConfig['startIndex']] ?? $viewerPhotos[0] ?? [];
$currentId = (string) ($current['uuid'] ?? $current['id'] ?? '');
$pageTitle = vp_h(($current['title'] ?? 'Fotó') . ' – ' . $viewerConfig['titleSuffix']);
$canonicalPath = $currentId !== '' ? vp_photo_path($currentId, (string) $viewerConfig['lang']) : '';

if ($vpStandalone):
?>
<!DOCTYPE html>
<html lang="hu">
<head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1"/>
    <title><?= $pageTitle ?></title>
<?php if ($canonicalPath !== ''): ?>
    <link rel="canonical" href="<?= vp_h($canonicalPath) ?>"/>
<?php endif; ?>
    <link href="fonts/css2" rel="stylesheet"/>
    <link href="<?= vp_h($faHref) ?>" rel="stylesheet"/>
    <link href="<?= vp_h($cssHref) ?>" rel="stylesheet"/>
</head>
<body>
<?php else: ?>
<link href="<?= vp_h($faHref) ?>" rel="stylesheet"/>
<?php endif; ?>

<div class="vp-viewer" id="vpViewer" role="dialog" aria-modal="true" aria-label="Képnéző">
    <button type="button" class="vp-viewer-close" data-vp-close aria-label="Bezárás">&times;</button>
    <div class="vp-viewer-stage">
        <button type="button" class="vp-viewer-nav vp-viewer-prev" data-vp-prev aria-label="Előző kép"><i class="fa fa-chevron-left" aria-hidden="true"></i></button>
        <button type="button" class="vp-viewer-nav vp-viewer-next" data-vp-next aria-label="Következő kép"><i class="fa fa-chevron-right" aria-hidden="true"></i></button>
        <div class="vp-viewer-canvas vp-viewer-frame" data-vp-frame data-vp-window>
            <span class="vp-viewer-media" data-vp-media>
                <img class="vp-viewer-photo" data-vp-photo src="" alt="" draggable="false"/>
                <img class="vp-viewer-shield" data-vp-shield src="" alt="" draggable="false"/>
            </span>
        </div>
        <div data-vp-pano hidden>
            <div class="vp-viewer-canvas vp-pano-viewport" data-vp-pano-viewport>
                <div class="vp-pano-track" data-vp-pano-track>
                    <img class="vp-pano-image" data-vp-pano-image src="" alt="" draggable="false"/>
                    <img class="vp-pano-shield" data-vp-pano-shield src="" alt="" draggable="false"/>
                </div>
                <p class="vp-pano-hint" data-vp-pano-hint></p>
            </div>
        </div>
    </div>
    <div class="vp-viewer-meta-wrap">
        <aside class="vp-viewer-meta">
            <p class="vp-viewer-kicker" data-vp-count></p>
            <div class="vp-viewer-title-row">
                <h1 class="vp-viewer-title" data-vp-title></h1>
            </div>
            <p class="vp-viewer-desc" data-vp-desc></p>
            <dl class="vp-viewer-facts" data-vp-facts></dl>
            <div class="vp-viewer-tags" data-vp-tags></div>
            <div class="vp-viewer-share">
                <a class="vp-viewer-share-facebook" data-vp-facebook href="#" target="_blank" rel="noopener noreferrer" title="Megosztás">
                    <span class="vp-viewer-share-facebook-icon" aria-hidden="true">f</span>
                    <span><?= vp_h($vpI18n['shareFacebook']) ?></span>
                </a>
            </div>
        </aside>
    </div>
    <button type="button" class="vp-viewer-meta-toggle" data-vp-meta-toggle aria-expanded="true" aria-label="Adatok panel összecsukása"><i class="fa fa-chevron-right" data-vp-meta-toggle-icon aria-hidden="true"></i></button>
</div>

<script type="application/json" id="vp-photos-data"><?= $photosJson ?></script>
<script type="application/json" id="vp-config-data"><?= $configJson ?></script>
<script>window.VP_I18N = <?= $i18nJson ?>;</script>
<script src="<?= vp_h($jsHref) ?>" defer></script>

<?php if ($vpStandalone): ?>
</body>
</html>
<?php endif; ?>