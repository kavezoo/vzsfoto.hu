<?php
if (!isset($navSection)) {
    $navSection = 'kezdolap';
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
      <ul class="navbar-nav ms-auto">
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
      </ul>
     </div>
    </div>
   </nav>