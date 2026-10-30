// Практична робота №7 & №8 (Варіант 5: Афіша культурних подій міста)

// Видалення статичної картки-заглушки (Практикум 7, Крок 2)
const staticCard = document.querySelector('.static-card');
if (staticCard) {
    staticCard.remove();
}

// 1. Початковий масив даних (Практикум 6 & 7)
const events = [
    {
        title: 'Вистава «Ніч перед Різдвом»',
        category: 'theatre',
        date: '15 жовтня, 19:00',
        badge: 'Вистава',
        badgeClass: 'badge-theatre',
        description: 'Класична комедійна постанова Національного драматичного театру.',
        imgSrc: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
    },
    {
        title: 'Симфонічний вечір при свічках',
        category: 'concert',
        date: '22 жовтня, 18:30',
        badge: 'Концерт',
        badgeClass: 'badge-music',
        description: 'Шедеври класичної музики у виконанні міського камерного оркестру.',
        imgSrc: 'https://storage.concert.ua/JIK/4/A7/6a9a698bd5bea/5bed.jpg:v35-banner'
    },
    {
        title: 'Виставка сучасного живопису «Форми міста»',
        category: 'art',
        date: '1–30 листопада',
        badge: 'Виставка',
        badgeClass: 'badge-art',
        description: 'Експозиція робіт молодих українських художників у міській галереї.',
        imgSrc: 'https://life-art.com.ua/wp-content/uploads/2026/01/suchasnyj-zhyvopys-u-2020-h-yaki-styli-formuyut-mystecztvo-sogodni.png'
    }
];

// Змінна для збереження активного фільтра (за замовчуванням 'all')
let currentCategoryFilter = 'all';

// Отримання посилань на контейнери в DOM
const listContainer = document.querySelector('#events-list');
const eventsCountElement = document.querySelector('#events-count');

// Функція рендерингу карток у DOM (Практикум 7, Кроки 4–8)
function renderEvents(eventsList) {
    listContainer.innerHTML = '';

    // Фільтрація списку згідно з обраною категорією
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

    // Оновлення текстового лічильника подій (Практикум 7, Крок 9)
    if (eventsCountElement) {
        eventsCountElement.textContent = `Усього активних подій: ${filteredEvents.length} (із ${eventsList.length})`;
    }
}

// Початковий рендер списку
renderEvents(events);

// Практична робота №8. Обробка форми та клієнтська валідація

// Вибір елементів форми (Крок 2)
const addEventForm = document.querySelector('#add-event-form');
const titleInput = document.querySelector('#event-title');

// Крок 8. Додаткова клієнтська валідація поля назви через Constraint Validation API
titleInput.addEventListener('input', () => {
    if (titleInput.value.trim().length > 0 && titleInput.value.trim().length < 3) {
        titleInput.setCustomValidity('Назва події повинна містити щонайменше 3 символи');
    } else {
        titleInput.setCustomValidity('');
    }
});

// Кроки 2–7. Обробка події submit форми додавання нового запису
addEventForm.addEventListener('submit', event => {
    // Крок 3. Скасування стандартного перезавантаження сторінки браузером
    event.preventDefault();

    // Крок 4. Зчитування значень полів форми
    const rawTitle = titleInput.value.trim();
    const categoryValue = document.querySelector('#event-category').value;
    const rawDate = document.querySelector('#event-date-input').value;

    // Словник допоміжних метаданих для категорій варіанта 5
    const categoryMeta = {
        theatre: {
            badge: 'Вистава',
            badgeClass: 'badge-theatre',
            defaultImg: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
        },
        concert: {
            badge: 'Концерт',
            badgeClass: 'badge-music',
            defaultImg: 'https://storage.concert.ua/JIK/4/A7/6a9a698bd5bea/5bed.jpg:v35-banner'
        },
        art: {
            badge: 'Виставка',
            badgeClass: 'badge-art',
            defaultImg: 'https://life-art.com.ua/wp-content/uploads/2026/01/suchasnyj-zhyvopys-u-2020-h-yaki-styli-formuyut-mystecztvo-sogodni.png'
        }
    };

    const selectedMeta = categoryMeta[categoryValue] || {
        badge: 'Культура',
        badgeClass: 'badge-theatre',
        defaultImg: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
    };

    // Форматування дати у вигляд "дд.мм.рррр"
    const formattedDate = rawDate.split('-').reverse().join('.');

    // Крок 5. Створення нового об'єкта та додавання в масив подій (push)
    const newEvent = {
        title: rawTitle,
        category: categoryValue,
        date: formattedDate,
        badge: selectedMeta.badge,
        badgeClass: selectedMeta.badgeClass,
        description: 'Нова запланована міська подія, додана через форму користувача.',
        imgSrc: selectedMeta.defaultImg
    };

    events.push(newEvent);

    // Крок 6. Повторне перемалювання списку з оновленим масивом
    renderEvents(events);

    // Крок 7. Очищення форми
    addEventForm.reset();
    console.log('Подію успішно додано до масиву:', newEvent);
});

// Крок 9. Друга подія варіанта 5: клік на кнопки фільтрації (делегування)
const filterButtonsContainer = document.querySelector('#category-filter-buttons');

filterButtonsContainer.addEventListener('click', event => {
    const clickedButton = event.target.closest('.filter-btn');
    if (!clickedButton) return;

    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    clickedButton.classList.add('active');

    currentCategoryFilter = clickedButton.dataset.category;
    renderEvents(events);
});

// Перемикання показу форми додавання події при кліку на пункт меню у шапці
const addEventLink = document.querySelector('header nav a[href="#add-event-section"]');
const addEventSection = document.querySelector('#add-event-section');

if (addEventLink && addEventSection) {
    addEventLink.addEventListener('click', event => {
        event.preventDefault(); // скасовує стрибок сторінки
        addEventSection.classList.toggle('visible'); // плавно показує / приховує форму
    });
}
