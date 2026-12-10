(function () {
    'use strict';

    var photosEl = document.getElementById('vp-photos-data');
    var configEl = document.getElementById('vp-config-data');
    if (!photosEl || !configEl) {
        return;
    }

    var photos = [];
    var config = {};
    try {
        photos = JSON.parse(photosEl.textContent || '[]');
        config = JSON.parse(configEl.textContent || '{}');
    } catch (e) {
        photos = [];
        config = {};
    }

    var i18n = window.VP_I18N || {};
    var index = typeof config.startIndex === 'number' ? config.startIndex : 0;
    var root = document.getElementById('vpViewer');
    if (!root || !photos.length) {
        return;
    }

    var els = {
        close: root.querySelector('[data-vp-close]'),
        prev: root.querySelector('[data-vp-prev]'),
        next: root.querySelector('[data-vp-next]'),
        count: root.querySelector('[data-vp-count]'),
        title: root.querySelector('[data-vp-title]'),
        desc: root.querySelector('[data-vp-desc]'),
        facts: root.querySelector('[data-vp-facts]'),
        tags: root.querySelector('[data-vp-tags]'),
        fb: root.querySelector('[data-vp-facebook]'),
        metaToggle: root.querySelector('[data-vp-meta-toggle]'),
        stage: root.querySelector('.vp-viewer-stage'),
        frame: root.querySelector('[data-vp-frame]'),
        window: root.querySelector('[data-vp-window]'),
        media: root.querySelector('[data-vp-media]'),
        img: root.querySelector('[data-vp-photo]'),
        shield: root.querySelector('[data-vp-shield]'),
        panoBlock: root.querySelector('[data-vp-pano]'),
        panoViewport: root.querySelector('[data-vp-pano-viewport]'),
        panoTrack: root.querySelector('[data-vp-pano-track]'),
        panoImg: root.querySelector('[data-vp-pano-image]'),
        panoShield: root.querySelector('[data-vp-pano-shield]'),
        panoHint: root.querySelector('[data-vp-pano-hint]')
    };

    var panoOffset = 0;
    var panoMin = 0;
    var panoAxis = 'x';
    var panoCross = 0;
    var panoExplore = false;
    var panoDragging = false;
    var panoStartX = 0;
    var panoStartY = 0;
    var panoStartOffset = 0;
    var panoTouchId = null;
    var metaNarrowMq = window.matchMedia('(max-width: 991.98px)');
    var syncingHistory = false;

    var swipeTracking = false;
    var swipeStartX = 0;
    var swipeStartY = 0;
    var swipeAxis = null;
    var ignoreFrameClick = false;

    document.body.classList.add('vp-viewer-open');

    function esc(text) {
        var d = document.createElement('div');
        d.textContent = text == null ? '' : String(text);
        return d.innerHTML;
    }

    function fact(label, value) {
        if (!value) {
            return '';
        }
        return '<dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd>';
    }

    function factDateTime(exif) {
        exif = exif || {};
        var date = exif.date || '';
        var time = exif.time || '';
        if (!date && !time) {
            return '';
        }
        var label = i18n.date || 'Dátum';
        var value;
        if (date && time) {
            value =
                '<span class="vp-exif-date">' + esc(date) + '</span>' +
                '<span class="vp-exif-time">' + esc(time) + '</span>';
        } else {
            value = esc(date || time);
        }
        return '<dt>' + esc(label) + '</dt><dd class="vp-exif-datetime">' + value + '</dd>';
    }

    function photoId(photo) {
        if (!photo) {
            return null;
        }
        return photo.uuid || photo.id || null;
    }

    function photoPathForId(id) {
        if (!id) {
            return null;
        }
        var lang = config.lang || 'hu';
        return '/' + lang + '/foto/' + id;
    }

    function photoShareUrl(photo) {
        if (!photo) {
            return config.galleryBasePath || config.returnUrl || '/';
        }
        if (photo.url && !/^https?:\/\//i.test(photo.url)) {
            return photo.url;
        }
        var id = photoId(photo);
        var path = photoPathForId(id);
        if (path) {
            return path;
        }
        if (photo.url) {
            return photo.url;
        }
        return config.galleryBasePath || config.returnUrl || '/';
    }

    function parsePhotoIdFromPath() {
        var match = window.location.pathname.match(/\/foto\/([0-9a-fA-F-]{36})\/?$/);
        return match ? match[1] : null;
    }

    function indexByPhotoId(id) {
        if (!id) {
            return -1;
        }
        for (var i = 0; i < photos.length; i++) {
            if (photoId(photos[i]) === id) {
                return i;
            }
        }
        return -1;
    }

    function setBrowserPhotoUrl(photo, replace) {
        if (syncingHistory || config.syncBrowserUrl === false) {
            return;
        }
        if (!window.history || !window.history.pushState) {
            return;
        }
        var url = photo ? photoShareUrl(photo) : (config.galleryBasePath || config.returnUrl || '/');
        var state = { photoId: photoId(photo) };
        if (replace) {
            window.history.replaceState(state, '', url);
        } else {
            window.history.pushState(state, '', url);
        }
    }

    function facebookHref(photo) {
        var path = photoShareUrl(photo);
        var absolute = /^https?:\/\//i.test(path) ? path : (window.location.origin + path);
        return 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(absolute);
    }

    function isPanorama(photo) {
        if (photo.is_panorama || photo.panorama) {
            return true;
        }
        var axis = (photo.pano_axis || photo.pano || '').toString().toLowerCase();
        return axis === 'x' || axis === 'y' || axis === 'h' || axis === 'v' || axis === 'horizontal' || axis === 'vertical';
    }

    function panoAxisOverride(photo) {
        var raw = (photo.pano_axis || photo.pano || 'auto').toString().toLowerCase();
        if (raw === 'h' || raw === 'horizontal' || raw === 'x') {
            return 'x';
        }
        if (raw === 'v' || raw === 'vertical' || raw === 'y') {
            return 'y';
        }
        return 'auto';
    }

    function wrapPhotoIndex(i) {
        var n = photos.length;
        if (n <= 0) {
            return 0;
        }
        if (n === 1) {
            return 0;
        }
        return ((i % n) + n) % n;
    }

    function canCyclePhotos() {
        return photos.length > 1;
    }

    function goPrevPhoto() {
        if (!canCyclePhotos()) {
            return;
        }
        show(index - 1);
    }

    function goNextPhoto() {
        if (!canCyclePhotos()) {
            return;
        }
        show(index + 1);
    }

    function currentPhoto() {
        return photos[wrapPhotoIndex(index)];
    }

    function fitPhoto() {
        var el = els.img;
        var box = els.window || els.frame;
        if (!el || !box || !el.naturalWidth) {
            return;
        }
        var media = els.media;
        var borderW = parseFloat(getComputedStyle(box).borderTopWidth) || 0;
        var border = borderW * 2;
        var maxW = Math.max(1, box.clientWidth - border);
        var maxH = Math.max(1, box.clientHeight - border);
        var ratio = el.naturalWidth / el.naturalHeight;
        var w = maxW;
        var h = w / ratio;
        if (h > maxH) {
            h = maxH;
            w = h * ratio;
        }
        w = Math.floor(w);
        h = Math.floor(h);
        el.style.width = w + 'px';
        el.style.height = h + 'px';
        el.style.maxWidth = 'none';
        el.style.maxHeight = 'none';
        if (els.shield) {
            els.shield.style.width = w + 'px';
            els.shield.style.height = h + 'px';
        }
        if (media) {
            media.style.width = w + 'px';
            media.style.height = h + 'px';
        }
    }

    function resetPhotoSizes() {
        if (!els.img) {
            return;
        }
        els.img.style.width = '';
        els.img.style.height = '';
        els.img.style.maxWidth = '';
        els.img.style.maxHeight = '';
        if (els.shield) {
            els.shield.style.width = '';
            els.shield.style.height = '';
        }
        if (els.media) {
            els.media.style.width = '';
            els.media.style.height = '';
        }
    }

    function applyPanoTransform() {
        if (!els.panoTrack) {
            return;
        }
        if (panoAxis === 'y') {
            els.panoTrack.style.transform = 'translate3d(' + panoCross + 'px, ' + panoOffset + 'px, 0)';
            return;
        }
        els.panoTrack.style.transform = 'translate3d(' + panoOffset + 'px, ' + panoCross + 'px, 0)';
    }

    function setPanoOffset(value) {
        panoOffset = Math.min(0, Math.max(panoMin, value));
        applyPanoTransform();
    }

    function panoDragDelta(cx, cy) {
        return panoAxis === 'y' ? (cy - panoStartY) : (cx - panoStartX);
    }

    function updatePanoHint(photo) {
        if (!els.panoHint) {
            return;
        }
        if (!panoExplore) {
            els.panoHint.textContent = i18n.panoOverviewClick || 'Kattints a teljes méretű nézethez';
            els.panoHint.classList.add('is-overview');
            return;
        }
        els.panoHint.classList.remove('is-overview');
        if (panoAxis === 'y') {
            els.panoHint.textContent = i18n.panoHintVertical || 'húzd felfelé-lefelé · egérkerék · nyilak';
        } else {
            els.panoHint.textContent = i18n.panoHintHorizontal || 'húzd oldalra · egérkerék · nyilak';
        }
    }

    function layoutPanoExplore(photo) {
        var img = els.panoImg;
        var viewport = els.panoViewport;
        if (!img || !viewport || !img.naturalWidth) {
            return;
        }
        var vh = viewport.clientHeight;
        var vw = viewport.clientWidth;
        var nw = img.naturalWidth;
        var nh = img.naturalHeight;
        var override = panoAxisOverride(photo);
        var imageAspect = nw / nh;
        var viewportAspect = vw / vh;
        var w;
        var h;
        var scale;

        if (override === 'y') {
            panoAxis = 'y';
            scale = vw / nw;
            w = vw;
            h = Math.round(nh * scale);
            panoCross = 0;
            panoMin = Math.min(0, vh - h);
        } else if (override === 'x') {
            panoAxis = 'x';
            scale = vh / nh;
            w = Math.round(nw * scale);
            h = vh;
            panoCross = 0;
            panoMin = Math.min(0, vw - w);
        } else if (imageAspect >= viewportAspect) {
            panoAxis = 'x';
            scale = vh / nh;
            w = Math.round(nw * scale);
            h = vh;
            panoCross = 0;
            panoMin = Math.min(0, vw - w);
        } else {
            panoAxis = 'y';
            scale = vw / nw;
            w = vw;
            h = Math.round(nh * scale);
            panoCross = 0;
            panoMin = Math.min(0, vh - h);
        }

        img.style.width = w + 'px';
        img.style.height = h + 'px';
        if (els.panoShield) {
            els.panoShield.style.width = w + 'px';
            els.panoShield.style.height = h + 'px';
        }
        els.panoTrack.style.width = w + 'px';
        els.panoTrack.style.height = h + 'px';
        setPanoOffset(panoOffset);
        updatePanoHint(photo);
    }

    function layoutPanoOverview(photo) {
        var img = els.panoImg;
        var viewport = els.panoViewport;
        if (!img || !viewport || !img.naturalWidth) {
            return;
        }
        var vh = viewport.clientHeight;
        var vw = viewport.clientWidth;
        var nw = img.naturalWidth;
        var nh = img.naturalHeight;
        var ratio = nw / nh;
        var w = vw;
        var h = w / ratio;
        if (h > vh) {
            h = vh;
            w = h * ratio;
        }
        w = Math.floor(w);
        h = Math.floor(h);
        panoAxis = 'x';
        panoMin = 0;
        panoOffset = 0;
        panoCross = Math.round((vh - h) / 2);
        var crossX = Math.round((vw - w) / 2);
        img.style.width = w + 'px';
        img.style.height = h + 'px';
        if (els.panoShield) {
            els.panoShield.style.width = w + 'px';
            els.panoShield.style.height = h + 'px';
        }
        els.panoTrack.style.width = w + 'px';
        els.panoTrack.style.height = h + 'px';
        els.panoTrack.style.transform = 'translate3d(' + crossX + 'px, ' + panoCross + 'px, 0)';
        updatePanoHint(photo);
    }

    function layoutPano(photo) {
        if (panoExplore) {
            layoutPanoExplore(photo);
        } else {
            layoutPanoOverview(photo);
        }
        if (els.panoViewport) {
            els.panoViewport.classList.toggle('is-explore', panoExplore);
        }
    }

    function togglePanoMode(photo) {
        panoExplore = !panoExplore;
        panoOffset = 0;
        layoutPano(photo);
        if (panoExplore) {
            setPanoOffset(0);
        }
    }

    function renderMeta(photo) {
        var exif = photo.exif || {};
        els.title.textContent = photo.title || '';
        if (els.desc) {
            els.desc.textContent = photo.description || '';
        }
        els.count.textContent = (index + 1) + ' / ' + photos.length;
        els.facts.innerHTML =
            fact(i18n.id || 'Azonosító', photo.original_name || photo.filename || '') +
            fact(i18n.location || 'Helyszín', photo.location) +
            fact(i18n.camera || 'Gép', exif.camera) +
            fact(i18n.lens || 'Objektív', exif.lens) +
            fact(i18n.shutter || 'Záridő', exif.exposure || exif.shutter) +
            fact(i18n.aperture || 'Rekesz', exif.aperture) +
            fact(i18n.iso || 'ISO', exif.iso) +
            fact(i18n.focal || 'Fókusz', exif.focal) +
            factDateTime(exif) +
            fact(i18n.resolution || 'Felbontás', exif.dimensions || exif.resolution) +
            fact(i18n.filesize || 'Fájlméret', photo.filesize || exif.filesize);

        var tags = (photo.tags || []).map(function (tag) {
            return '<span class="vp-viewer-tag">' + esc(tag) + '</span>';
        }).join('');
        els.tags.innerHTML = tags;

        if (els.fb) {
            els.fb.href = facebookHref(photo);
            els.fb.removeAttribute('aria-disabled');
        }
    }

    function showMode(photo) {
        var pano = isPanorama(photo);
        if (els.frame) {
            els.frame.hidden = pano;
        }
        if (els.panoBlock) {
            els.panoBlock.hidden = !pano;
        }
        return pano;
    }

    function updatePhotoNav() {
        var multi = canCyclePhotos();
        if (els.prev) {
            els.prev.hidden = !multi;
        }
        if (els.next) {
            els.next.hidden = !multi;
        }
    }

    function show(i, options) {
        options = options || {};
        if (!photos.length) {
            return;
        }
        index = wrapPhotoIndex(i);
        var photo = currentPhoto();
        panoExplore = false;
        panoOffset = 0;
        renderMeta(photo);
        var pano = showMode(photo);

        if (pano) {
            els.panoImg.onload = function () {
                layoutPano(photo);
            };
            els.panoImg.src = photo.src || '';
            els.panoImg.alt = photo.title || '';
            if (els.panoShield) {
                els.panoShield.src = photo.shield || '';
            }
            if (els.panoImg.complete && els.panoImg.naturalWidth) {
                layoutPano(photo);
            }
        } else {
            els.img.onload = function () {
                fitPhoto();
            };
            els.img.src = photo.src || '';
            els.img.alt = photo.title || '';
            if (els.shield) {
                els.shield.src = photo.shield || '';
            }
            resetPhotoSizes();
            if (els.img.complete && els.img.naturalWidth) {
                fitPhoto();
            }
        }

        if (config.updateTitle && photo.title) {
            document.title = photo.title + (config.titleSuffix ? ' – ' + config.titleSuffix : '');
        }
        if (!options.skipUrl) {
            setBrowserPhotoUrl(photo, !!options.replaceUrl);
        }
        updatePhotoNav();
    }

    function isNarrowMeta() {
        return metaNarrowMq.matches;
    }

    function updateMetaToggleIcon(collapsed) {
        if (!els.metaToggle) {
            return;
        }
        var icon = els.metaToggle.querySelector('[data-vp-meta-toggle-icon]');
        if (!icon) {
            return;
        }
        icon.classList.remove('fa-chevron-left', 'fa-chevron-right', 'fa-chevron-up', 'fa-chevron-down');
        if (isNarrowMeta()) {
            icon.classList.add(collapsed ? 'fa-chevron-up' : 'fa-chevron-down');
        } else {
            icon.classList.add(collapsed ? 'fa-chevron-left' : 'fa-chevron-right');
        }
    }

    function closeViewer() {
        var url = config.returnUrl;
        if (url) {
            window.location.href = url;
            return;
        }
        if (window.history.length > 1) {
            window.history.back();
            return;
        }
        window.location.href = '/';
    }

    function onResize() {
        var photo = currentPhoto();
        if (isPanorama(photo)) {
            layoutPano(photo);
        } else {
            fitPhoto();
        }
    }

    els.close.addEventListener('click', function (e) {
        e.stopPropagation();
        closeViewer();
    });

    els.prev.addEventListener('click', function (e) {
        e.stopPropagation();
        goPrevPhoto();
    });

    els.next.addEventListener('click', function (e) {
        e.stopPropagation();
        goNextPhoto();
    });

    if (els.metaToggle) {
        els.metaToggle.addEventListener('click', function (e) {
            e.stopPropagation();
            var collapsed = root.classList.toggle('is-meta-collapsed');
            els.metaToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
            updateMetaToggleIcon(collapsed);
            els.metaToggle.setAttribute(
                'aria-label',
                collapsed ? (i18n.metaExpand || 'Adatok panel megnyitása') : (i18n.metaCollapse || 'Adatok panel összecsukása')
            );
            requestAnimationFrame(onResize);
        });
    }

    if (els.fb) {
        els.fb.addEventListener('click', function (e) {
            e.stopPropagation();
        });
    }

    function tryAdvanceToNextPhoto() {
        if (ignoreFrameClick) {
            ignoreFrameClick = false;
            return;
        }
        if (isPanorama(currentPhoto())) {
            return;
        }
        goNextPhoto();
    }

    if (els.media) {
        els.media.addEventListener('click', function (e) {
            e.stopPropagation();
            tryAdvanceToNextPhoto();
        });
    }

    if (els.frame) {
        els.frame.addEventListener('click', function () {
            tryAdvanceToNextPhoto();
        });
    }

    if (els.panoViewport) {
        els.panoViewport.addEventListener('click', function () {
            if (ignoreFrameClick) {
                ignoreFrameClick = false;
                return;
            }
            if (!panoExplore) {
                togglePanoMode(currentPhoto());
                return;
            }
        });

        els.panoViewport.addEventListener('mousedown', function (e) {
            if (!panoExplore || e.button !== 0) {
                return;
            }
            panoDragging = true;
            panoStartX = e.clientX;
            panoStartY = e.clientY;
            panoStartOffset = panoOffset;
            els.panoViewport.classList.add('is-dragging');
            e.preventDefault();
        });

        document.addEventListener('mousemove', function (e) {
            if (!panoDragging) {
                return;
            }
            setPanoOffset(panoStartOffset + panoDragDelta(e.clientX, e.clientY));
        });

        document.addEventListener('mouseup', function () {
            if (!panoDragging) {
                return;
            }
            panoDragging = false;
            els.panoViewport.classList.remove('is-dragging');
        });

        els.panoViewport.addEventListener('wheel', function (e) {
            if (!panoExplore) {
                return;
            }
            e.preventDefault();
            var delta = e.deltaY || e.deltaX;
            setPanoOffset(panoOffset - delta);
        }, { passive: false });

        els.panoViewport.addEventListener('touchstart', function (e) {
            if (e.changedTouches.length !== 1) {
                return;
            }
            panoTouchId = e.changedTouches[0].identifier;
            if (panoExplore) {
                panoDragging = true;
                panoStartX = e.changedTouches[0].clientX;
                panoStartY = e.changedTouches[0].clientY;
                panoStartOffset = panoOffset;
                els.panoViewport.classList.add('is-dragging');
            } else {
                swipeTracking = true;
                swipeAxis = null;
                swipeStartX = e.changedTouches[0].clientX;
                swipeStartY = e.changedTouches[0].clientY;
            }
        }, { passive: true });

        els.panoViewport.addEventListener('touchmove', function (e) {
            if (panoExplore && panoDragging) {
                var touch = null;
                for (var t = 0; t < e.changedTouches.length; t++) {
                    if (e.changedTouches[t].identifier === panoTouchId) {
                        touch = e.changedTouches[t];
                        break;
                    }
                }
                if (!touch) {
                    return;
                }
                e.preventDefault();
                setPanoOffset(panoStartOffset + panoDragDelta(touch.clientX, touch.clientY));
            }
        }, { passive: false });

        els.panoViewport.addEventListener('touchend', function (e) {
            panoDragging = false;
            panoTouchId = null;
            els.panoViewport.classList.remove('is-dragging');
        }, { passive: true });
    }

    if (els.stage) {
        els.stage.addEventListener('touchstart', function (e) {
            if (isPanorama(currentPhoto()) || e.touches.length !== 1) {
                return;
            }
            swipeTracking = true;
            swipeAxis = null;
            swipeStartX = e.touches[0].clientX;
            swipeStartY = e.touches[0].clientY;
        }, { passive: true });

        els.stage.addEventListener('touchmove', function (e) {
            if (!swipeTracking || isPanorama(currentPhoto())) {
                return;
            }
            var dx = e.touches[0].clientX - swipeStartX;
            var dy = e.touches[0].clientY - swipeStartY;
            if (swipeAxis === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
                swipeAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
            }
            if (swipeAxis === 'x') {
                e.preventDefault();
            }
        }, { passive: false });

        els.stage.addEventListener('touchend', function (e) {
            if (!swipeTracking || isPanorama(currentPhoto())) {
                return;
            }
            swipeTracking = false;
            if (swipeAxis !== 'x') {
                swipeAxis = null;
                return;
            }
            var dx = e.changedTouches[0].clientX - swipeStartX;
            swipeAxis = null;
            if (Math.abs(dx) < 40) {
                return;
            }
            ignoreFrameClick = true;
            if (dx > 0) {
                goPrevPhoto();
            } else {
                goNextPhoto();
            }
        }, { passive: true });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeViewer();
        } else if (e.key === 'ArrowLeft') {
            if (isPanorama(currentPhoto()) && panoExplore && panoAxis === 'x' && !e.shiftKey) {
                setPanoOffset(panoOffset + Math.round(els.panoViewport.clientWidth * 0.12));
            } else if (e.shiftKey || !panoExplore || !isPanorama(currentPhoto())) {
                goPrevPhoto();
            }
        } else if (e.key === 'ArrowRight') {
            if (isPanorama(currentPhoto()) && panoExplore && panoAxis === 'x' && !e.shiftKey) {
                setPanoOffset(panoOffset - Math.round(els.panoViewport.clientWidth * 0.12));
            } else if (e.shiftKey || !panoExplore || !isPanorama(currentPhoto())) {
                goNextPhoto();
            }
        } else if (e.key === 'ArrowUp' && isPanorama(currentPhoto()) && panoExplore && panoAxis === 'y') {
            setPanoOffset(panoOffset + Math.round(els.panoViewport.clientHeight * 0.12));
        } else if (e.key === 'ArrowDown' && isPanorama(currentPhoto()) && panoExplore && panoAxis === 'y') {
            setPanoOffset(panoOffset - Math.round(els.panoViewport.clientHeight * 0.12));
        }
    });

    function onMetaLayoutChange() {
        updateMetaToggleIcon(root.classList.contains('is-meta-collapsed'));
        requestAnimationFrame(onResize);
    }

    window.addEventListener('resize', onResize);
    if (metaNarrowMq.addEventListener) {
        metaNarrowMq.addEventListener('change', onMetaLayoutChange);
    } else if (metaNarrowMq.addListener) {
        metaNarrowMq.addListener(onMetaLayoutChange);
    }

    if (config.openPhotoId) {
        var openPos = indexByPhotoId(config.openPhotoId);
        if (openPos >= 0) {
            index = openPos;
        }
    }

    index = Math.max(0, Math.min(index, photos.length - 1));
    show(index, { replaceUrl: true });
    updateMetaToggleIcon(root.classList.contains('is-meta-collapsed'));
    requestAnimationFrame(onResize);

    window.addEventListener('popstate', function (e) {
        if (config.syncBrowserUrl === false) {
            return;
        }
        syncingHistory = true;
        var state = e.state || {};
        var id = state.photoId || parsePhotoIdFromPath();
        if (id) {
            var pos = indexByPhotoId(id);
            if (pos >= 0) {
                show(pos, { skipUrl: true });
            }
        } else if (config.embedded) {
            closeViewer();
        } else {
            var back = config.galleryBasePath || config.returnUrl;
            if (back) {
                window.location.href = back;
            }
        }
        syncingHistory = false;
    });
})();