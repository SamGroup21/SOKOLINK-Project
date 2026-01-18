/**
 * SOKOLINK - Historique des achats
 * -------------------------------------------------------------------------
 * Ce script gère l'interactivité de la page d'historique :
 * 1. Filtrage par statut (Onglets : Tout, En cours, Livrées, Annulées)
 * 2. Filtrage par période (Menu déroulant : 7 jours, 30 jours, 12 mois)
 * 3. Recherche globale (Par ID de commande ou Nom du vendeur)
 * 4. Animations d'affichage et mise à jour des compteurs.
 * -------------------------------------------------------------------------
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- SÉLECTEURS DOM ---
    const tabs = document.querySelectorAll('.tab-item');
    const tableRows = document.querySelectorAll('.history-table tbody tr');
    const tableInfo = document.querySelector('.table-info');

    // Éléments du filtre de date
    const dateBtn = document.getElementById('dateFilterBtn');
    const dateDropdown = document.getElementById('dateDropdown');
    const dateOptions = document.querySelectorAll('.date-option');
    const selectedText = document.getElementById('selectedPeriod');

    // Filtre de recherche
    const searchInput = document.getElementById('historySearchInput');

    // Mobile Menu
    const mobileToggle = document.getElementById('mobileToggle');
    const mainNav = document.getElementById('mainNav');

    // --- VARIABLES D'ÉTAT (Filtres actifs) ---
    let currentStatus = 'all';
    let currentDateRange = 'all';
    let searchQuery = '';

    /**
     * =========================================================================
     * PARTIE 0 : GESTION DU MENU MOBILE
     * =========================================================================
     */
    if (mobileToggle) {
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            mainNav.classList.toggle('show');
        });
    }

    // Fermer le menu mobile si on clique ailleurs
    document.addEventListener('click', () => {
        if (mainNav) mainNav.classList.remove('show');
    });

    /**
     * =========================================================================
     * PARTIE 1 : GESTION DES ONGLETS (FILTRE PAR STATUT)
     * =========================================================================
     */
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Mise à jour visuelle : on déplace la classe active
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Mise à jour de la logique : on récupère le nouveau statut
            currentStatus = tab.getAttribute('data-status');

            // On ré-applique tous les filtres ensemble
            applyCombinedFilters();
        });
    });

    /**
     * =========================================================================
     * PARTIE 2 : GESTION DU CALENDRIER (FILTRE PAR DATE)
     * =========================================================================
     */

    // Ouvrir ou fermer le menu déroulant lors du clic sur le bouton
    if (dateBtn) {
        dateBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Évite que le clic ne soit capturé par le document
            dateDropdown.classList.toggle('show');
        });
    }

    // Gestion du choix d'une période dans le menu
    dateOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Mise à jour du texte affiché sur le bouton
            selectedText.textContent = option.textContent;

            // Récupération de la plage (7, 30, 365 ou all)
            currentDateRange = option.getAttribute('data-range');

            // Application des filtres
            applyCombinedFilters();

            // Fermeture automatique du menu
            dateDropdown.classList.remove('show');
        });
    });

    // Fermer le menu si l'utilisateur clique n'importe où ailleurs sur la page
    document.addEventListener('click', () => {
        if (dateDropdown) dateDropdown.classList.remove('show');
    });

    /**
     * =========================================================================
     * PARTIE 3 : GESTION DE LA RECHERCHE
     * =========================================================================
     */
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            applyCombinedFilters();
        });
    }

    /**
     * =========================================================================
     * PARTIE 4 : LOGIQUE DE FILTRAGE CORE
     * =========================================================================
     */

    /**
     * Combine les filtres de statut et de date pour afficher/cacher les lignes.
     */
    function applyCombinedFilters() {
        let visibleCount = 0;

        tableRows.forEach(row => {
            // Extraction des données de la ligne via les attributs 'data-'
            const rowStatus = row.getAttribute('data-status');
            const rowDateRaw = row.getAttribute('data-date');
            const rowDate = new Date(rowDateRaw);

            // Extraction du contenu pour la recherche
            const orderId = row.querySelector('.order-id').textContent.toLowerCase();
            const vendorName = row.querySelector('.vendor-name').textContent.toLowerCase();

            // Test 1 : Est-ce que le statut correspond ?
            const matchesStatus = (currentStatus === 'all' || rowStatus === currentStatus);

            // Test 2 : Est-ce que la date est dans l'intervalle ?
            const matchesDate = checkDateMatch(rowDate, currentDateRange);

            // Test 3 : Est-ce que la recherche correspond (ID ou Vendeur) ?
            const matchesSearch = (searchQuery === '' || orderId.includes(searchQuery) || vendorName.includes(searchQuery));

            // Résultat final : La ligne doit répondre aux trois critères
            if (matchesStatus && matchesDate && matchesSearch) {
                // Si elle n'était pas visible, on l'affiche avec une animation
                if (row.style.display !== 'table-row') {
                    row.style.display = 'table-row';
                    animateRowFadeIn(row);
                }
                visibleCount++;
            } else {
                // Sinon, on cache la ligne
                row.style.display = 'none';
            }
        });

        // Mise à jour du texte récapitulatif en bas
        updateSummaryText(visibleCount);
    }

    /**
     * Vérifie si une date de commande tombe dans la période sélectionnée.
     * @param {Date} orderDate - La date de la commande à tester.
     * @param {string} range - La plage choisie (ex: "30" pour 30 jours).
     */
    function checkDateMatch(orderDate, range) {
        if (range === 'all') return true;

        const today = new Date();
        // Calcul de la différence en millisecondes, puis conversion en jours
        const diffInMs = today - orderDate;
        const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

        return diffInDays <= parseInt(range);
    }

    /**
     * Ajoute un effet visuel d'apparition fluide à une ligne du tableau.
     */
    function animateRowFadeIn(row) {
        row.animate([
            { opacity: 0, transform: 'translateY(10px)' },
            { opacity: 1, transform: 'translateY(0)' }
        ], {
            duration: 400,
            easing: 'cubic-bezier(0.23, 1, 0.32, 1)'
        });
    }

    /**
     * Met à jour dynamiquement le texte "Affichage de X sur Y..."
     */
    function updateSummaryText(count) {
        if (!tableInfo) return;

        const total = tableRows.length;
        if (currentStatus === 'all' && currentDateRange === 'all' && searchQuery === '') {
            tableInfo.textContent = `Affichage de 1 à ${count} sur ${total} commandes`;
        } else {
            tableInfo.textContent = `${count} commande(s) filtrée(s) trouvée(s)`;
        }
    }
});
