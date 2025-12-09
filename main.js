// Language Management
let currentLanguage = localStorage.getItem('elderBuddyLang') || 'en';

function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('elderBuddyLang', lang);
    updatePageContent();
    // Dispatch event for other scripts (like chatbot.js)
    window.dispatchEvent(new Event('languageChanged'));
}

function updatePageContent() {
    const elements = document.querySelectorAll('[data-translate]');
    elements.forEach(el => {
        const key = el.getAttribute('data-translate');
        if (translations[currentLanguage] && translations[currentLanguage][key]) {
            el.textContent = translations[currentLanguage][key];
        }
    });

    // Update dropdown if it exists
    const langSelect = document.getElementById('language-select');
    if (langSelect) {
        langSelect.value = currentLanguage;
    }
}

// Navigation
function navigateTo(page) {
    window.location.href = page;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updatePageContent();

    const langSelect = document.getElementById('language-select');
    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            setLanguage(e.target.value);
        });
    }
});
