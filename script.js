// --- RECHERCHE ET FILTRAGE ---

// Permet de lancer la recherche en appuyant sur la touche "Entrée" dans le champ de saisie
document.getElementById('searchInput').addEventListener('keyup', function (e) {
    if (e.key === 'Enter') {
        filtrerProduits();
    }
});

// --- MENU MOBILE ---

const mobileToggle = document.getElementById('mobileToggle');
const mainNav = document.getElementById('mainNav');

if (mobileToggle && mainNav) {
    // Toggle menu au clic sur le bouton burger
    mobileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        mainNav.classList.toggle('show');
    });

    // Fermer le menu si on clique n'importe où ailleurs sur la page
    document.addEventListener('click', (e) => {
        if (!mainNav.contains(e.target) && !mobileToggle.contains(e.target)) {
            mainNav.classList.remove('show');
        }
    });
}

/**
 * Filtre les produits sur la page en fonction du texte saisi dans la barre de recherche.
 * Masque les sections entières si aucun produit ne correspond.
 */
function filtrerProduits() {
    const input = document.getElementById('searchInput');
    const filter = input.value.toUpperCase();

    // Récupération de la ville si le sélecteur existe
    const citySelect = document.getElementById('citySelect');
    const cityFilter = citySelect ? citySelect.value : "";

    const productSections = document.querySelectorAll('section.products');
    let totalVisibleCount = 0;

    productSections.forEach(section => {
        const productCards = section.querySelectorAll('.product-card');
        let sectionVisibleCount = 0;

        productCards.forEach(card => {
            const title = card.querySelector('h3');
            const txtValue = title.textContent || title.innerText;

            // On compare le titre du produit avec la saisie utilisateur
            if (txtValue.toUpperCase().indexOf(filter) > -1) {
                card.style.display = "";
                sectionVisibleCount++;
                totalVisibleCount++;
            } else {
                card.style.display = "none";
            }
        });

        // Masque la section si elle est vide (aucun résultat dedans)
        if (filter === "") {
            section.style.display = ""; // Réaffiche tout si champ vide
        } else {
            section.style.display = (sectionVisibleCount === 0) ? "none" : "";
        }
    });

    // Affichage/Masquage du message d'erreur si aucun produit trouvé globalement
    const noResultsMsg = document.getElementById('noResultsMessage');
    if (noResultsMsg) {
        noResultsMsg.style.display = (totalVisibleCount === 0 && filter !== "") ? "block" : "none";
    }
}

// --- CARROUSEL DES OFFRES SPÉCIALES ---

/**
 * Gère l'affichage 4 par 4 des produits dans la section "Offres Spéciales"
 * avec des animations de transition fluides.
 */
document.addEventListener('DOMContentLoaded', function () {
    const listContainer = document.getElementById('special-offers-list');
    const btnLeft = document.getElementById('scroll-left');
    const btnRight = document.getElementById('scroll-right');

    if (listContainer && btnLeft && btnRight) {
        let currentIndex = 0;
        const visibleCount = 4;
        const cards = Array.from(listContainer.querySelectorAll('.product-card'));
        const totalCards = cards.length;

        // Fonction pour mettre à jour la visibilité des cartes selon l'index actuel
        function updateCarousel() {
            cards.forEach((card, index) => {
                card.style.display = (index >= currentIndex && index < currentIndex + visibleCount) ? '' : 'none';
            });

            // Désactivation visuelle des flèches aux extrémités
            btnLeft.style.opacity = currentIndex === 0 ? '0.5' : '1';
            btnLeft.style.cursor = currentIndex === 0 ? 'default' : 'pointer';

            const maxIndex = totalCards - visibleCount;
            btnRight.style.opacity = currentIndex >= maxIndex ? '0.5' : '1';
            btnRight.style.cursor = currentIndex >= maxIndex ? 'default' : 'pointer';
        }

        updateCarousel();

        let isAnimating = false; // Verrou pour empêcher de cliquer trop vite pendant l'animation

        // --- Navigation vers la gauche ---
        btnLeft.addEventListener('click', () => {
            if (currentIndex > 0 && !isAnimating) {
                const cardToExit = cards[currentIndex + visibleCount - 1]; // La carte qui va sortir à droite
                if (cardToExit) {
                    isAnimating = true;
                    cardToExit.classList.add('fade-out'); // Démarre l'anim de sortie

                    setTimeout(() => {
                        cardToExit.classList.remove('fade-out');
                        currentIndex--;
                        updateCarousel();
                        isAnimating = false;
                    }, 450);
                }
            }
        });

        // --- Navigation vers la droite ---
        btnRight.addEventListener('click', () => {
            if (currentIndex < totalCards - visibleCount && !isAnimating) {
                const cardToExit = cards[currentIndex]; // La carte qui va sortir à gauche
                if (cardToExit) {
                    isAnimating = true;
                    cardToExit.classList.add('fade-out');

                    setTimeout(() => {
                        cardToExit.classList.remove('fade-out');
                        currentIndex++;
                        updateCarousel();
                        isAnimating = false;
                    }, 450);
                }
            }
        });
    }
});
