let currentPage = 0;
const exercisesPerPage = 50;
let loading = false;
let hasMoreExercises = true;
let isShowingSearchResults = false;
let renderedCardCount = 0;
let filterOptionsRequestId = 0;
let exerciseRequestId = 0;
const requestErrors = new Map();

const responseCache = new Map();
const CACHE_TTL = 10 * 60 * 1000;

async function cachedFetch(url) {
  const cached = responseCache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.response.clone();
  }
  try {
    const response = await fetch(url);
    if (response.ok) {
      const clone = response.clone();
      responseCache.set(url, { response: clone, timestamp: Date.now() });
    }
    return response;
  } catch (err) {
    if (cached) {
      return cached.response.clone();
    }
    throw err;
  }
}

const storedLanguage =
  typeof localStorage !== "undefined"
    ? localStorage.getItem("musclelib-language")
    : null;
let currentLanguage = ["pt", "en", "es"].includes(storedLanguage) ? storedLanguage : "pt";
const activeFilters = {
  primaryMuscles: "",
  secondaryMuscles: "",
  level: "",
  force: "",
  equipment: "",
  category: "",
};

const filterFields = Object.keys(activeFilters);

const uiText = {
  pt: {
    pageTitle: "Biblioteca de Exercícios",
    controlsKicker: "Biblioteca",
    controlsTitle: "Exercícios",
    languageLabel: "Idioma",
    searchAction: "Pesquisar",
    themeLabel: "Alternar tema",
    muscleLabel: "Músculo",
    secondaryMuscleLabel: "Músculo secundário",
    difficultyLabel: "Dificuldade",
    equipmentLabel: "Equipamento",
    categoryLabel: "Categoria",
    forceLabel: "Força",
    allMuscles: "Todos os músculos",
    allSecondaryMuscles: "Todos os secundários",
    allDifficulties: "Todas as dificuldades",
    allEquipment: "Todos os equipamentos",
    allCategories: "Todas as categorias",
    allForces: "Todas as forças",
    filterToggle: "Filtros",
    clearFilters: "Limpar filtros",
    loadingMore: "Carregando mais exercícios...",
    loadMore: "Carregar mais",
    searchCount: "{shown} de {total} exercícios",
    loadingOptions: "Carregando filtros...",
    noResults: "Nenhum exercício encontrado com estes filtros.",
    activeFilters: "Filtros ativos",
    level: "Nível",
    category: "Categoria",
    force: "Força",
    equipment: "Equipamento",
    primaryMuscles: "Músculo principal",
    secondaryMuscles: "Músculos secundários",
    none: "Nenhum",
    showInstructions: "Mostrar instruções",
    showAnimation: "Ver animação",
    showPhoto: "Ver foto",
    loadingAnimation: "Carregando...",
    animationError: "Tentar de novo",
    animationCredit: "Animação",
    searchOptions: "Buscar opções...",
    filterError: "Não foi possível carregar os filtros.",
    exerciseError: "Não foi possível carregar os exercícios. Os resultados anteriores foram mantidos.",
    searchError: "Não foi possível concluir a pesquisa. Tente novamente.",
    retry: "Tentar novamente",
  },
  en: {
    pageTitle: "Exercise Library",
    controlsKicker: "Library",
    controlsTitle: "Exercises",
    languageLabel: "Language",
    searchAction: "Search",
    themeLabel: "Toggle theme",
    muscleLabel: "Muscle",
    secondaryMuscleLabel: "Secondary muscle",
    difficultyLabel: "Difficulty",
    equipmentLabel: "Equipment",
    categoryLabel: "Category",
    forceLabel: "Force",
    allMuscles: "All muscles",
    allSecondaryMuscles: "All secondary muscles",
    allDifficulties: "All difficulties",
    allEquipment: "All equipment",
    allCategories: "All categories",
    allForces: "All forces",
    filterToggle: "Filters",
    clearFilters: "Clear filters",
    loadingMore: "Loading more exercises...",
    loadMore: "Load more",
    searchCount: "{shown} of {total} exercises",
    loadingOptions: "Loading filters...",
    noResults: "No exercises found with these filters.",
    activeFilters: "Active filters",
    level: "Level",
    category: "Category",
    force: "Force",
    equipment: "Equipment",
    primaryMuscles: "Primary muscle",
    secondaryMuscles: "Secondary muscles",
    none: "None",
    showInstructions: "Show instructions",
    showAnimation: "Show animation",
    showPhoto: "Show photo",
    loadingAnimation: "Loading...",
    animationError: "Try again",
    animationCredit: "Animation",
    searchOptions: "Search options...",
    filterError: "Unable to load filters.",
    exerciseError: "Unable to load exercises. Previous results have been kept.",
    searchError: "Unable to complete the search. Please try again.",
    retry: "Try again",
  },
  es: {
    pageTitle: "Biblioteca de Ejercicios",
    controlsKicker: "Biblioteca",
    controlsTitle: "Ejercicios",
    languageLabel: "Idioma",
    searchAction: "Buscar",
    themeLabel: "Cambiar tema",
    muscleLabel: "Músculo",
    secondaryMuscleLabel: "Músculo secundario",
    difficultyLabel: "Dificultad",
    equipmentLabel: "Equipamiento",
    categoryLabel: "Categoría",
    forceLabel: "Fuerza",
    allMuscles: "Todos los músculos",
    allSecondaryMuscles: "Todos los secundarios",
    allDifficulties: "Todas las dificultades",
    allEquipment: "Todo el equipamiento",
    allCategories: "Todas las categorías",
    allForces: "Todas las fuerzas",
    filterToggle: "Filtros",
    clearFilters: "Limpiar filtros",
    loadingMore: "Cargando más ejercicios...",
    loadMore: "Cargar más",
    searchCount: "{shown} de {total} ejercicios",
    loadingOptions: "Cargando filtros...",
    noResults: "No se encontraron ejercicios con estos filtros.",
    activeFilters: "Filtros activos",
    level: "Nivel",
    category: "Categoría",
    force: "Fuerza",
    equipment: "Equipamiento",
    primaryMuscles: "Músculo principal",
    secondaryMuscles: "Músculos secundarios",
    none: "Ninguno",
    showInstructions: "Mostrar instrucciones",
    showAnimation: "Ver animación",
    showPhoto: "Ver foto",
    loadingAnimation: "Cargando...",
    animationError: "Reintentar",
    animationCredit: "Animación",
    searchOptions: "Buscar opciones...",
    filterError: "No se pudieron cargar los filtros.",
    exerciseError: "No se pudieron cargar los ejercicios. Se conservaron los resultados anteriores.",
    searchError: "No se pudo completar la búsqueda. Inténtalo de nuevo.",
    retry: "Reintentar",
  },
};

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) {
            return;
        }

        entry.target.classList.add('show');
        revealObserver.unobserve(entry.target);
    });
}, {
    threshold: 0.15,
});

function getCurrentLanguage() {
  return currentLanguage;
}

function getActiveFilters() {
  return { ...activeFilters };
}

function getText(key, language = currentLanguage) {
  return uiText[language][key] || uiText.en[key] || key;
}

function clearRequestError(scope) {
  requestErrors.get(scope)?.remove();
  requestErrors.delete(scope);
}

function showRequestError(scope, key, retry) {
  clearRequestError(scope);
  const container = document.getElementById("request-errors");
  if (!container) return;
  const alert = document.createElement("div");
  alert.className = "alert alert-warning d-flex align-items-center gap-3";
  alert.setAttribute("role", "alert");
  const message = document.createElement("p");
  message.className = "mb-0";
  message.textContent = getText(key);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-outline-secondary";
  button.textContent = getText("retry");
  button.addEventListener("click", retry);
  alert.appendChild(message);
  alert.appendChild(button);
  container.appendChild(alert);
  requestErrors.set(scope, alert);
}

function setExercisesLoading(value) {
  loading = value;
  const indicator = document.getElementById("loading-indicator");
  if (indicator) indicator.style.display = value ? "block" : "none";
}

function buildQueryString(params) {
  return Object.entries(params)
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    )
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
    )
    .join("&");
}

function buildExerciseUrl(page = 0, limit = exercisesPerPage) {
  const params = {
    lang: currentLanguage,
    page,
    limit,
  };

  filterFields.forEach((field) => {
    if (activeFilters[field]) {
      params[field] = activeFilters[field];
    }
  });

  return `${apiBaseUrl}/api/exercises?${buildQueryString(params)}`;
}

function updateLoadingText() {
  const loadingIndicator = document.getElementById("loading-indicator");

  if (loadingIndicator) {
    loadingIndicator.textContent = getText("loadingMore");
  }
}

function updateFilterStatus() {
  const status = document.getElementById("filter-status");

  if (!status) {
    return;
  }

  const count = filterFields.filter((field) => activeFilters[field]).length;
  status.textContent = count > 0 ? `${getText("activeFilters")}: ${count}` : "";
}

function translateStaticUi() {
  document.documentElement.lang =
    currentLanguage === "pt" ? "pt-br" : currentLanguage;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.getAttribute("data-i18n");
    element.textContent = getText(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.getAttribute("data-i18n-placeholder");
    element.placeholder = getText(key);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", getText(element.getAttribute("data-i18n-aria-label")));
  });
  updateLoadingText();
  updateFilterStatus();
}

function formatOptionLabel(value) {
  if (!value) {
    return "";
  }

  return value
    .replace(/[-_]/g, " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function normalizeLocalizedValue(value, language = currentLanguage) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value[language] || value.en || value.pt || value.es || "";
  }

  return value;
}

function populateFilterSelect(field, values) {
  const select = document.querySelector(`[data-filter="${field}"]`);

  if (!select) {
    return;
  }

  const selectedValue = activeFilters[field];
  const firstOption = select.querySelector('option[value=""]');
  select.replaceChildren(firstOption);

  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = formatOptionLabel(value);
    select.appendChild(option);
  });

  select.value = values.includes(selectedValue) ? selectedValue : "";
  activeFilters[field] = select.value;

  if (typeof CustomSelect !== "undefined") {
    CustomSelect.refreshByFilter(field);
  }
}

function clearFilterOptions() {
  filterFields.forEach((field) => {
    const select = document.querySelector(`[data-filter="${field}"]`);

    if (!select) {
      return;
    }

    const firstOption = select.querySelector('option[value=""]');

    if (firstOption) {
      select.replaceChildren(firstOption);
    }

    select.value = "";
    activeFilters[field] = "";
  });

  if (typeof CustomSelect !== "undefined") {
    CustomSelect.refreshAll();
  }
}

async function loadFilterOptions() {
  const requestId = ++filterOptionsRequestId;
  const language = currentLanguage;
  const status = document.getElementById("filter-status");

  if (status) {
    status.textContent = getText("loadingOptions", language);
  }

  try {
    const params = {
      lang: language,
    };
    const response = await cachedFetch(
      `${apiBaseUrl}/api/exercises/filters?${buildQueryString(params)}`,
    );

    if (!response.ok) {
      throw new Error(`Erro na resposta da API: ${response.statusText}`);
    }

    const filterOptions = await response.json();

    if (requestId !== filterOptionsRequestId || language !== currentLanguage) {
      return;
    }

    filterFields.forEach((field) =>
      populateFilterSelect(field, filterOptions[field] || []),
    );
    clearRequestError("filters");
  } catch (err) {
    console.error("Erro ao carregar filtros:", err);
    if (requestId === filterOptionsRequestId && language === currentLanguage) {
      showRequestError("filters", "filterError", loadFilterOptions);
    }
  } finally {
    if (requestId === filterOptionsRequestId && language === currentLanguage) {
      updateFilterStatus();
    }
  }
}

async function fetchExercises(page = 0, limit = exercisesPerPage, replace = false) {
    if (!replace && (loading || !hasMoreExercises)) {
        return;
    }
    const requestId = ++exerciseRequestId;
    const url = buildExerciseUrl(page, limit);
    try {
        setExercisesLoading(true);
        const response = await cachedFetch(url);
        if (requestId !== exerciseRequestId) return;

        if (response.status === 404) {
          if (page === 0) {
            showEmptyState();
          }

          hasMoreExercises = false;
          clearRequestError("exercises");
          return;
        }

        if (!response.ok) {
            throw new Error(`Erro na resposta da API: ${response.statusText}`);
        }

        const exercises = await response.json();
        if (requestId !== exerciseRequestId) return;
        // Page zero can also be retried by scrolling after a failed reload.
        if (replace || page === 0) resetExercisesContainer();
        clearRequestError("exercises");

        if (exercises.length > 0) {
          displayExercises(exercises);
          currentPage = page + 1;
          hasMoreExercises = exercises.length === limit;
        } else if (page === 0) {
          showEmptyState();
          hasMoreExercises = false;
        } else {
          hasMoreExercises = false;
        }

    } catch (err) {
        console.error("Erro ao buscar exercicios:", err);
        if (requestId === exerciseRequestId) {
          showRequestError("exercises", "exerciseError", () => fetchExercises(page, limit, replace));
        }
    } finally {
        if (requestId === exerciseRequestId) setExercisesLoading(false);
    }
}

function resetExercisesContainer() {
    const container = document.getElementById('exercises-container');

    if (!container) {
        return null;
    }

    container.querySelectorAll('.exercise-card').forEach((card) => {
        revealObserver.unobserve(card);
    });

    container.replaceChildren();
    renderedCardCount = 0;

    return container;
}

function showEmptyState() {
  const container = resetExercisesContainer();

  if (!container) {
    return;
  }

  const emptyState = document.createElement("p");
  emptyState.className = "empty-state";
  emptyState.textContent = getText("noResults");
  container.appendChild(emptyState);
}

function formatList(value) {
  const normalizedValue = normalizeLocalizedValue(value);

  return Array.isArray(normalizedValue) && normalizedValue.length > 0
    ? normalizedValue.map(normalizeLocalizedValue).join(", ")
    : getText("none");
}

function createLink(text, href) {
    const link = document.createElement('a');
    link.textContent = text;
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    return link;
}

// The licenses ask for a visible credit. The project page has the complete list of authors.
function createAnimationCredit({ author, license, licenseUrl, sourceUrl }) {
    const creator = author.split(/[\s,]/)[0];
    const project = sourceUrl.split('/').pop();
    const credit = document.createElement('p');
    credit.className = 'exercise-animation-credit';
    credit.title = author;

    const label = document.createElement('span');
    label.textContent = `${getText('animationCredit')}: ${creator === project ? '' : `${creator}, `}`;
    const separator = document.createElement('span');
    separator.textContent = ', ';
    [label, createLink(project, sourceUrl), separator, createLink(license, licenseUrl)]
        .forEach((part) => credit.appendChild(part));
    return credit;
}

// The animation is only downloaded, and only moves, when asked for.
function addAnimation(exerciseCard, imgWrapper, exercise) {
    const { animation } = exercise;
    let image = null;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'animation-btn';
    const icon = document.createElement('i');
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    button.appendChild(icon);
    button.appendChild(label);

    const setButton = (iconName, key) => {
        icon.className = `fas ${iconName}`;
        label.textContent = getText(key);
    };
    const showAnimation = (isShown) => {
        imgWrapper.classList.toggle('is-animated', isShown);
        setButton(isShown ? 'fa-image' : 'fa-play', isShown ? 'showPhoto' : 'showAnimation');
    };

    button.addEventListener('click', () => {
        if (button.disabled) return;
        if (image) {
            showAnimation(!imgWrapper.classList.contains('is-animated'));
            return;
        }

        const nextImage = document.createElement('img');
        nextImage.className = 'exercise-animation';
        nextImage.alt = `${getText('animationCredit')}: ${normalizeLocalizedValue(exercise.name)}`;
        nextImage.onload = () => {
            image = nextImage;
            button.disabled = false;
            imgWrapper.appendChild(image);
            showAnimation(true);
        };
        nextImage.onerror = () => {
            button.disabled = false;
            setButton('fa-redo', 'animationError');
        };
        button.disabled = true;
        setButton('fa-sync-alt fa-spin', 'loadingAnimation');
        nextImage.src = `${apiBaseUrl}/api/exercises/${animation.path}`;
    });

    showAnimation(false);
    exerciseCard.appendChild(button);
    exerciseCard.appendChild(createAnimationCredit(animation));
}

function displayExercises(exercises) {
    const container = document.getElementById('exercises-container');

    if (!container) {
        return;
    }

    exercises.forEach((exercise, index) => {
        const exerciseCard = document.createElement('div');
        exerciseCard.className = 'exercise-card';

        if (exercise.images && exercise.images.length > 0) {
            const imageUrls = exercise.images.map(i => `${apiBaseUrl}/exercises/${i}`);
            let currentImageIndex = 0;

            const imgWrapper = document.createElement('div');
            imgWrapper.className = 'exercise-img-wrapper';

            const img = document.createElement('img');
            img.src = imageUrls[0];
            img.alt = normalizeLocalizedValue(exercise.name);
            img.loading = 'lazy';
            img.decoding = 'async';
            img.style.cursor = 'pointer';
            imgWrapper.appendChild(img);

            if (imageUrls.length > 1) {
                const toggleIcon = document.createElement('i');
                toggleIcon.className = 'fas fa-sync-alt exercise-img-toggle';
                toggleIcon.setAttribute('aria-hidden', 'true');
                imgWrapper.appendChild(toggleIcon);

                // The other photos are only downloaded when asked for.
                const loadedImages = new Set([imageUrls[0]]);
                let isLoadingImage = false;

                const showNextImage = () => {
                    currentImageIndex = (currentImageIndex + 1) % imageUrls.length;
                    img.src = imageUrls[currentImageIndex];
                };

                img.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (isLoadingImage) return;

                    const nextUrl = imageUrls[(currentImageIndex + 1) % imageUrls.length];
                    if (loadedImages.has(nextUrl)) {
                        showNextImage();
                        return;
                    }

                    // The current photo stays, with the icon spinning, until the next one is ready.
                    const nextImage = new Image();
                    const finish = () => {
                        isLoadingImage = false;
                        toggleIcon.classList.remove('fa-spin');
                    };
                    nextImage.onload = () => {
                        finish();
                        loadedImages.add(nextUrl);
                        showNextImage();
                    };
                    nextImage.onerror = finish;
                    isLoadingImage = true;
                    toggleIcon.classList.add('fa-spin');
                    nextImage.src = nextUrl;
                });
            }

            exerciseCard.appendChild(imgWrapper);
            if (exercise.animation) addAnimation(exerciseCard, imgWrapper, exercise);
        }

        const name = document.createElement('h3');
        name.textContent = normalizeLocalizedValue(exercise.name);
        exerciseCard.appendChild(name);

        const details = document.createElement('p');
        details.textContent = `${getText("level")}: ${normalizeLocalizedValue(exercise.level) || getText("none")} | ${getText("category")}: ${normalizeLocalizedValue(exercise.category) || getText("none")}`;
        exerciseCard.appendChild(details);

        const force = document.createElement('p');
        force.textContent = `${getText("force")}: ${normalizeLocalizedValue(exercise.force) || getText("none")}`;
        exerciseCard.appendChild(force);

        const equipment = document.createElement('p');
        equipment.textContent = `${getText("equipment")}: ${normalizeLocalizedValue(exercise.equipment) || getText("none")}`;
        exerciseCard.appendChild(equipment);

        const primaryMuscles = document.createElement('p');
        primaryMuscles.textContent = `${getText("primaryMuscles")}: ${formatList(exercise.primaryMuscles)}`;
        exerciseCard.appendChild(primaryMuscles);

        const secondaryMuscles = document.createElement('p');
        secondaryMuscles.textContent = `${getText("secondaryMuscles")}: ${formatList(exercise.secondaryMuscles)}`;
        exerciseCard.appendChild(secondaryMuscles);

        const collapseId = `collapseInstructions-${renderedCardCount + index}`;

        const collapseButton = document.createElement('button');
        collapseButton.className = 'collapse-btn btn btn-primary collapse-toggle d-flex justify-content-between align-items-center';
        collapseButton.type = 'button';
        collapseButton.setAttribute('data-bs-toggle', 'collapse');
        collapseButton.setAttribute('data-bs-target', `#${collapseId}`);
        collapseButton.innerHTML = `${getText("showInstructions")} <i class="collapse-icon fas fa-plus"></i>`;
        exerciseCard.appendChild(collapseButton);

        const collapseDiv = document.createElement('div');
        collapseDiv.className = 'collapse exercise-instructions';
        collapseDiv.id = collapseId;

        const instructions = document.createElement('div');
        instructions.className = 'card card-body';

        if (exercise.instructions && Array.isArray(exercise.instructions)) {
            exercise.instructions.forEach((step) => {
                const p = document.createElement('p');
                p.textContent = step;
                instructions.appendChild(p);
            });
        }

        collapseDiv.appendChild(instructions);
        exerciseCard.appendChild(collapseDiv);

        collapseDiv.addEventListener('show.bs.collapse', () => {
            document.querySelectorAll('.exercise-instructions.show').forEach((openCollapse) => {
                if (openCollapse === collapseDiv) {
                    return;
                }

                const bootstrapCollapse = bootstrap.Collapse.getOrCreateInstance(openCollapse, {
                    toggle: false,
                });
                bootstrapCollapse.hide();
            });
        });

        collapseDiv.addEventListener('shown.bs.collapse', () => {
            const icon = collapseButton.querySelector('.collapse-icon');
            icon.classList.replace('fa-plus', 'fa-minus');
        });

        collapseDiv.addEventListener('hidden.bs.collapse', () => {
            const icon = collapseButton.querySelector('.collapse-icon');
            icon.classList.replace('fa-minus', 'fa-plus');
        });

        container.appendChild(exerciseCard);
        revealObserver.observe(exerciseCard);
    });

    renderedCardCount += exercises.length;
}

function reloadExercises() {
  // The API applies the filters to every match, not only to the loaded page.
  if (typeof repeatSearch === "function" && repeatSearch()) {
    return;
  }
  isShowingSearchResults = false;
  updateSearchPagination();
  hasMoreExercises = true;
  currentPage = 0;
  clearRequestError("search");
  clearRequestError("exercises");
  fetchExercises(0, exercisesPerPage, true);
}

function initFilterControls() {
  const languageSelect = document.getElementById("language-select");

  if (!languageSelect) {
    return;
  }

  languageSelect.value = currentLanguage;
  translateStaticUi();
  loadFilterOptions();

  const filterToggle = document.getElementById("toggle-filters");
  const filterOptions = document.getElementById("filter-options");
  const filterPanel = document.getElementById("filter-panel");

  if (filterToggle && filterOptions) {
    filterToggle.addEventListener("click", () => {
      const shouldOpen = filterOptions.hidden;
      filterOptions.hidden = !shouldOpen;
      if (filterPanel) {
        filterPanel.hidden = !shouldOpen;
      }
      filterToggle.setAttribute("aria-expanded", String(shouldOpen));
      filterToggle.classList.toggle("is-open", shouldOpen);
    });
  }

  languageSelect.addEventListener("change", () => {
    isShowingSearchResults = false;
    currentLanguage = languageSelect.value;
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("musclelib-language", currentLanguage);
    }
    clearFilterOptions();
    translateStaticUi();
    loadFilterOptions();
    document.dispatchEvent(
      new CustomEvent("languageChanged", { detail: currentLanguage }),
    );
    reloadExercises();
  });

  document.querySelectorAll("[data-filter]").forEach((select) => {
    select.addEventListener("change", () => {
      activeFilters[select.dataset.filter] = select.value;
      updateFilterStatus();
      reloadExercises();
    });
  });

  const clearButton = document.getElementById("clear-filters");

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      filterFields.forEach((field) => {
        activeFilters[field] = "";
        const select = document.querySelector(`[data-filter="${field}"]`);

        if (select) {
          select.value = "";
        }
      });
      if (typeof CustomSelect !== "undefined") {
        CustomSelect.refreshAll();
      }
      updateFilterStatus();
      reloadExercises();
    });
  }
}

window.addEventListener('scroll', () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 200 && !loading && hasMoreExercises && !isShowingSearchResults) {
        fetchExercises(currentPage);
    }
});

function updateSearchPagination(total = 0, loadMore = null) {
    const pagination = document.getElementById('search-pagination');
    if (!pagination) return;

    pagination.hidden = total === 0;
    document.getElementById('search-count').textContent = getText('searchCount')
        .replace('{shown}', renderedCardCount)
        .replace('{total}', total);

    const button = document.getElementById('load-more');
    button.hidden = renderedCardCount >= total;
    button.disabled = false;
    button.onclick = () => {
        button.disabled = true;
        loadMore();
    };
}

document.addEventListener('searchResults', (e) => {
    const { exercises, page, total, loadMore } = e.detail;
    isShowingSearchResults = true;

    if (page === 0) resetExercisesContainer();
    if (exercises.length > 0) {
        displayExercises(exercises);
    } else if (page === 0) {
        showEmptyState();
    }
    // An empty later page means there is nothing left to load.
    updateSearchPagination(exercises.length > 0 ? total : renderedCardCount, loadMore);
});

function stopCatalogueRequest() {
    exerciseRequestId++;
    setExercisesLoading(false);
    clearRequestError("search");
    clearRequestError("exercises");
}

document.addEventListener('searchStarted', stopCatalogueRequest);
document.addEventListener('searchResults', stopCatalogueRequest);

document.addEventListener('languageChanged', () => {
    for (const scope of requestErrors.keys()) clearRequestError(scope);
});

document.addEventListener('searchError', (e) => {
    const button = document.getElementById('load-more');
    if (button) button.disabled = false;
    showRequestError("search", "searchError", e.detail.retry);
});

document.addEventListener('clearSearchResults', () => {
    isShowingSearchResults = false;
    reloadExercises();
});

initFilterControls();
fetchExercises();
