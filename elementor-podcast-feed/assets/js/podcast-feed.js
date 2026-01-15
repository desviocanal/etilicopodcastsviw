jQuery(document).ready(function ($) {

    class PodcastFeed {
        constructor($container) {
            this.$container = $container;
            this.rssUrl = $container.data('rss');
            this.initialCount = parseInt($container.data('initial')) || 8;
            this.loadMoreCount = parseInt($container.data('loadmore')) || 4;
            this.autoUpdate = $container.data('autoupdate') === 'yes';
            this.btnText = $container.data('btn-text') || 'Ouvir Episódio';

            this.episodes = [];
            this.displayedCount = 0;
            this.knownIds = new Set();
            this.updateInterval = null;

            this.$grid = $container.find('.podcast-grid');
            this.$loadMoreBtn = $container.find('.load-more-btn');
            this.$statusIndicator = $container.find('.status-indicator');
            this.$statusText = $container.find('.status-text');

            this.init();
        }

        async init() {
            this.updateStatus('buscando', 'Carregando episódios...');
            await this.fetchEpisodes();

            this.renderInitial();

            // Events
            this.$loadMoreBtn.on('click', () => this.loadMore());

            // Auto Update
            if (this.autoUpdate) {
                this.updateStatus('ativo', 'Atualização automática ativa');
                this.updateInterval = setInterval(() => this.checkForUpdates(), 60000);
            }

            // Notifications
            if ('Notification' in window) {
                Notification.requestPermission();
            }
        }

        updateStatus(type, text) {
            this.$statusText.text(text);
            this.$statusIndicator.removeClass('active error warning').addClass(type === 'ativo' ? 'active' : type === 'error' ? 'error' : '');
        }

        async fetchEpisodes() {
            const proxies = [
                'https://api.allorigins.win/get?url=',
                'https://api.codetabs.com/v1/proxy?quest='
            ];

            let xmlString = null;

            for (const proxy of proxies) {
                try {
                    const response = await fetch(proxy + encodeURIComponent(this.rssUrl));
                    if (!response.ok) continue;

                    const data = await response.json(); // allorigins returns json
                    xmlString = data.contents || data; // codetabs returns text directly usually, but logic depends

                    if (typeof data !== 'string' && data.contents) xmlString = data.contents;
                    else if (typeof data === 'string') xmlString = data;

                    if (xmlString && xmlString.includes('<rss')) break;
                } catch (e) {
                    console.error('Proxy failed', e);
                }
            }

            if (!xmlString) {
                // Fallback / Error
                this.updateStatus('error', 'Erro ao carregar RSS.');
                return;
            }

            this.parseRSS(xmlString);
        }

        parseRSS(xmlString) {
            const parser = new DOMParser();
            const xml = parser.parseFromString(xmlString, "text/xml");
            const items = xml.querySelectorAll('item');

            // Default Podcast Image
            const channelImg = xml.querySelector('channel > image > url')?.textContent || '';

            this.episodes = Array.from(items).map(item => {
                const guid = item.querySelector('guid')?.textContent || item.querySelector('link')?.textContent;

                // Try to find image
                let img = channelImg;
                const itunesImg = item.querySelector('itunes\\:image, image')?.getAttribute('href');
                if (itunesImg) img = itunesImg;

                // Fallback to placeholder if empty
                if (!img) img = '/logo.jpg'; // Assuming local asset or external

                return {
                    id: guid,
                    title: item.querySelector('title')?.textContent || 'Sem Título',
                    description: (item.querySelector('description')?.textContent || '').replace(/<[^>]*>/g, '').substring(0, 150) + '...',
                    pubDate: item.querySelector('pubDate')?.textContent,
                    image: img,
                    audio: item.querySelector('enclosure')?.getAttribute('url')
                };
            });
        }

        renderInitial() {
            this.$grid.empty();
            this.displayedCount = 0;
            this.loadMore(this.initialCount);

            // Mark known IDs
            this.episodes.forEach(ep => this.knownIds.add(ep.id));
        }

        loadMore(count = null) {
            const toAdd = count || this.loadMoreCount;
            const fragment = document.createDocumentFragment();

            const nextBatch = this.episodes.slice(this.displayedCount, this.displayedCount + toAdd);

            if (nextBatch.length === 0) {
                this.$loadMoreBtn.hide();
                return;
            }

            nextBatch.forEach(ep => {
                const $card = this.createCard(ep);
                fragment.appendChild($card);
            });

            this.$grid.append(fragment);
            this.displayedCount += nextBatch.length;

            if (this.displayedCount >= this.episodes.length) {
                this.$loadMoreBtn.hide();
            }
        }

        createCard(ep) {
            const div = document.createElement('div');
            div.className = 'podcast-card fade-in';
            div.innerHTML = `
                <div class="podcast-image">
                    <img src="${ep.image}" alt="${ep.title}" loading="lazy">
                </div>
                <div class="podcast-content">
                    <h3 class="podcast-title">${ep.title}</h3>
                    <p class="podcast-meta">${new Date(ep.pubDate).toLocaleDateString()}</p>
                    <p class="podcast-description">${ep.description}</p>
                    <a href="${ep.audio}" class="podcast-btn" target="_blank">${this.btnText}</a>
                </div>
            `;
            return div;
        }

        async checkForUpdates() {
            const oldIds = new Set(this.knownIds);
            await this.fetchEpisodes();

            const newEpisodes = this.episodes.filter(ep => !oldIds.has(ep.id));

            if (newEpisodes.length > 0) {
                newEpisodes.forEach(ep => {
                    this.knownIds.add(ep.id);
                    // Prepend to grid
                    const $card = this.createCard(ep);
                    $(this.$grid).prepend($card);

                    // Notification
                    if (Notification.permission === 'granted') {
                        new Notification('Novo Episódio: ' + ep.title);
                    }
                });

                this.updateStatus('ativo', `${newEpisodes.length} novos episódios encontrados!`);
            }
        }
    }

    // Init Widget on Elementor Frontend Load
    $(window).on('elementor/frontend/init', function () {
        elementorFrontend.hooks.addAction('frontend/element_ready/podcast_feed.default', function ($scope) {
            new PodcastFeed($scope.find('.podcast-feed-container'));
        });
    });

});
