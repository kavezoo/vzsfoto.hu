(function ($) {
    "use strict";

    var $win = $(window);
    var SEL = {
        boot: "#z-boot",
        root: "#z-app",
        galMore: ".z-gal-more-a",
        galExpand: ".z-gal-expand",
        galMoreBox: ".z-gal-more-box",
        shopMore: ".shop-zg-more",
        batchItem: ".zg-batch-hide"
    };

    function hideBootScreen() {
        var $boot = $(SEL.boot);
        if (!$boot.length) {
            return;
        }
        $boot.fadeOut("slow", function () {
            $boot.remove();
        });
    }

    function navOnScroll() {
        var y = $win.scrollTop();
        var $nav = $(".navbar");
        var $logo = $(".navbar .logo> img");
        $nav.toggleClass("nav-scroll", y > 100);
        $logo.attr("src", "images/logo.png");
    }

    function bindScrollReveal() {
        var tick = 0;
        $(".animate-box").waypoint(function (direction) {
            if (direction !== "down" || $(this.element).hasClass("animated")) {
                return;
            }
            tick++;
            $(this.element).addClass("item-animate");
            setTimeout(function () {
                $("body .animate-box.item-animate").each(function (k) {
                    var $el = $(this);
                    setTimeout(function () {
                        var fx = $el.data("animate-effect");
                        if (fx === "fadeIn") {
                            $el.addClass("fadeIn animated");
                        } else if (fx === "fadeInLeft") {
                            $el.addClass("fadeInLeft animated");
                        } else if (fx === "fadeInRight") {
                            $el.addClass("fadeInRight animated");
                        } else {
                            $el.addClass("fadeInUp animated");
                        }
                        $el.removeClass("item-animate");
                    }, k * 200, "easeInOutExpo");
                });
            }, 100);
        }, { offset: "85%" });
    }

    function initSwiper() {
        var narrow = window.innerWidth < 1200;
        var base = {
            direction: "horizontal",
            slidesPerView: 1,
            nextButton: ".swiper-button-next",
            prevButton: ".swiper-button-prev",
            paginationClickable: true,
            spaceBetween: 0,
            autoplay: false,
            loop: true
        };
        if (!narrow) {
            base.parallax = true;
            base.speed = 5000;
        }
        new Swiper(".swiper-container", base);
    }

    function applySectionBackgrounds() {
        $(".bg-img, section").each(function () {
            var url = $(this).attr("data-background");
            if (url) {
                $(this).css("background-image", "url(" + $(this).data("background") + ")");
            }
        });
    }

    function bindGalleryExpand() {
        $(document).on("click", SEL.galMore, function (event) {
            event.preventDefault();
            var $panel = $(SEL.galExpand);
            if ($panel.hasClass("visible")) {
                $panel.toggleClass("animated").removeClass("visible");
            } else {
                $panel.addClass("visible").removeClass("animated");
                $(SEL.galMoreBox).addClass("hidden");
            }
        });
    }

    function bindGridPaging() {
        $(".grid").each(function () {
            function revealNext(count) {
                var max = $(SEL.batchItem).length;
                var n = 0;
                $(SEL.batchItem).each(function () {
                    if (n < count) {
                        $(this).removeClass("zg-batch-hide");
                        n++;
                    }
                });
                if (n >= max) {
                    $(SEL.shopMore).hide();
                }
            }
            $(SEL.shopMore).on("click", function (e) {
                e.preventDefault();
                revealNext(9);
            });
        });
    }

    function bindContactForm() {
        var $form = $(".contact__form");
        var $msg = $(".contact__msg");
        if (!$form.length) {
            return;
        }
        function onOk(response) {
            $msg.fadeIn().removeClass("alert-danger").addClass("alert-success").text(response);
            setTimeout(function () { $msg.fadeOut(); }, 2000);
            $form.find('input:not([type="submit"]), textarea').val("");
        }
        function onErr(data) {
            $msg.fadeIn().removeClass("alert-success").addClass("alert-success").text(data.responseText);
            setTimeout(function () { $msg.fadeOut(); }, 2000);
        }
        $form.on("submit", function (e) {
            e.preventDefault();
            $.ajax({ type: "POST", url: $form.attr("action"), data: $form.serialize() })
                .done(onOk)
                .fail(onErr);
        });
    }

    function bindFaqAccordion() {
        if (!$(".accordion-box").length) {
            return;
        }
        $(".accordion-box").on("click", ".acc-btn", function () {
            var $box = $(this).parents(".accordion-box");
            var $acc = $(this).parents(".accordion");
            if ($(this).next(".acc-content").is(":visible")) {
                $(this).removeClass("active");
                $(this).next(".acc-content").slideUp(300);
                $box.children(".accordion").removeClass("active-block");
            } else {
                $box.find(".accordion .acc-btn").removeClass("active");
                $(this).addClass("active");
                $box.children(".accordion").removeClass("active-block");
                $box.find(".accordion").children(".acc-content").slideUp(300);
                $acc.addClass("active-block");
                $(this).next(".acc-content").slideDown(300);
            }
        });
    }

    function bindScrollToTop() {
        var path = document.querySelector(".progress-wrap path");
        if (!path) {
            return;
        }
        var len = path.getTotalLength();
        path.style.transition = path.style.WebkitTransition = "none";
        path.style.strokeDasharray = len + " " + len;
        path.style.strokeDashoffset = len;
        path.getBoundingClientRect();
        path.style.transition = path.style.WebkitTransition = "stroke-dashoffset 10ms linear";
        function paint() {
            var scroll = $win.scrollTop();
            var h = $(document).height() - $win.height();
            path.style.strokeDashoffset = len - (scroll * len / h);
        }
        paint();
        $win.on("scroll", paint);
        var showAt = 150;
        var animMs = 550;
        $win.on("scroll", function () {
            $(".progress-wrap").toggleClass("active-progress", $(this).scrollTop() > showAt);
        });
        $(".progress-wrap").on("click", function (event) {
            event.preventDefault();
            $("html, body").animate({ scrollTop: 0 }, animMs);
        });
    }

  $(function () {
        hideBootScreen();
        $("body.z-intro-wait").removeClass("z-intro-wait");
        navOnScroll();
        bindScrollReveal();
        initSwiper();
        applySectionBackgrounds();
        bindGalleryExpand();
        bindGridPaging();
        bindContactForm();
        bindFaqAccordion();
        bindScrollToTop();
    });

    $win.on("scroll", navOnScroll);

    $.scrollIt({
        upKey: 38,
        downKey: 40,
        easing: "swing",
        scrollTime: 600,
        activeClass: "active",
        onPageChange: null,
        topOffset: -70
    });

    $(".navbar-nav .dropdown-item, .navbar-nav .z-lang-switch-item").on("click", function () {
        $(".navbar-collapse").removeClass("show");
    });

})(jQuery);