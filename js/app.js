console.log('script.js підключено');

// Крок 4. Оголошення даних
const events = [
    { title: 'Вистава «Ніч перед Різдвом»', category: 'theatre' },
    { title: 'Симфонічний вечір при свічках', category: 'concert' },
    { title: 'Виставка сучасного живопису «Форми міста»', category: 'art' }
];

// Крок 6. Функція з умовною класифікацією
// Приймає ідентифікатор категорії та повертає повну текстову назву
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

// Крок 5. Обробка даних циклом 
// Знаходить та виводить події вказаної категорії й загальний підсумок
function printEventsByCategory(eventsList, targetCategory) {
    console.log(`\n--- Події у категорії "${targetCategory}" ---`);
    let count = 0;

    for (const event of eventsList) {
        if (event.category === targetCategory) {
            const categoryDescription = getCategoryLabel(event.category);
            console.log(`• ${event.title} [Тип: ${categoryDescription}]`);
            count++;
        }
    }
    console.log(`Знайдено подій: ${count} із ${eventsList.length}`);
}

// Стрілкова функція скорочення тексту 
// Якщо текст довший за n символів, обрізає його і додає три крапки '...'
const shorten = (text, n) => (text.length > n ? text.slice(0, n) + '...' : text);

// Демонстрація роботи в консолі браузера
console.log('Список подій афіші сайту:', events);

// Виклики циклу та умови (Кроки 5 та 6)
printEventsByCategory(events, 'theatre');
printEventsByCategory(events, 'concert');
printEventsByCategory(events, 'art');

// Демонстрація роботи стрілкової функції shorten (Крок 7)
console.log('\n--- Демонстрація стрілкової функції shorten ---');
const eventTitle = events[2].title; // «Виставка сучасного живопису «Форми міста»»
console.log('Оригінальна назва:', eventTitle);
console.log('Скорочено до 25 символів:', shorten(eventTitle, 25));
console.log('Скорочено до 15 символів:', shorten(eventTitle, 15));