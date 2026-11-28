// Локальні сховища даних: localStorage та IndexedDB
// Сховище IndexedDB: "savedEvents", keyPath: "id"
// Поля запису: id, date, name, location

const { createApp, computed, ref, onMounted, watch } = Vue;

// Ключі для localStorage (Крок 2, Крок 8)
const LS_ALL_EVENTS_KEY = 'cityEvents_all';
const LS_SAVED_EVENTS_KEY = 'cityEvents_saved_legacy';
const LS_MIGRATED_FLAG = 'cityEvents_migratedToIndexedDB';

// Параметри бази даних IndexedDB (Крок 5: Варіант 5)
const DB_NAME = 'CityEventsDB';
const DB_VERSION = 1;
const STORE_NAME = 'savedEvents';

// Функції збереження та читання з localStorage (JSON.stringify / parse)
function saveToLocalStorage(key, items) {
    try {
        localStorage.setItem(key, JSON.stringify(items));
    } catch (error) {
        console.error('Помилка запису в localStorage:', error);
    }
}

function loadFromLocalStorage(key) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch (error) {
        console.error('Пошкоджені дані в localStorage:', error);
        return null;
    }
}

// Ініціалізація тестового запису в localStorage для демонстрації одноразової міграції (Крок 8)
if (!localStorage.getItem(LS_MIGRATED_FLAG) && !localStorage.getItem(LS_SAVED_EVENTS_KEY)) {
    saveToLocalStorage(LS_SAVED_EVENTS_KEY, [
        {
            id: 1,
            date: '2026-12-24',
            name: 'Вистава «Ніч перед Різдвом»',
            location: 'Національний драматичний театр'
        }
    ]);
}

//Відкриття та ініціалізація бази даних IndexedDB (openDB)
function openDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            reject(new Error('Ваш браузер не підтримує IndexedDB або її заблоковано.'));
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        // Створення об'єктного сховища "savedEvents" з ключем keyPath: "id"
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                console.log(`Створено об'єктне сховище IndexedDB: "${STORE_NAME}" (keyPath: "id")`);
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

//CRUD-операції для роботи з об'єктним сховищем "savedEvents"

// Додавання або оновлення обраної події (Create / Update через put)
async function putSavedEventDB(eventRecord) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        // Крок 1 (Варіант 5): зберігаємо рівно поля id, date, name, location
        tx.objectStore(STORE_NAME).put({
            id: eventRecord.id,
            date: eventRecord.date,
            name: eventRecord.name,
            location: eventRecord.location
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

// Отримання всіх збережених подій (Read через getAll)
async function getAllSavedEventsDB() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const request = tx.objectStore(STORE_NAME).getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Видалення події зі збережених за її id (Delete через delete)
async function deleteSavedEventDB(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

//Одноразова міграція даних із localStorage в IndexedDB
async function migrateFromLocalStorageToIndexedDB() {
    const isAlreadyMigrated = localStorage.getItem(LS_MIGRATED_FLAG) === 'true';
    if (isAlreadyMigrated) return;

    const currentDBItems = await getAllSavedEventsDB();
    const legacyItems = loadFromLocalStorage(LS_SAVED_EVENTS_KEY);

    if (currentDBItems.length === 0 && Array.isArray(legacyItems) && legacyItems.length > 0) {
        console.log('Виконується одноразова міграція обраних подій із localStorage в IndexedDB...', legacyItems);
        for (const item of legacyItems) {
            await putSavedEventDB({
                id: item.id,
                date: item.date || 'Дата не вказана',
                name: item.name || item.title || 'Подія',
                location: item.location || 'Міський культурний центр'
            });
        }
        console.log('Міграцію в IndexedDB успішно завершено!');
    }

    // Позначаємо прапорцем, щоб міграція не дублювалася при наступних запусках
    localStorage.setItem(LS_MIGRATED_FLAG, 'true');
}

// Компонент EventCard (ЛР10 + ЛР11 + ЛР12: прогрес-бар днів до події)
const EventCard = {
    name: 'EventCard',
    props: {
        id: { type: [Number, String], required: true },
        title: { type: String, required: true },
        category: { type: String, required: true },
        date: { type: String, required: true },
        location: { type: String, default: 'Центральна сцена міста' },
        description: { type: String, default: '' },
        imgSrc: { type: String, default: '' },
        isSaved: { type: Boolean, default: false }
    },
    emits: ['toggle-save'],
    setup(props) {
        // Розрахунок кількості днів і відсотка наближення події (Крок 4, Варіант 5)
        const daysLeftInfo = computed(() => {
            if (!props.date) {
                return { text: 'Дата уточнюється', status: 'unknown', percent: 0, progressText: '—' };
            }

            let eventDateObj;
            if (props.date.includes('-')) {
                eventDateObj = new Date(props.date);
            } else if (props.date.includes('.')) {
                const parts = props.date.split('.');
                eventDateObj = new Date(parts[2], parts[1] - 1, parts[0]);
            } else {
                return { text: props.date, status: 'unknown', percent: 0, progressText: '—' };
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            eventDateObj.setHours(0, 0, 0, 0);

            const diffTime = eventDateObj.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            // 60 днів = шкала наближення події (що ближче подія, то більший відсоток)
            const maxWindowDays = 60;

            if (diffDays === 0) {
                return { text: 'Сьогодні!', status: 'today', percent: 100, progressText: 'Подія вже сьогодні (100%)' };
            }
            if (diffDays === 1) {
                return { text: 'Завтра', status: 'soon', percent: 97, progressText: 'Залишився 1 день (97%)' };
            }
            if (diffDays > 1 && diffDays <= 7) {
                const pct = Math.round(((maxWindowDays - diffDays) / maxWindowDays) * 100);
                return { text: `Через ${diffDays} дн.`, status: 'soon', percent: pct, progressText: `Скоро! (${pct}%)` };
            }
            if (diffDays > 7) {
                const clamped = Math.min(diffDays, maxWindowDays);
                const pct = Math.max(8, Math.round(((maxWindowDays - clamped) / maxWindowDays) * 100));
                return { text: `Через ${diffDays} дн.`, status: 'upcoming', percent: pct, progressText: `Наближення: ${pct}%` };
            }
            return { text: `Минула (${Math.abs(diffDays)} дн. тому)`, status: 'past', percent: 100, progressText: 'Подія завершилась' };
        });

        // Реактивна ширина для запуску CSS transition після рендеру картки
        const animatedWidth = ref(0);

        const triggerProgressAnimation = () => {
            animatedWidth.value = 0;
            requestAnimationFrame(() => {
                setTimeout(() => {
                    animatedWidth.value = daysLeftInfo.value.percent;
                }, 40);
            });
        };

        onMounted(triggerProgressAnimation);
        watch(() => props.date, triggerProgressAnimation);

        const badgeLabel = computed(() => {
            const map = { theatre: 'Вистава', concert: 'Концерт', art: 'Виставка' };
            return map[props.category] || 'Подія';
        });

        return { daysLeftInfo, animatedWidth, badgeLabel };
    },
    template: `
        <article :class="'event-' + category" :data-category="category">
            <img v-if="imgSrc" :src="imgSrc" :alt="title">
            <div class="card-meta">
                <span class="badge" :class="'badge-' + (category === 'concert' ? 'music' : category)">
                    {{ badgeLabel }}
                </span>
                <time class="event-date">{{ date }}</time>
                <span class="days-left-badge" :class="daysLeftInfo.status">
                    {{ daysLeftInfo.text }}
                </span>
            </div>
            <h3>{{ title }}</h3>
            <div class="event-location">📍 {{ location }}</div>

            <!-- ЛР12 (Варіант 5): Анімований прогрес-індикатор «днів до події» -->
            <div class="event-progress-wrapper">
                <div class="event-progress-label">
                    <span>До події</span>
                    <span>{{ daysLeftInfo.progressText }}</span>
                </div>
                <div class="event-progress-track">
                    <div 
                        class="event-progress-fill" 
                        :class="daysLeftInfo.status"
                        :style="{ width: animatedWidth + '%' }">
                    </div>
                </div>
            </div>

            <p>{{ description }}</p>
            <div class="card-actions">
                <a :href="'#/events/' + id" data-link class="details-link">
                    Детальніше →
                </a>
                <button 
                    type="button" 
                    class="fav-btn" 
                    :class="{ saved: isSaved }"
                    @click="$emit('toggle-save')">
                    {{ isSaved ? '★ В обраному (Видалити)' : '☆ Додати в обране' }}
                </button>
            </div>
        </article>
    `
};

// Початкові події за замовчуванням
const DEFAULT_EVENTS = [
    {
        id: 1,
        title: 'Вистава «Ніч перед Різдвом»',
        category: 'theatre',
        date: '2026-11-23',
        location: 'Національний драматичний театр',
        description: 'Класична комедійна постанова Національного драматичного театру.',
        imgSrc: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
    },
    {
        id: 2,
        title: 'Симфонічний вечір при свічках',
        category: 'concert',
        date: '2026-11-26',
        location: 'Міська філармонія',
        description: 'Шедеври класичної музики у виконанні міського камерного оркестру.',
        imgSrc: 'https://storage.concert.ua/JIK/4/A7/6a9a698bd5bea/5bed.jpg:v35-banner'
    },
    {
        id: 3,
        title: 'Виставка живопису «Форми міста»',
        category: 'art',
        date: '2026-12-24',
        location: 'Міська галерея мистецтв',
        description: 'Експозиція робіт сучасних українських митців.',
        imgSrc: 'https://life-art.com.ua/wp-content/uploads/2026/01/suchasnyj-zhyvopys-u-2020-h-yaki-styli-formuyut-mystecztvo-sogodni.png'
    }
];
//Клієнтська маршрутизація (Hash-based роутинг)
// Маршрути: "/" (головна), "/events/:id" (деталі події), "/saved" (обрані з IndexedDB)
const routes = [
    { path: '/', name: 'home' },
    { path: '/events/:id', name: 'detail' },
    { path: '/saved', name: 'saved' }
];

// Крок 4: Зіставлення поточного шляху з патернами та витягування параметра :id
function matchRoute(path) {
    const cleanPath = path.split('?')[0];
    const pathParts = cleanPath.split('/').filter(Boolean);

    for (const route of routes) {
        const routeParts = route.path.split('/').filter(Boolean);
        if (routeParts.length !== pathParts.length) continue;

        const params = {};
        const isMatch = routeParts.every((part, i) => {
            if (part.startsWith(':')) {
                params[part.slice(1)] = decodeURIComponent(pathParts[i]);
                return true;
            }
            return part === pathParts[i];
        });

        if (isMatch) return { name: route.name, params };
    }

    return null; // Маршрут не знайдено -> 404
}

// Крок 6: Програмна навігація без перезавантаження сторінки
function navigate(hashUrl) {
    const targetHash = hashUrl.startsWith('#') ? hashUrl : '#' + hashUrl;
    if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
    }
}

// Головний застосунок Vue 3
createApp({
    components: { EventCard },
    data() {
        return {
            // завантажуємо список подій із localStorage або беремо дефолтний
            events: loadFromLocalStorage(LS_ALL_EVENTS_KEY) || DEFAULT_EVENTS,
            // список обраних подій з IndexedDB (поля: id, date, name, location)
            savedEvents: [],
            currentCategory: 'all',
            isFormVisible: false,
            isAnimationPaused: false,
            currentRoute: 'home',
            currentPath: '/',
            routeParams: {},
            isLoading: false,
            errorMessage: '',
            dbErrorMessage: '',
            // Поля форми
            newTitle: '',
            newCategory: '',
            newLocation: '',
            newDate: ''
        };
    },
    computed: {
        filteredEvents() {
            if (this.currentCategory === 'all') return this.events;
            return this.events.filter(item => item.category === this.currentCategory);
        },
        // Крок 8 (Варіант 5): Пошук деталей події за :id без повторного fetch-запиту
        selectedEventDetail() {
            const targetId = String(this.routeParams.id);
            const fromAll = this.events.find(item => String(item.id) === targetId);
            if (fromAll) return fromAll;

            const fromSaved = this.savedEvents.find(item => String(item.id) === targetId);
            if (fromSaved) {
                return {
                    id: fromSaved.id,
                    title: fromSaved.name,
                    date: fromSaved.date,
                    location: fromSaved.location,
                    category: 'Обрана подія',
                    description: 'Подію завантажено зі збереженого сховища IndexedDB.'
                };
            }
            return null;
        },
    },
    methods: {
        toggleForm() {
            this.isFormVisible = !this.isFormVisible;
        },
        openFormOnHome() {
            this.isFormVisible = true;
        },
        // Крок 7: Синхронізація поточного маршруту з location.hash
        syncRoute() {
            const rawPath = window.location.hash.slice(1) || '/';
            this.currentPath = rawPath;
            const matched = matchRoute(rawPath);

            if (matched) {
                this.currentRoute = matched.name;
                this.routeParams = matched.params;
            } else {
                this.currentRoute = '404';
                this.routeParams = {};
            }
        },
        toggleAnimations() {
            this.isAnimationPaused = !this.isAnimationPaused;
        },
        setCategory(cat) {
            this.currentCategory = cat;
        },
        // Перевірка, чи подія вже збережена в IndexedDB
        isEventSaved(eventId) {
            return this.savedEvents.some(item => item.id === eventId);
        },
        // Додавання нової події через форму + збереження у localStorage
        addEvent() {
            const newEventObj = {
                id: Date.now(),
                title: this.newTitle,
                category: this.newCategory,
                date: this.newDate,
                location: this.newLocation || 'Центральний будинок культури',
                description: 'Нова подія, додана користувачем та збережена в localStorage.',
                imgSrc: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
            };

            this.events.unshift(newEventObj);
            // Зберігаємо оновлений масив подій у localStorage, щоб він не зникав після F5
            saveToLocalStorage(LS_ALL_EVENTS_KEY, this.events);

            this.newTitle = '';
            this.newCategory = '';
            this.newLocation = '';
            this.newDate = '';
        },
        // Додавання / видалення події в обране (IndexedDB)
        async toggleSaveEvent(eventItem) {
            try {
                if (this.isEventSaved(eventItem.id)) {
                    await deleteSavedEventDB(eventItem.id);
                } else {
                    const recordToSave = {
                        id: eventItem.id,
                        date: eventItem.date,
                        name: eventItem.title,
                        location: eventItem.location || 'Головна площа міста'
                    };
                    await putSavedEventDB(recordToSave);
                }
                // Оновлюємо реактивний список із IndexedDB після кожної CRUD-операції
                this.savedEvents = await getAllSavedEventsDB();
                saveToLocalStorage(LS_SAVED_EVENTS_KEY, this.savedEvents);
            } catch (error) {
                console.error('Помилка запису в IndexedDB:', error);
                this.dbErrorMessage = 'Не вдалося оновити список обраних подій у базі даних.';
            }
        },
        // Видалення події безпосередньо зі списку обраного в бічній панелі
        async removeSavedEvent(id) {
            try {
                await deleteSavedEventDB(id);
                this.savedEvents = await getAllSavedEventsDB();
                saveToLocalStorage(LS_SAVED_EVENTS_KEY, this.savedEvents);
            } catch (error) {
                console.error('Помилка видалення з IndexedDB:', error);
                this.dbErrorMessage = 'Не вдалося видалити подію зі сховища.';
            }
        },
        // Завантаження подій із API (Практикум 9) зі збереженням у localStorage
        async fetchEvents() {
            this.isLoading = true;
            this.errorMessage = '';

            try {
                const response = await fetch('https://date.nager.at/api/v3/PublicHolidays/2026/UA');
                if (!response.ok) {
                    throw new Error(response.status === 404 ? 'Дані про події не знайдено (404)' : `Код ${response.status}`);
                }
                const data = await response.json();

                const defaultImages = [
                    'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg',
                    'https://storage.concert.ua/JIK/4/A7/6a9a698bd5bea/5bed.jpg:v35-banner',
                    'https://life-art.com.ua/wp-content/uploads/2026/01/suchasnyj-zhyvopys-u-2020-h-yaki-styli-formuyut-mystecztvo-sogodni.png'
                ];

                const locations = [
                    'Майдан Незалежності / Головна сцена',
                    'Міський парк культури та відпочинку',
                    'Центральний палац урочистих подій'
                ];

                const mapped = data.map((item, index) => ({
                    id: 'api-2026-' + index,
                    title: item.localName || item.name,
                    category: 'art',
                    date: item.date,
                    location: locations[index % locations.length],
                    description: `Офіційне загальноміське свято: ${item.name}.`,
                    imgSrc: defaultImages[index % defaultImages.length]
                }));

                this.events = mapped;
                saveToLocalStorage(LS_ALL_EVENTS_KEY, this.events);
            } catch (err) {
                console.error(err);
                this.errorMessage = !navigator.onLine 
                    ? 'Відсутнє інтернет-з’єднання (режим Offline).' 
                    : 'Не вдалося завантажити події з API.';
            } finally {
                this.isLoading = false;
            }
        }
    },
    // Ініціалізація сховища, міграція та завантаження даних при старті
    async mounted() {
        // Зберігаємо початковий список у localStorage, якщо він ще не був записаний
        saveToLocalStorage(LS_ALL_EVENTS_KEY, this.events);

        try {
            await migrateFromLocalStorageToIndexedDB();
            this.savedEvents = await getAllSavedEventsDB();
            console.log('Дані успішно завантажено з IndexedDB (savedEvents):', this.savedEvents);
        } catch (error) {
            // Крок 11: Обробка помилки відкриття бази даних IndexedDB
            console.error('Помилка доступу до IndexedDB:', error);
            this.dbErrorMessage = 'Локальна база даних IndexedDB недоступна (можливо, увімкнено приватний режим перегляду).';
        }
        // Ініціалізація роутера та перехоплення кліків по [data-link] (Кроки 6–7)
        this.syncRoute();
        window.addEventListener('hashchange', this.syncRoute);

        document.addEventListener('click', (event) => {
            const link = event.target.closest('a[data-link]');
            if (!link) return;
            event.preventDefault();
            navigate(link.getAttribute('href'));
        });
    }
}).mount('#app');