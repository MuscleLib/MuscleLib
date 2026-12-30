let searchTimeoutId;
let searchController;
let currentSearchQuery = '';
const searchPageSize = 50;

function buildSearchUrl(query, page) {
    const language = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'pt';
    const filters = typeof getActiveFilters === 'function' ? getActiveFilters() : {};
    const params = Object.entries({ lang: language, query, page, limit: searchPageSize, ...filters })
        .filter(([, value]) => value !== '')
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`);
    return `${apiBaseUrl}/api/exercises/search?${params.join('&')}`;
}

async function searchExercises(query, page = 0) {
    const controller = new AbortController();
    try {
        if (searchController) {
            searchController.abort();
        }

        searchController = controller;
        document.dispatchEvent(new CustomEvent('searchStarted'));
        const response = await fetch(buildSearchUrl(query, page), {
            signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        if (!response.ok) {
            throw new Error(`Erro na API: ${response.statusText}`);
        }

        const data = await response.json();
        if (controller.signal.aborted) return;

        // A search without matches returns only a message.
        const exercises = data.exercises || [];
        document.dispatchEvent(new CustomEvent('searchResults', {
            detail: {
                exercises,
                page,
                total: data.total ?? exercises.length,
                loadMore: () => searchExercises(query, page + 1),
            },
        }));
    } catch (error) {
        if (error.name === 'AbortError' || controller.signal.aborted) {
            return;
        }

        console.error('Erro ao buscar exercicios:', error);
        document.dispatchEvent(new CustomEvent('searchError', { detail: { retry: () => searchExercises(query, page) } }));
    } finally {
        if (searchController === controller) searchController = null;
    }
}

// Runs the current search again, for example with other filters.
// Returns false when there is no search to repeat.
function repeatSearch() {
    if (!currentSearchQuery) return false;
    clearTimeout(searchTimeoutId);
    searchExercises(currentSearchQuery);
    return true;
}

function clearSearchResults() {
    document.dispatchEvent(new CustomEvent('clearSearchResults'));
}

function createSearchBar() {
    const searchPlaceholder = document.getElementById('search-placeholder');

    if (!searchPlaceholder) {
        console.error('Placeholder da barra de pesquisa nao encontrado!');
        return;
    }

    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-container';

    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    const getSearchPlaceholder = () => {
        const language = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'pt';
        return {
            pt: 'Pesquisar exercícios...',
            en: 'Search exercises...',
            es: 'Buscar ejercicios...',
        }[language] || 'Search exercises...';
    };

    searchInput.placeholder = getSearchPlaceholder();
    searchInput.className = 'search-input';

    const searchButton = document.createElement('button');
    searchButton.type = 'button';
    searchButton.className = 'search-icon';
    searchButton.setAttribute('aria-label', typeof getText === 'function' ? getText('searchAction') : 'Pesquisar');
    searchButton.setAttribute('data-i18n-aria-label', 'searchAction');
    searchButton.innerHTML = '<i class="fas fa-search" aria-hidden="true"></i>';

    searchContainer.appendChild(searchInput);
    searchContainer.appendChild(searchButton);
    searchPlaceholder.appendChild(searchContainer);

    const expandSearch = () => {
        searchPlaceholder.classList.add('is-search-expanded');
        searchContainer.classList.add('is-expanded');
        searchInput.focus();
    };

    const collapseSearch = () => {
        if (!searchInput.value.trim()) {
            searchPlaceholder.classList.remove('is-search-expanded');
            searchContainer.classList.remove('is-expanded');
        }
    };

    searchButton.addEventListener('click', expandSearch);
    searchInput.addEventListener('focus', expandSearch);
    searchInput.addEventListener('blur', collapseSearch);

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim().toLowerCase();

        currentSearchQuery = query;
        clearTimeout(searchTimeoutId);
        if (searchController) searchController.abort();
        document.dispatchEvent(new CustomEvent('searchStarted'));

        if (!query) {
            if (searchController) {
                searchController.abort();
            }

            clearSearchResults();
            return;
        }

        searchTimeoutId = window.setTimeout(() => {
            searchExercises(query);
        }, 250);
    });

    document.addEventListener('languageChanged', () => {
        clearTimeout(searchTimeoutId);
        if (searchController) searchController.abort();
        currentSearchQuery = '';
        searchInput.value = '';
        searchInput.placeholder = getSearchPlaceholder();
        collapseSearch();
    });
}

createSearchBar();
