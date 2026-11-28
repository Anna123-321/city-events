// ЛР14 (Варіант 5): Локальний сервер на Node.js + Express
// Роздає статичні файли застосунку та API-ендпоінти: GET /api/events і GET /api/events/:id

const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Крок 4: Локальні дані домену (заміна Nager.Date API для офлайн-демонстрації)
const events = [
    {
        id: 'srv-1',
        title: 'Вистава «Ніч перед Різдвом»',
        category: 'theatre',
        date: '2026-12-24',
        location: 'Національний драматичний театр',
        description: 'Святкова комедійна постанова за мотивами класичної повісті.',
        imgSrc: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
    },
    {
        id: 'srv-2',
        title: 'Симфонічний вечір при свічках',
        category: 'concert',
        date: '2026-12-05',
        location: 'Міська філармонія',
        description: 'Шедеври класичної музики у виконанні камерного оркестру.',
        imgSrc: 'https://storage.concert.ua/JIK/4/A7/6a9a698bd5bea/5bed.jpg:v35-banner'
    },
    {
        id: 'srv-3',
        title: 'Виставка живопису «Форми міста»',
        category: 'art',
        date: '2026-12-18',
        location: 'Міська галерея мистецтв',
        description: 'Експозиція сучасного українського живопису та графіки.',
        imgSrc: 'https://life-art.com.ua/wp-content/uploads/2026/01/suchasnyj-zhyvopys-u-2020-h-yaki-styli-formuyut-mystecztvo-sogodni.png'
    },
    {
        id: 'srv-4',
        title: 'Зимовий джазовий концерт',
        category: 'concert',
        date: '2026-12-01',
        location: 'Палац мистецтв',
        description: 'Вечір різдвяного джазу та імпровізації від міського біг-бенду.',
        imgSrc: 'https://storage.concert.ua/JIK/4/A7/6a9a698bd5bea/5bed.jpg:v35-banner'
    },
    {
        id: 'srv-5',
        title: 'Прем’єра драми «Тіні забутих предків»',
        category: 'theatre',
        date: '2026-12-12',
        location: 'Театр юного глядача',
        description: 'Сучасне сценічне прочитання української класики.',
        imgSrc: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
    },
    {
        id: 'srv-6',
        title: 'Фотовиставка «Київ крізь об’єктив»',
        category: 'art',
        date: '2026-11-30',
        location: 'Арт-простір «Центр»',
        description: 'Архівні та сучасні світлини архітектури й вулиць столиці.',
        imgSrc: 'https://life-art.com.ua/wp-content/uploads/2026/01/suchasnyj-zhyvopys-u-2020-h-yaki-styli-formuyut-mystecztvo-sogodni.png'
    }
];

// Крок 7: Роздача статичних файлів (index.html, css/, js/) з кореня проєкту
app.use(express.static(__dirname));

// Крок 5: Ендпоінт списку подій (GET /api/events)
app.get('/api/events', (req, res) => {
    res.status(200).json(events);
});

// Крок 6: Ендпоінт деталей однієї події за id (GET /api/events/:id) або 404
app.get('/api/events/:id', (req, res) => {
    const foundEvent = events.find(item => String(item.id) === req.params.id);

    if (!foundEvent) {
        return res.status(404).json({
            error: `Подію з id "${req.params.id}" не знайдено`
        });
    }

    res.status(200).json(foundEvent);
});

// Крок 10: Обробка неіснуючих API-маршрутів (404 JSON)
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API-маршрут не знайдено' });
});

// Крок 8: Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
    console.log(`Список подій (API): http://localhost:${PORT}/api/events`);
});