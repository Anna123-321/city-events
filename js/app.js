// Практична робота №9 (Варіант 5: Афіша культурних подій міста)
// Публічний API: Nager.Date Public Holidays
// https://date.nager.at/api/v3/PublicHolidays/2026/UA

//Константа URL публічного API
const API_URL = 'https://date.nager.at/api/v3/PublicHolidays/2026/UA';

// Видалення статичної картки-заглушки (Практикум 7)
const staticCard = document.querySelector('.static-card');
if (staticCard) {
    staticCard.remove();
}

// Головний масив подій (динамічно наповнюється з API)
let events = [];
let currentCategoryFilter = 'all';

// Отримання посилань на елементи DOM
const listContainer = document.querySelector('#events-list');
const eventsCountElement = document.querySelector('#events-count');
const apiStatusElement = document.querySelector('#api-status');
const refreshButton = document.querySelector('#refresh-btn');

// Функція рендерингу карток у DOM
function renderEvents(eventsList) {
    listContainer.innerHTML = '';

    const filteredEvents = currentCategoryFilter === 'all'
        ? eventsList
        : eventsList.filter(item => item.category === currentCategoryFilter);

    filteredEvents.forEach(eventItem => {
        const card = document.createElement('article');
        card.classList.add('event-' + eventItem.category);
        card.dataset.category = eventItem.category;

        const img = document.createElement('img');
        img.src = eventItem.imgSrc;
        img.alt = eventItem.title;

        const metaDiv = document.createElement('div');
        metaDiv.classList.add('card-meta');

        const badge = document.createElement('span');
        badge.classList.add('badge', eventItem.badgeClass);
        badge.textContent = eventItem.badge;

        const date = document.createElement('time');
        date.classList.add('event-date');
        date.textContent = eventItem.date;

        metaDiv.append(badge, date);

        const title = document.createElement('h3');
        title.textContent = eventItem.title;

        const description = document.createElement('p');
        description.textContent = eventItem.description;

        card.append(img, metaDiv, title, description);
        listContainer.append(card);
    });

    if (eventsCountElement) {
        eventsCountElement.textContent = `Усього активних подій: ${filteredEvents.length} (із ${eventsList.length})`;
    }
}

//Стан завантаження та виведення помилок
function showLoading(isLoading) {
    if (!apiStatusElement) return;

    if (isLoading) {
        apiStatusElement.className = 'status-box loading';
        apiStatusElement.textContent = 'Отримання подій із зовнішнього API... Зачекайте.';
        if (refreshButton) refreshButton.disabled = true;
    } else {
        if (!apiStatusElement.classList.contains('error')) {
            apiStatusElement.className = 'status-box';
            apiStatusElement.textContent = '';
        }
        if (refreshButton) refreshButton.disabled = false;
    }
}

function showError(message) {
    if (!apiStatusElement) return;
    apiStatusElement.className = 'status-box error';
    apiStatusElement.textContent = message;
}

//Асинхронна функція запиту до API через fetch / async / await
async function loadData() {
    //показати стан завантаження
    showLoading(true);

    try {
        //виконання GET-запиту
        const response = await fetch(API_URL);

        //перевірка HTTP-статусу
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Дані про події не знайдено (код 404)');
            } else {
                throw new Error(`Помилка сервера: код ${response.status}`);
            }
        }

        //розбір тіла відповіді як JSON
        const rawData = await response.json();
        console.log('Дані, отримані від API:', rawData);

        // Світлини-заглушки для візуалізації карток у галереї
        const placeholderImages = [
            'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg',
            'https://storage.concert.ua/JIK/4/A7/6a9a698bd5bea/5bed.jpg:v35-banner',
            'https://life-art.com.ua/wp-content/uploads/2026/01/suchasnyj-zhyvopys-u-2020-h-yaki-styli-formuyut-mystecztvo-sogodni.png'
        ];

        //перенесення полів API (date, localName, name) у формат об'єктів афіші
        events = rawData.map((item, index) => {
            const formattedDate = item.date
                ? item.date.split('-').reverse().join('.')
                : 'Дата уточнюється';

            return {
                title: item.localName || item.name,
                category: 'art', // Загальноміські фестивальні та культурні заходи
                date: formattedDate,
                badge: 'Міське свято',
                badgeClass: 'badge-art',
                description: `Загальноміська подія: ${item.name}. Офіційний святковий захід у календарі міста на 2026 рік.`,
                imgSrc: placeholderImages[index % placeholderImages.length]
            };
        });

        //виведення отриманих даних у DOM
        renderEvents(events);

    } catch (error) {
        //обробка помилок (мережа / статус)
        console.error('Помилка під час отримання подій:', error);

        if (!navigator.onLine) {
            showError('Відсутнє інтернет-з’єднання (режим Offline). Не вдалося завантажити події.');
        } else if (error.message.includes('404')) {
            showError('Дані про події не знайдено.');
        } else {
            showError('Не вдалося отримати перелік подій. Спробуйте пізніше.');
        }
    } finally {
        //вимкнення стану завантаження в будь-якому випадку
        showLoading(false);
    }
}

// Початковий виклик під час завантаження сторінки
loadData();

//Кнопка «Оновити» для повторного запиту без перезавантаження
if (refreshButton) {
    refreshButton.addEventListener('click', () => {
        loadData();
    });
}

//Додавання подій через форму та валідація
const addEventForm = document.querySelector('#add-event-form');
const titleInput = document.querySelector('#event-title');

if (titleInput) {
    titleInput.addEventListener('input', () => {
        if (titleInput.value.trim().length > 0 && titleInput.value.trim().length < 3) {
            titleInput.setCustomValidity('Назва події повинна містити щонайменше 3 символи');
        } else {
            titleInput.setCustomValidity('');
        }
    });
}

if (addEventForm) {
    addEventForm.addEventListener('submit', event => {
        event.preventDefault();

        const rawTitle = titleInput.value.trim();
        const categoryValue = document.querySelector('#event-category').value;
        const rawDate = document.querySelector('#event-date-input').value;

        const categoryMeta = {
            theatre: { badge: 'Вистава', badgeClass: 'badge-theatre' },
            concert: { badge: 'Концерт', badgeClass: 'badge-music' },
            art: { badge: 'Виставка', badgeClass: 'badge-art' }
        };

        const selectedMeta = categoryMeta[categoryValue] || { badge: 'Подія', badgeClass: 'badge-theatre' };
        const formattedDate = rawDate ? rawDate.split('-').reverse().join('.') : 'Дата не вказана';

        const newEvent = {
            title: rawTitle,
            category: categoryValue,
            date: formattedDate,
            badge: selectedMeta.badge,
            badgeClass: selectedMeta.badgeClass,
            description: 'Нова запланована подія, додана через форму користувача.',
            imgSrc: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
        };

        events.unshift(newEvent);
        renderEvents(events);
        addEventForm.reset();
    });
}

// Фільтрація карток (делегування подій на контейнері)
const filterButtonsContainer = document.querySelector('#category-filter-buttons');
if (filterButtonsContainer) {
    filterButtonsContainer.addEventListener('click', event => {
        const clickedButton = event.target.closest('.filter-btn');
        if (!clickedButton) return;

        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        clickedButton.classList.add('active');

        currentCategoryFilter = clickedButton.dataset.category;
        renderEvents(events);
    });
}

// Перемикання видимості секції форми у шапці
const addEventLink = document.querySelector('header nav a[href="#add-event-section"]');
const addEventSection = document.querySelector('#add-event-section');

if (addEventLink && addEventSection) {
    addEventLink.addEventListener('click', event => {
        event.preventDefault();
        addEventSection.classList.toggle('visible');
    });
}