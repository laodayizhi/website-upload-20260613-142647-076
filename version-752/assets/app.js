(function () {
    function $(selector, scope) {
        return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
    }

    function normalize(value) {
        return String(value || '').toLowerCase().trim();
    }

    function setupMenu() {
        var toggle = document.querySelector('[data-menu-toggle]');
        var menu = document.querySelector('[data-menu]');
        if (!toggle || !menu) {
            return;
        }
        toggle.addEventListener('click', function () {
            menu.classList.toggle('open');
        });
    }

    function setupHeaderSearch() {
        var button = document.querySelector('[data-search-toggle]');
        var panel = document.querySelector('[data-header-search]');
        if (!button || !panel) {
            return;
        }
        button.addEventListener('click', function () {
            panel.classList.toggle('open');
            var input = panel.querySelector('input');
            if (input) {
                input.focus();
            }
        });
    }

    function setupHero() {
        var hero = document.querySelector('[data-hero]');
        if (!hero) {
            return;
        }
        var slides = $('[data-hero-slide]', hero);
        var dots = $('[data-hero-dot]', hero);
        var prev = hero.querySelector('[data-hero-prev]');
        var next = hero.querySelector('[data-hero-next]');
        var index = 0;
        var timer;

        function show(nextIndex) {
            if (!slides.length) {
                return;
            }
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }

        function play() {
            clearInterval(timer);
            timer = setInterval(function () {
                show(index + 1);
            }, 5000);
        }

        if (prev) {
            prev.addEventListener('click', function () {
                show(index - 1);
                play();
            });
        }
        if (next) {
            next.addEventListener('click', function () {
                show(index + 1);
                play();
            });
        }
        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                show(i);
                play();
            });
        });
        show(0);
        play();
    }

    function setupFilters() {
        var cards = $('.movie-card, .rank-row');
        if (!cards.length) {
            return;
        }
        var inputs = $('[data-card-search]');
        var region = document.querySelector('[data-filter-region]');
        var type = document.querySelector('[data-filter-type]');
        var year = document.querySelector('[data-filter-year]');
        var category = document.querySelector('[data-filter-category]');

        function values() {
            var query = inputs.map(function (input) {
                return input.value;
            }).filter(Boolean).join(' ');
            return {
                query: normalize(query),
                region: region ? region.value : '',
                type: type ? type.value : '',
                year: year ? year.value : '',
                category: category ? category.value : ''
            };
        }

        function matchYear(cardYear, selected) {
            if (!selected) {
                return true;
            }
            var numeric = parseInt(cardYear || '0', 10);
            var selectedYear = parseInt(selected, 10);
            if (selectedYear === 2020) {
                return numeric >= 2020;
            }
            return numeric === selectedYear;
        }

        function apply() {
            var active = values();
            cards.forEach(function (card) {
                var haystack = normalize((card.dataset.title || '') + ' ' + (card.dataset.meta || ''));
                var keep = true;
                if (active.query && haystack.indexOf(active.query) === -1) {
                    keep = false;
                }
                if (active.region && (card.dataset.region || '').indexOf(active.region) === -1) {
                    keep = false;
                }
                if (active.type && (card.dataset.type || '').indexOf(active.type) === -1) {
                    keep = false;
                }
                if (active.category && card.dataset.category !== active.category) {
                    keep = false;
                }
                if (!matchYear(card.dataset.year, active.year)) {
                    keep = false;
                }
                card.classList.toggle('hidden', !keep);
            });
        }

        inputs.forEach(function (input) {
            input.addEventListener('input', apply);
        });
        [region, type, year, category].forEach(function (select) {
            if (select) {
                select.addEventListener('change', apply);
            }
        });
    }

    window.initMoviePlayer = function (streamUrl) {
        var video = document.getElementById('movie-video');
        var shell = document.querySelector('.player-shell');
        var overlay = document.querySelector('.play-overlay');
        if (!video || !streamUrl) {
            return;
        }

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = streamUrl;
        } else if (window.Hls && window.Hls.isSupported()) {
            var hls = new window.Hls({
                enableWorker: true,
                lowLatencyMode: true
            });
            hls.loadSource(streamUrl);
            hls.attachMedia(video);
        } else {
            video.src = streamUrl;
        }

        function play() {
            var promise = video.play();
            if (promise && typeof promise.catch === 'function') {
                promise.catch(function () {});
            }
        }

        if (overlay) {
            overlay.addEventListener('click', function () {
                play();
            });
        }

        video.addEventListener('play', function () {
            if (shell) {
                shell.classList.add('playing');
            }
        });

        video.addEventListener('pause', function () {
            if (shell) {
                shell.classList.remove('playing');
            }
        });
    };

    document.addEventListener('DOMContentLoaded', function () {
        setupMenu();
        setupHeaderSearch();
        setupHero();
        setupFilters();
    });
})();
