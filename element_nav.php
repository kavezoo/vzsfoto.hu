<?php
if (!isset($navSection)) {
    $navSection = 'kezdolap';
}
if (!isset($navLang)) {
    $navLang = $_GET['lang'] ?? 'hu';
}

$navLanguages = [
    ['code' => 'hu', 'flag' => 'images/flags/hu.png', 'label' => 'Magyar', 'hreflang' => 'hu'],
    ['code' => 'de', 'flag' => 'images/flags/de.png', 'label' => 'Deutsch', 'hreflang' => 'de'],
    ['code' => 'en', 'flag' => 'images/flags/gb.png', 'label' => 'English', 'hreflang' => 'en'],
    ['code' => 'it', 'flag' => 'images/flags/it.png', 'label' => 'Italiano', 'hreflang' => 'it'],
    ['code' => 'sk', 'flag' => 'images/flags/sk.png', 'label' => 'Slovenčina', 'hreflang' => 'sk'],
];

$navLangCurrent = $navLanguages[0];
foreach ($navLanguages as $lang) {
    if ($lang['code'] === $navLang) {
        $navLangCurrent = $lang;
        break;
    }
}

$navLangPage = basename($_SERVER['SCRIPT_NAME'] ?? 'index.php');
if ($navLangPage === '') {
    $navLangPage = 'index.php';
}

function nav_lang_href(string $page, string $code): string
{
    return $page . '?lang=' . rawurlencode($code);
}
?>
   <!-- Navigáció -->
   <nav class="navbar navbar-expand-lg">
    <div class="container">
     <div class="logo-wrapper">
      <a class="logo" href="index.html">
       <img alt="VZSFoto" class="logo-img" src="images/logo.png"/>
      </a>
     </div>
     <button aria-controls="navbar" aria-expanded="false" aria-label="Menü megnyitása" class="navbar-toggler" data-bs-target="#navbar" data-bs-toggle="collapse" type="button">
      <span class="navbar-toggler-icon">
       <i class="fa fa-bars">
       </i>
      </span>
     </button>
     <div class="collapse navbar-collapse" id="navbar">
      <ul class="navbar-nav ms-auto align-items-lg-center">
       <li class="nav-item">
        <a class="nav-link<?php echo $navSection === 'kezdolap' ? ' active' : ''; ?>" href="index.html">Kezdőlap</a>
       </li>
       <li class="nav-item">
        <a class="nav-link<?php echo $navSection === 'rolunk' ? ' active' : ''; ?>" href="about.html">Rólunk</a>
       </li>
       <li class="nav-item">
        <a class="nav-link<?php echo $navSection === 'galeria' ? ' active' : ''; ?>" href="gallery.html">Galéria</a>
       </li>
       <li class="nav-item">
        <a class="nav-link<?php echo $navSection === 'hirek' ? ' active' : ''; ?>" href="blog.html">Hírek</a>
       </li>
       <li class="nav-item dropdown z-lang-switch">
        <button class="nav-link dropdown-toggle z-lang-switch-toggle" type="button" id="navLangMenu" data-bs-toggle="dropdown" data-bs-display="static" data-bs-auto-close="true" aria-expanded="false" aria-label="<?php echo htmlspecialchars($navLangCurrent['label'], ENT_QUOTES, 'UTF-8'); ?>">
         <img src="<?php echo htmlspecialchars($navLangCurrent['flag'], ENT_QUOTES, 'UTF-8'); ?>" alt="" class="z-lang-flag" width="20" height="15"/>
         <span class="visually-hidden"><?php echo htmlspecialchars($navLangCurrent['label'], ENT_QUOTES, 'UTF-8'); ?></span>
        </button>
        <ul class="dropdown-menu dropdown-menu-end z-lang-switch-menu" aria-labelledby="navLangMenu">
         <?php foreach ($navLanguages as $lang): ?>
         <li>
          <a class="dropdown-item z-lang-switch-item<?php echo $lang['code'] === $navLangCurrent['code'] ? ' is-active' : ''; ?>" href="<?php echo htmlspecialchars(nav_lang_href($navLangPage, $lang['code']), ENT_QUOTES, 'UTF-8'); ?>" hreflang="<?php echo htmlspecialchars($lang['hreflang'], ENT_QUOTES, 'UTF-8'); ?>" lang="<?php echo htmlspecialchars($lang['hreflang'], ENT_QUOTES, 'UTF-8'); ?>">
           <img src="<?php echo htmlspecialchars($lang['flag'], ENT_QUOTES, 'UTF-8'); ?>" alt="" class="z-lang-flag" width="20" height="15"/>
           <span><?php echo htmlspecialchars($lang['label'], ENT_QUOTES, 'UTF-8'); ?></span>
          </a>
         </li>
         <?php endforeach; ?>
        </ul>
       </li>
      </ul>
     </div>
    </div>
   </nav>