(function() {
    'use strict';

    /*================================
    Preloader
    ==================================*/
    initPreloader();

    if (window.Chart?.instances) {
        // Keep canvas labels legible when the system or the saved mode changes.
        function applyChartTheme() {
            const dark = document.documentElement.dataset.legacyTheme === 'dark';
            const ink = dark ? '#b9c9de' : '#55647a';
            const line = dark ? '#36455a' : '#e3e8ef';
            Chart.defaults.color = ink;
            Chart.defaults.borderColor = line;
            for (const chart of Object.values(Chart.instances)) {
                const { plugins, scales } = chart.options;
                if (plugins?.legend?.labels) plugins.legend.labels.color = ink;
                for (const scale of Object.values(scales || {})) {
                    if (scale.ticks) scale.ticks.color = ink;
                    if (scale.grid) scale.grid.color = line;
                }
                chart.update('none');
            }
        }
        applyChartTheme();
        window.addEventListener('legacychange', applyChartTheme);
    }

    /*================================
    Sidebar collapsing
    ==================================*/
    initSidebar();

    /*================================
    Footer resizer
    ==================================*/
    initFooterResizer();

    /*================================
    Sidebar menu (MetisMenuJS)
    ==================================*/
    addNativeTools();
    initSidebarMenu();

    /*================================
    Sticky Header
    ==================================*/
    initStickyHeader();

    /*================================
    Bootstrap popovers
    ==================================*/
    initPopovers();

    /*================================
    Form validation
    ==================================*/
    initFormValidation();

    /*================================
    Login form focus states
    ==================================*/
    initFormFocus();

    /*================================
    Settings panel toggle
    ==================================*/
    initSettingsPanel();

    /*================================
    Testimonial Carousel (Swiper)
    ==================================*/
    initTestimonialCarousel();

    /*================================
    Fullscreen toggle
    ==================================*/
    initFullscreen();

    /*================================
    Function definitions
    ==================================*/

    function initPreloader() {
        var preloader = document.getElementById('preloader');
        if (!preloader) return;

        window.addEventListener('load', function() {
            setTimeout(function() {
                preloader.style.transition = 'opacity 0.5s';
                preloader.style.opacity = '0';
                setTimeout(function() {
                    preloader.remove();
                }, 500);
            }, 300);
        });
    }

    function initSidebar() {
        var pageContainer = document.querySelector('.page-container');
        var navBtn = document.querySelector('.nav-btn');
        var sidebar = document.querySelector('.sidebar-menu');
        if (!pageContainer) return;

        var compact = window.matchMedia('(max-width: 1364px)');
        compact.addEventListener('change', syncSidebar);
        syncSidebar();

        function syncSidebar() {
            pageContainer.classList.toggle('sbar_collapsed', compact.matches);
            updateSidebarAria();
        }

        if (navBtn) {
            navBtn.setAttribute('role', 'button');
            navBtn.setAttribute('aria-label', 'Toggle sidebar');
            if (navBtn.tagName !== 'BUTTON') {
                navBtn.tabIndex = 0;
                navBtn.addEventListener('keydown', function(event) {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        navBtn.click();
                    }
                });
            }

            document.addEventListener('keydown', function(event) {
                if (event.key === 'Escape' && compact.matches && !pageContainer.classList.contains('sbar_collapsed')) {
                    navBtn.click();
                    navBtn.focus();
                }
            });
            navBtn.addEventListener('click', function() {
                pageContainer.classList.toggle('sbar_collapsed');
                updateSidebarAria();
            });
        }

        function updateSidebarAria() {
            var collapsed = pageContainer.classList.contains('sbar_collapsed');
            if (navBtn) navBtn.setAttribute('aria-expanded', String(!collapsed));
            if (sidebar) {
                sidebar.setAttribute('aria-hidden', String(collapsed));
                sidebar.inert = collapsed;
            }
        }
    }

    function initFooterResizer() {
        var mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        function resize() {
            var height = (window.innerHeight > 0 ? window.innerHeight : screen.height) - 5;
            height -= 67;
            if (height < 1) height = 1;
            if (height > 67) {
                mainContent.style.minHeight = height + 'px';
            }
        }

        resize();
        window.addEventListener('resize', resize);
    }

    function initSidebarMenu() {
        var menu = document.getElementById('menu');
        if (!menu || typeof MetisMenu === 'undefined') return;
        new MetisMenu('#menu');
        menu.querySelectorAll('li.mm-active > a[aria-expanded]').forEach(link => {
            link.setAttribute('aria-expanded', 'true');
        });
    }

    function initStickyHeader() {
        var stickyHeader = document.getElementById('sticky-header');
        if (!stickyHeader) return;

        var ticking = false;
        window.addEventListener('scroll', function() {
            if (!ticking) {
                requestAnimationFrame(function() {
                    if (window.scrollY > 1) {
                        stickyHeader.classList.add('sticky-menu');
                    } else {
                        stickyHeader.classList.remove('sticky-menu');
                    }
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    function initPopovers() {
        var popoverTriggers = document.querySelectorAll('[data-bs-toggle="popover"]');
        popoverTriggers.forEach(function(el) {
            new bootstrap.Popover(el);
        });
    }

    function initFormValidation() {
        window.addEventListener('load', function() {
            var forms = document.querySelectorAll('.needs-validation');
            forms.forEach(function(form) {
                form.addEventListener('submit', function(event) {
                    if (!form.checkValidity()) {
                        event.preventDefault();
                        event.stopPropagation();
                    }
                    form.classList.add('was-validated');
                }, false);
            });
        }, false);
    }

    function initFormFocus() {
        var formInputs = document.querySelectorAll('.form-gp input');
        formInputs.forEach(function(input) {
            input.addEventListener('focus', function() {
                var parent = this.closest('.form-gp');
                if (parent) parent.classList.add('focused');
            });
            input.addEventListener('blur', function() {
                if (this.value.length === 0) {
                    var parent = this.closest('.form-gp');
                    if (parent) parent.classList.remove('focused');
                }
            });
        });
    }

    function initSettingsPanel() {
        var settingsBtn = document.querySelector('.settings-btn');
        var offsetClose = document.querySelector('.offset-close');
        var offsetArea = document.querySelector('.offset-area');
        if (!offsetArea) return;

        function updatePanelAria() {
            var open = offsetArea.classList.contains('show_hide');
            offsetArea.setAttribute('aria-hidden', String(!open));
            if (settingsBtn) settingsBtn.setAttribute('aria-expanded', String(open));
        }

        updatePanelAria();

        if (settingsBtn) {
            settingsBtn.setAttribute('role', 'button');
            settingsBtn.setAttribute('aria-label', 'Toggle settings panel');
            settingsBtn.addEventListener('click', function() {
                offsetArea.classList.toggle('show_hide');
                settingsBtn.classList.toggle('active');
                updatePanelAria();
            });
        }
        if (offsetClose) {
            offsetClose.addEventListener('click', function() {
                offsetArea.classList.toggle('show_hide');
                if (settingsBtn) settingsBtn.classList.toggle('active');
                updatePanelAria();
            });
        }
    }

    function initTestimonialCarousel() {
        var carouselEl = document.querySelector('.testimonial-carousel');
        if (!carouselEl || typeof Swiper === 'undefined') return;

        // Wrap existing slides in swiper-wrapper if not already done
        if (!carouselEl.querySelector('.swiper-wrapper')) {
            var children = Array.from(carouselEl.children);
            var wrapper = document.createElement('div');
            wrapper.className = 'swiper-wrapper';
            children.forEach(function(child) {
                child.classList.add('swiper-slide');
                wrapper.appendChild(child);
            });
            carouselEl.appendChild(wrapper);

            // Add pagination
            var pagination = document.createElement('div');
            pagination.className = 'swiper-pagination';
            carouselEl.appendChild(pagination);
        }

        new Swiper('.testimonial-carousel', {
            slidesPerView: 1,
            spaceBetween: 50,
            loop: true,
            autoplay: false,
            pagination: {
                el: '.swiper-pagination',
                clickable: true
            },
            breakpoints: {
                768: { slidesPerView: 2 },
                1360: { slidesPerView: 1 },
                1600: { slidesPerView: 2 }
            }
        });
    }

    /*================================
    Toast notifications
    ==================================*/
    initToast();

    /*================================
    Header search
    ==================================*/
    initSearch();

    /*================================
    Function definitions (continued)
    ==================================*/

    function initToast() {
        // Create toast container once
        var container = document.createElement('div');
        container.className = 'toast-container position-fixed top-0 end-0 p-3';
        container.style.zIndex = '1090';
        document.body.appendChild(container);

        // Expose globally: SRTdash.toast('message', 'success')
        window.SRTdash = window.SRTdash || {};
        window.SRTdash.toast = function(message, type) {
            type = type || 'primary';
            var icons = {
                success: 'fa-solid fa-check-circle',
                danger: 'fa-solid fa-exclamation-circle',
                warning: 'fa-solid fa-exclamation-triangle',
                info: 'fa-solid fa-info-circle',
                primary: 'fa-solid fa-bell'
            };
            var icon = icons[type] || icons.primary;

            var toast = document.createElement('div');
            toast.className = 'toast align-items-center text-bg-' + type + ' border-0';
            toast.setAttribute('role', 'alert');
            toast.setAttribute('aria-live', 'assertive');
            toast.setAttribute('aria-atomic', 'true');
            toast.innerHTML =
                '<div class="d-flex">' +
                    '<div class="toast-body"><i class="' + icon + ' me-2"></i></div>' +
                    '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>' +
                '</div>';
            toast.querySelector('.toast-body').append(message);
            container.appendChild(toast);
            var bsToast = new bootstrap.Toast(toast, { delay: 4000 });
            bsToast.show();
            toast.addEventListener('hidden.bs.toast', function() { toast.remove(); });
        };
    }

    // Local demo preferences. Keep interactions usable when storage is disabled.
    function readState(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch {
            return null;
        }
    }

    function saveState(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // The current page still reflects the selection.
        }
    }

    function watchState(key, render) {
        const sync = () => render(readState(key));
        window.addEventListener('storage', (event) => {
            if (!event.key || event.key === key) sync();
        });
        window.addEventListener('pageshow', (event) => {
            if (event.persisted) sync();
        });
        sync();
    }

    // Use a foreground with sufficient contrast even for custom pale accents.
    function applyAccent() {
        watchState('srtdash-desk-appearance-v1', (data) => {
            const root = document.documentElement;
            const color = data?.accent;
            if (typeof color !== 'string' || !/^#[a-f0-9]{6}$/i.test(color)) {
                root.removeAttribute('data-native-accent');
                root.style.removeProperty('--native-accent');
                root.style.removeProperty('--native-ink');
                return;
            }
            const [r, g, b] = color
                .slice(1)
                .match(/../g)
                .map((pair) => {
                    const n = parseInt(pair, 16) / 255;
                    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
                });
            const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            root.dataset.nativeAccent = color;
            root.style.setProperty('--native-accent', color);
            root.style.setProperty('--native-ink', brightness > 0.179 ? '#000' : '#fff');
        });
    }

    function trackNotifications(toggle, badge, entries, action) {
        if (!toggle || !badge || !action || !entries.length) return;
        const key = 'srtdash.notifications.v1';
        let read;
        function render() {
            const unread = entries.filter((entry) => !read.has(entry.dataset.notice)).length;
            badge.textContent = String(unread);
            badge.hidden = !unread;
            toggle.setAttribute('aria-label', 'Notifications, ' + unread + ' unread');
            action.textContent = unread ? 'Mark all read' : 'Mark all unread';
            entries.forEach((entry) => {
                const seen = read.has(entry.dataset.notice);
                entry.classList.toggle('notice-read', seen);
                entry.setAttribute(
                    'aria-label',
                    (seen ? 'Read. ' : 'Unread. ') + entry.textContent.trim().replace(/\s+/g, ' ')
                );
            });
        }
        function save() {
            saveState(key, [...read]);
            render();
        }
        watchState(key, (stored) => {
            read = new Set(Array.isArray(stored) ? stored : []);
            render();
        });
        entries.forEach((entry) =>
            entry.addEventListener('click', () => {
                read.add(entry.dataset.notice);
                save();
            })
        );
        action.addEventListener('click', (event) => {
            event.stopPropagation();
            if (entries.every((entry) => read.has(entry.dataset.notice))) read.clear();
            else entries.forEach((entry) => read.add(entry.dataset.notice));
            save();
        });
    }
    function addNativeTools() {
        const profile = document.querySelector('.user-dropdown');
        const tools = [
            ['customize', 'Dashboard builder'],
            ['theme', 'Theme customizer'],
            ['analyst', 'Market analyst'],
            ['projects', 'Projects'],
            ['sales', 'Sales'],
            ['automations', 'Automations'],
            ['team', 'Team'],
            ['billing', 'Billing'],
            ['usage', 'AI usage'],
            ['templates', 'Page templates'],
            ['api-adapters', 'API adapters'],
            ['focus', 'Market watchlist'],
            ['report', 'Reports']
        ];
        const navigation = document.querySelector('#menu, #nav_menu');
        const horizontal = navigation?.id === 'nav_menu';
        const selected = new URLSearchParams(location.search).get('tool');
        const group = document.createElement('li');
        const toggle = document.createElement('a');
        const links = document.createElement('ul');
        toggle.href = '#market-tools-menu';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-controls', 'market-tools-menu');
        const icon = document.createElement('i');
        icon.className = 'ti-layout-grid2';
        icon.setAttribute('aria-hidden', 'true');
        const label = document.createElement('span');
        label.textContent = 'Tools';
        toggle.append(icon, label);
        links.id = 'market-tools-menu';
        links.className = horizontal ? 'submenu' : 'collapse';
        group.append(toggle, links);
        for (const [key, title] of tools) {
            const row = document.createElement('li');
            const link = document.createElement('a');
            link.href = 'index.html?tool=' + key;
            link.textContent = title;
            row.append(link);
            links.append(row);
            if (selected === key && navigation) {
                navigation.querySelectorAll('li.active').forEach(item => item.classList.remove('active'));
                group.classList.add('active', 'mm-active');
                toggle.setAttribute('aria-expanded', 'true');
                row.classList.add('active');
                link.setAttribute('aria-current', 'page');
                document.querySelectorAll('.breadcrumbs-area .page-title, .breadcrumbs-area li:last-child span')
                    .forEach(heading => { heading.textContent = title; });
            }
            if (profile && (key === 'theme' || key === 'team')) {
                const item = link.cloneNode(true);
                item.className = 'dropdown-item';
                profile.querySelector('.dropdown-divider')?.before(item);
            }
        }
        navigation?.firstElementChild?.after(group);
        if (horizontal) {
            toggle.addEventListener('click', event => {
                event.preventDefault();
                links.querySelector('a').focus();
            });
            const mobile = document.querySelector('#mobile_menu');
            if (mobile) {
                const picker = document.createElement('select');
                picker.className = 'form-select my-2';
                picker.setAttribute('aria-label', 'Navigation');
                picker.add(new Option('Navigation', ''));
                for (const entry of navigation.querySelectorAll(':scope > li')) {
                    const name = entry.firstElementChild.textContent.trim();
                    const destinations = entry.querySelectorAll('a[href*=".html"]');
                    if (!destinations.length) continue;
                    const options = document.createElement('optgroup');
                    options.label = name;
                    for (const link of destinations) {
                        options.append(new Option(link.textContent.trim(), link.getAttribute('href')));
                    }
                    picker.append(options);
                }
                picker.onchange = () => { if (picker.value) location.assign(picker.value); };
                mobile.append(picker);
            }
        }
        const login = profile?.querySelector('.user-dropdown-logout[href="#"]');
        if (login) {
            login.href = 'login.html';
            login.textContent = 'Sign in demo';
        }
    }

    function updateHeaderMenu(selector, messages, label, url) {
        const menu = document.querySelector('.notification-area ' + selector);
        const toggle = menu?.previousElementSibling;
        const badge = toggle?.querySelector('span');
        const title = menu?.querySelector('.notify-title');
        const list = menu?.querySelector('.notify-list');
        if (!toggle || !badge || !list || !title) return;

        toggle.setAttribute('role', 'button');
        toggle.tabIndex = 0;
        toggle.setAttribute('aria-label', label);
        toggle.setAttribute('aria-expanded', 'false');
        toggle.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggle.click();
            }
        });
        const all = document.createElement('a');
        all.href = url;
        all.textContent = label === 'Notifications' ? 'Examples' : 'Open inbox';
        title.replaceChildren(label, all);
        const entries = messages.map(([id, label, description, href, icon]) => {
            const link = document.createElement('a');
            link.className = 'notify-item dropdown-item';
            link.dataset.notice = id;
            link.href = href;
            const thumb = document.createElement('div');
            thumb.className = 'notify-thumb';
            const glyph = document.createElement('i');
            glyph.className = icon;
            glyph.setAttribute('aria-hidden', 'true');
            thumb.append(glyph);
            const text = document.createElement('div');
            text.className = 'notify-text';
            const heading = document.createElement('p');
            heading.textContent = label;
            const detail = document.createElement('span');
            detail.textContent = description;
            text.append(heading, ' ', detail);
            link.append(thumb, text);
            return link;
        });
        list.replaceChildren(...entries);
        badge.textContent = String(entries.length);
        if (label === 'Notifications') {
            const mark = document.createElement('button');
            mark.type = 'button';
            mark.className = 'btn btn-sm btn-light ms-2';
            title.insertBefore(mark, all);
            trackNotifications(toggle, badge, entries, mark);
        }
    }


    // Preserve the page shortcuts and add up to three matching local records.
    function appendRecordSearch(input, list) {
      const clean = () => input.value.trim().toLowerCase();
      const query = clean();
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'dropdown-item text-wrap';
      action.dataset.recordSearch = '';
      action.textContent = ({
        es: 'Buscar registros y favoritos',
        ar: 'البحث في السجلات والمفضلة',
      })[document.documentElement.lang] || 'Search records and pins';
      action.onclick = () => {
        const value = input.value.trim();
        list.hidden = true;
        window.dashboardFlows.open(value);
      };
      list.prepend(action);
      if (query.length < 2) return;
      window.dashboardRecords(query).then((rows) => {
        if (!action.isConnected || clean() !== query) return;
        const matches = rows.filter((item) =>
          [item.title, item.detail, item.keywords].join(' ').toLowerCase().includes(query)
        );
        if (!matches.length) return;
        list.querySelector('[role="status"]')?.remove();
        const links = matches.slice(0, 3).map((item) => {
          const link = document.createElement('a');
          link.className = 'dropdown-item text-truncate';
          link.href = item.href;
          link.textContent = item.group + ' · ' + item.title;
          link.translate = false;
          return link;
        });
        action.after(...links);
      });
    }

    function initSearch() {
        const form = document.querySelector('.search-box form');
        const input = form?.querySelector('input');
        if (!input) return;
        const pages = new Map();
        document.querySelectorAll('#menu a[href], #nav_menu a[href]').forEach((link) => {
            const url = link.getAttribute('href');
            if (/^[a-z0-9_-]+\.html(?:\?tool=[a-z-]+)?$/i.test(url)) {
                pages.set(url, link);
            }
        });
        if (!pages.size) return;
        const results = document.createElement('div');
        results.className = 'market-search-results';
        results.hidden = true;
        form.append(results);
        input.setAttribute('aria-label', 'Search pages');
        input.autocomplete = 'off';
        function render() {
            const query = input.value.trim().toLowerCase();
            results.replaceChildren();
            results.hidden = !query;
            if (!query) return;
            for (const [url, source] of pages) {
                const label = source.textContent.trim();
                if (!label.toLowerCase().includes(query)) continue;
                const link = document.createElement('a');
                link.className = 'dropdown-item';
                link.href = url;
                link.textContent = label;
                results.append(link);
            }
            if (!results.childElementCount) {
                const empty = document.createElement('span');
                empty.setAttribute('role', 'status');
                empty.textContent = 'No matching pages';
                results.append(empty);
            }
            appendRecordSearch(input, results);
        }
        input.addEventListener('input', render);
        input.addEventListener('focus', render);
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            if (results.hidden) render();
            (results.querySelector('a') || results.querySelector('button'))?.click();
        });
        form.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                input.focus();
                results.hidden = true;
            } else if (event.key === 'ArrowDown') {
                event.preventDefault();
                if (event.target === input) {
                    render();
                    results.querySelector('button, a')?.focus();
                } else event.target.nextElementSibling?.focus();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                (event.target.previousElementSibling || input).focus();
            }
        });
        form.addEventListener('focusout', (event) => {
            if (!form.contains(event.relatedTarget)) results.hidden = true;
        });
    }

    window.SRTdash.readState = readState;
    window.SRTdash.watchState = watchState;
    window.SRTdash.saveState = saveState;
    applyAccent();
    updateHeaderMenu(
        '.bell-notify-box',
        [
            [
                'prices',
                'Market snapshot',
                'View gainers and decliners',
                'index.html#market',
                'ti-stats-up bg-primary'
            ],
            [
                'status',
                'Order review',
                'Filter the sample order history',
                'index.html#order-history',
                'ti-time bg-info'
            ],
            [
                'review',
                'Project review',
                'Check the next milestones',
                'index.html?tool=projects',
                'ti-check-box bg-success'
            ]
        ],
        'Notifications',
        'notifications.html'
    );
    updateHeaderMenu(
        '.nt-enveloper-box',
        [
            ['inbox', 'Team inbox', 'Read and reply to messages', 'email.html', 'ti-email bg-primary'],
            ['compose', 'Compose', 'Start a new message', 'email.html?compose=1', 'ti-pencil bg-info'],
            ['chat', 'Team chat', 'Continue a conversation', 'chat.html', 'ti-comments bg-success']
        ],
        'Messages',
        'email.html'
    );


    function initFullscreen() {
        var fsDocButton = document.getElementById('full-view');
        var fsExitDocButton = document.getElementById('full-view-exit');
        if (!fsDocButton) return;

        fsDocButton.addEventListener('click', function(e) {
            e.preventDefault();
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen();
            }
            document.body.classList.add('expanded');
        });

        if (fsExitDocButton) {
            fsExitDocButton.addEventListener('click', function(e) {
                e.preventDefault();
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                }
                document.body.classList.remove('expanded');
            });
        }
    }

})();

(function () {
    'use strict';
    // Read each template's own sample rows only when a record search needs them.
    // A template keeps scripts and images inert. No sample markup enters the page.
    const samples = new Map();
    function readSamples(file, parse) {
      if (!samples.has(file)) {
        const rows = fetch(file, { mode: 'same-origin' })
          .then(async (response) => {
            if (!response.ok) throw new Error('Sample data unavailable');
            const template = document.createElement('template');
            template.innerHTML = await response.text();
            return parse(template.content);
          })
          .catch(() => {
            samples.delete(file);
            return [];
          });
        samples.set(file, rows);
      }
      return samples.get(file);
    }

    function localRows(key) {
      try {
        const data = JSON.parse(localStorage.getItem(key));
        if (Array.isArray(data)) return data.filter((item) => item && typeof item.id === 'string');
      } catch {
        // When storage is disabled the original sample rows are still available.
      }
      return [];
    }

    const label = (en, es, ar) => ({ es, ar })[document.documentElement.lang] || en;
    const textOf = (root, selector) => root.querySelector(selector)?.textContent.trim() || '';

    function sampleMail(row, i) {
      const name = row.querySelector('.min-width-0 > .me-3').firstChild.textContent.trim();
      const subject = row.querySelector('.text-truncate > :first-child');
      return {
        id: 'sample' + i,
        sample: i,
        name,
        folder: 'inbox',
        address: name.toLowerCase().replace(/\s+/g, '.') + '@example.test',
        labels: ['label' + (i % 4)],
        subject: subject.textContent.trim(),
        body: textOf(row, '.text-truncate > :last-child').replace(/^[—–]\s*/, ''),
        date: textOf(row, 'small'),
        star: !!row.querySelector('.email-star')?.matches('.starred,.fa-solid,.bi-star-fill'),
        read: !row.matches('.unread') && !subject.matches('.fw-bold,strong'),
      };
    }
    window.SRTdash.sampleMail = sampleMail;

    function sampleInbox() {
      return readSamples('email.html', (root) =>
        Array.from(root.querySelectorAll('.email-item'), sampleMail)
      );
    }

    async function mailbox() {
      const messages = localRows('srtdash.mail.v1');
      if (messages.some((item) => item.sample === 0) && messages.some((item) => item.sample === 1)) {
        return messages;
      }
      const ids = new Set(messages.map((item) => item.id));
      const seeds = await sampleInbox();
      return [...messages, ...seeds.filter((item) => !ids.has(item.id))];
    }

    window.dashboardMessageHref = ({ kind, threadId, messageId }) => {
      const id = encodeURIComponent(messageId);
      if (kind === 'mail') return 'email.html?message=' + id;
      if (kind === 'chat') return 'chat.html?contact=' + encodeURIComponent(threadId) + '&chat=' + id;
      return null;
    };

    function mailResults(messages) {
      return messages
        .filter((mail) => ['inbox', 'sent', 'archive'].includes(mail.folder) && !mail.draft && mail.previous !== 'drafts')
        .map((mail) => ({
          group: label('Mail', 'Correo', 'البريد'),
          title: mail.subject || mail.name,
          detail: [mail.name, mail.body].filter(Boolean).join(' · ').slice(0, 120),
          keywords: [mail.address, mail.body].join(' '),
          href: window.dashboardMessageHref({ kind: 'mail', messageId: mail.id }),
        }));
    }

    function chatResult(threadId, messageId, title, detail) {
      return {
        group: label('Chat', 'Chat', 'الدردشة'),
        title, detail,
        href: window.dashboardMessageHref({ kind: 'chat', threadId, messageId }),
      };
    }

    function marketRows() {
      return readSamples('index.html', (root) =>
        Array.from(root.querySelectorAll('.market-status-table tr:has([data-trend]) .coin-name'), (cell) => {
          const row = cell.closest('tr');
          const name = cell.textContent.trim();
          return {
            title: name,
            detail: textOf(row, '.attachments'),
            href: 'index.html?asset=' + encodeURIComponent(name),
          };
        })
      );
    }

    async function conversations() {
      const { names = [], messages = [] } = await readSamples('chat.html', (root) => {
        const contacts = [...root.querySelectorAll('.chat-contact-item')];
        const names = contacts.map((contact) => textOf(contact, 'h6'));
        const messages = Array.from(root.querySelectorAll('.chat-messages .chat-bubble p'), (p, i) =>
          chatResult('0', 'sample' + i, p.textContent.trim(), names[0])
        );
        contacts.forEach((contact, i) => {
          if (i) messages.push(chatResult(String(i), 'sample0', textOf(contact, 'small'), names[i]));
        });
        return { names, messages };
      });
      const result = [...messages];
      const saved = window.SRTdash.readState('srtdash.chat');
      names.forEach((name, i) => {
        if (!Array.isArray(saved?.[i])) return;
        saved[i].forEach((item, index) => {
          if (typeof item?.text === 'string') {
            result.push(chatResult(String(i), item.id || 'sent' + index, item.text, name));
          }
        });
      });
      return result;
    }

    window.dashboardRecords = async () => {
      const [mail, assets, messages] = await Promise.all([mailbox(), marketRows(), conversations()]);
      const group = label('Assets', 'Activos', 'الأصول');
      return [...mailResults(mail), ...assets.map((item) => ({ ...item, group })), ...messages];
    };
})();
