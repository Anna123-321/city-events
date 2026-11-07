// Обрано фреймворк: Vue 3 (CDN, глобальна збірка)
// Обґрунтування вибору: Vue 3 дозволяє зберегти чистий HTML-шаблон без збірки Babel,
// забезпечує зручну роботу з обчислюваними властивостями (computed) для розрахунку днів
// та пропонує інтуїтивну декларативну реактивність.

const { createApp, computed } = Vue;

// Компонент EventCard із обчислюваним значенням (computed)

const EventCard = {
    name: 'EventCard',
    props: {
        title: { type: String, required: true },
        category: { type: String, required: true },
        date: { type: String, required: true },
        description: { type: String, default: '' },
        imgSrc: { type: String, default: '' }
    },
    setup(props) {
        //Обчислюване значення — кількість днів до події
        const daysLeftInfo = computed(() => {
            if (!props.date) return { text: 'Дата уточнюється', status: 'unknown' };

            // Приведення формату YYYY-MM-DD або DD.MM.YYYY до об'єкта Date
            let eventDateObj;
            if (props.date.includes('-')) {
                eventDateObj = new Date(props.date);
            } else if (props.date.includes('.')) {
                const parts = props.date.split('.');
                eventDateObj = new Date(parts[2], parts[1] - 1, parts[0]);
            } else {
                return { text: props.date, status: 'unknown' };
            }

            const today = new Date();
            // Скидання години для точного порівняння за календарними днями
            today.setHours(0, 0, 0, 0);
            eventDateObj.setHours(0, 0, 0, 0);

            const diffTime = eventDateObj.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 0) {
                return { text: 'Сьогодні!', status: 'today' };
            } else if (diffDays === 1) {
                return { text: 'Завтра', status: 'upcoming' };
            } else if (diffDays > 1) {
                return { text: `Через ${diffDays} дн.`, status: 'upcoming' };
            } else {
                return { text: `Минула (${Math.abs(diffDays)} дн. тому)`, status: 'past' };
            }
        });

        // Форматований підпис бейджа категорії
        const badgeLabel = computed(() => {
            const map = {
                theatre: 'Вистава',
                concert: 'Концерт',
                art: 'Виставка'
            };
            return map[props.category] || 'Подія';
        });

        return {
            daysLeftInfo,
            badgeLabel
        };
    },
    template: `
        <article :class="'event-' + category" :data-category="category">
            <img v-if="imgSrc" :src="imgSrc" :alt="title">
            <div class="card-meta">
                <span class="badge" :class="'badge-' + (category === 'concert' ? 'music' : category)">
                    {{ badgeLabel }}
                </span>
                <time class="event-date">{{ date }}</time>
                <!-- Похідне значення кількості днів -->
                <span class="days-left-badge" :class="daysLeftInfo.status">
                    {{ daysLeftInfo.text }}
                </span>
            </div>
            <h3>{{ title }}</h3>
            <p>{{ description }}</p>
        </article>
    `
};

//Головний застосунок Vue (реактивний стан, завантаження з API та події)

createApp({
    components: {
        EventCard
    },
    data() {
        return {
            //Масив перенесено у реактивний стан фреймворку
            events: [
                {
                    id: 1,
                    title: 'Вистава «Ніч перед Різдвом»',
                    category: 'theatre',
                    date: '2026-12-24',
                    description: 'Класична комедійна постанова Національного драматичного театру.',
                    imgSrc: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
                },
                {
                    id: 2,
                    title: 'Симфонічний вечір при свічках',
                    category: 'concert',
                    date: '2026-11-20',
                    description: 'Шедеври класичної музики у виконанні міського камерного оркестру.',
                    imgSrc: 'https://storage.concert.ua/JIK/4/A7/6a9a698bd5bea/5bed.jpg:v35-banner'
                },
                {
                    id: 3,
                    title: 'Виставка живопису «Форми міста»',
                    category: 'art',
                    date: '2026-11-15',
                    description: 'Експозиція робіт сучасних українських митців.',
                    imgSrc: 'https://life-art.com.ua/wp-content/uploads/2026/01/suchasnyj-zhyvopys-u-2020-h-yaki-styli-formuyut-mystecztvo-sogodni.png'
                }
            ],
            currentCategory: 'all',
            isFormVisible: false,
            isLoading: false,
            errorMessage: '',
            // Поля форми додавання
            newTitle: '',
            newCategory: '',
            newDate: ''
        };
    },
    computed: {
        // Декларативна фільтрація списку
        filteredEvents() {
            if (this.currentCategory === 'all') {
                return this.events;
            }
            return this.events.filter(item => item.category === this.currentCategory);
        }
    },
    methods: {
        toggleForm() {
            this.isFormVisible = !this.isFormVisible;
        },
        setCategory(cat) {
            this.currentCategory = cat;
        },
        //Додавання нової події реактивно (без жодного ручного querySelector)
        addEvent() {
            const newEventObj = {
                id: Date.now(),
                title: this.newTitle,
                category: this.newCategory,
                date: this.newDate,
                description: 'Нова подія, додана користувачем через реактивну форму.',
                imgSrc: 'https://dovidka.biz.ua/wp-content/uploads/2016/01/nich-pered-rizdvom-plan.jpg'
            };

            this.events.unshift(newEventObj);

            // Очищення полів форми
            this.newTitle = '';
            this.newCategory = '';
            this.newDate = '';
        },
        // Завантаження подій із API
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

                const mapped = data.map((item, index) => ({
                    id: 'api-' + index,
                    title: item.localName || item.name,
                    category: 'art',
                    date: item.date,
                    description: `Офіційне загальноміське свято: ${item.name}.`,
                    imgSrc: defaultImages[index % defaultImages.length]
                }));

                this.events = mapped;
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
    mounted() {
        console.log('Vue 3 застосунок успішно змонтовано до #app');
    }
}).mount('#app');