// ==========================================================================
// Практична робота №7 (Варіант 5: Афіша культурних подій міста)
// ==========================================================================

// Крок 2. Програмне видалення статичного прикладу через .remove()
const staticCard = document.querySelector('.static-card');
if (staticCard) {
    staticCard.remove();
}

// Дані варіанта 5 з розширеними полями для повної розмітки карток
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

// Крок 3. Вибір контейнера для карток через querySelector
const listContainer = document.querySelector('#events-list');

// Крок 4–7. Функція рендеру списку подій у DOM
function renderEvents(eventsList) {
    // Очищення наявного вмісту контейнера
    listContainer.innerHTML = '';

    eventsList.forEach(eventItem => {
        // Крок 5. Створення елемента article для картки
        const card = document.createElement('article');

        // Крок 6. Додавання класу за категорією та встановлення data-атрибута
        card.classList.add('event-' + eventItem.category);
        card.dataset.category = eventItem.category;

        // Створення та заповнення зображення
        const img = document.createElement('img');
        img.src = eventItem.imgSrc;
        img.alt = eventItem.title;

        // Створення блоку метаданих (бейдж + дата)
        const metaDiv = document.createElement('div');
        metaDiv.classList.add('card-meta');

        const badge = document.createElement('span');
        badge.classList.add('badge', eventItem.badgeClass);
        badge.textContent = eventItem.badge;

        const date = document.createElement('time');
        date.classList.add('event-date');
        date.textContent = eventItem.date;

        metaDiv.append(badge, date);

        // Створення заголовка (h3)
        const title = document.createElement('h3');
        title.textContent = eventItem.title;

        // Створення текстового опису (p)
        const description = document.createElement('p');
        description.textContent = eventItem.description;

        // Збирання картки та Крок 7: додавання в контейнер списку
        card.append(img, metaDiv, title, description);
        listContainer.append(card);
    });
}

// Крок 8. Виклик функції рендеру під час завантаження сторінки
renderEvents(events);

// Крок 9. Оновлення підсумкового елемента поза списком (кількість подій)
const eventsCountElement = document.querySelector('#events-count');
if (eventsCountElement) {
    eventsCountElement.textContent = 'Усього активних подій в афіші: ' + events.length;
}

// ==========================================================================
// Логіка з практичної роботи №6 (виведення в консоль DevTools)
// ==========================================================================
function getCategoryLabel(category) {
    if (category === 'theatre') {
        return 'Театральна вистава';
    } else if (category === 'concert') {
        return 'Музичний концерт';
    } else if (category === 'art') {
        return 'Художня виставка';
    } else {
        return 'Інша культурна подія';
    }
}

function printEventsByCategory(eventsList, targetCategory) {
    console.log('\n--- Події у категорії "' + targetCategory + '" ---');
    let count = 0;

    for (const event of eventsList) {
        if (event.category === targetCategory) {
            const categoryDescription = getCategoryLabel(event.category);
            console.log('• ' + event.title + ' [Тип: ' + categoryDescription + ']');
            count++;
        }
    }
    console.log('Знайдено подій: ' + count + ' із ' + eventsList.length);
}

const shorten = (text, n) => (text.length > n ? text.slice(0, n) + '...' : text);

console.log('Список подій афіші сайту:', events);
printEventsByCategory(events, 'theatre');
printEventsByCategory(events, 'concert');
printEventsByCategory(events, 'art');

const eventTitle = events[2].title;
console.log('\n--- Демонстрація стрілкової функції shorten ---');
console.log('Оригінальна назва:', eventTitle);
console.log('Скорочено до 25 символів:', shorten(eventTitle, 25));
console.log('Скорочено до 15 символів:', shorten(eventTitle, 15));