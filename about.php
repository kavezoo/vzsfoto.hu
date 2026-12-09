<!DOCTYPE html>
<html lang="hu">
 <head>
  <meta charset="utf-8"/>
  <meta content="width=device-width, initial-scale=1" name="viewport"/>
  <title>
   VZSFoto – Rólunk
  </title>
  <meta content="VZSFoto fotós bemutatkozása, elérhetőségek és csapat." name="description"/>
  <meta content="fotózás, portfólió, fotós, esküvő, vzsfoto" name="keywords"/>
  <meta content="VZSFoto" name="author"/>
  <meta content="index, follow" name="robots"/>
  <link href="images/favicon.png" rel="icon" type="image/png"/>
  <link href="https://fonts.googleapis.com" rel="preconnect"/>
  <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
  <link href="fonts/css2" rel="stylesheet"/>
  <link href="css/bootstrap.min.css" rel="stylesheet"/>
  <link href="css/animate.css" rel="stylesheet"/>
  <link href="css/font-awesome.css" rel="stylesheet"/>
  <link href="css/swiper.css" rel="stylesheet"/>
  <link href="css/jquery.fancybox.min.css" rel="stylesheet"/>
  <link href="css/vzs-main.css" rel="stylesheet"/>
 </head>
 <body>
  <div class="z-boot-screen" id="z-boot">
   <div class="z-boot-core">
    <img alt="VZSFoto" class="logo" src="images/logo.png"/>
   </div>
  </div>
  <div class="progress-wrap cursor-pointer">
   <svg class="progress-circle svg-content" height="100%" viewbox="-1 -1 102 102" width="100%">
    <path d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98">
    </path>
   </svg>
  </div>
  <div id="z-app">
   <div class="z-frame-lines">
    <div class="z-frame-lines-in">
     <div class="z-frame-lines-bar">
     </div>
    </div>
   </div>
   <?php
   $navSection = 'rolunk';
   include_once('element_nav.php');
   include_once('element_about.php');
   include_once('element_footer.php');
   ?>
  </div>
  <script src="js/plugins/jquery-3.6.3.min.js"></script>
  <script src="js/plugins/bootstrap.min.js"></script>
  <script src="js/plugins/scrollIt.min.js"></script>
  <script src="js/plugins/modernizr-2.6.2.min.js"></script>
  <script src="js/plugins/jquery.waypoints.min.js"></script>
  <script src="js/plugins/swiper.min.js"></script>
  <script src="js/plugins/jquery.fancybox.min.js"></script>
  <script src="js/vzs-site.js"></script>
 </body>
</html>