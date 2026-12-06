tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                vzp: {
                    bg: '#0d0d0d',
                    card: '#121212',
                    cardHover: '#181818',
                    border: '#222222',
                    borderLight: '#333333',
                    orange: '#ff6600',
                    orangeHover: '#ff5500',
                    orangeMuted: 'rgba(255, 102, 0, 0.15)',
                    textMuted: '#888888',
                    textSecondary: '#aaaaaa'
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace']
            }
        }
    }
};

const DATA_PATHS = {
    dashboard: 'data/dashboard.json',
    roster: 'data/roster.json',
    fleet: 'data/fleet.json',
    routes: 'data/routes.json',
    statute: 'data/statute.json',
    acts: 'data/acts.json',
    memo: 'data/memo.json'
};

const DEFAULT_DRESSCODE_IMAGES = {
    male: 'assets/dresscode/male.png',
    female: 'assets/dresscode/female.png'
};

const DEFAULT_DRESSCODE_DATA = {
    heading: 'ДРЕСС-КОД ПОДРАЗДЕЛЕНИЯ',
    subtitle: 'Уставная форма личного состава — нажмите на изображение для просмотра крупно',
    variants: {
        male: {
            label: 'Мужской комплект',
            image: 'assets/dresscode/male.png',
            summary: 'В разработке',
            items: [
                'Головной убор: тактическая кепка с гарнитурой',
                'Верх: камуфляжный реглан со знаками отличия',
                'Пояс: разгрузочный ремень, подсумки, аптечка',
                'Низ и обувь: тактические брюки и высокие берцы'
            ]
        },
        female: {
            label: 'Женский комплект',
            image: 'assets/dresscode/female.png',
            summary: 'В разработке',
            items: [
                'Головной убор: тёмная кепка + гарнитура / очки',
                'Верх: камуфляжный реглан уставного образца',
                'Пояс и низ: поясной ремень, тактические брюки',
                'Обувь: тактические ботинки'
            ]
        }
    }
};

const DEFAULT_ROUTES_DATA = {
    title: 'МАРШРУТЫ ПАТРУЛИРОВАНИЯ USAF',
    subtitle: 'Утверждённые воздушные и наземные маршруты патрулирования, зоны ответственности и доклады по тен-кодам',
    routes: [
        {
            code: 'FZ-1',
            title: 'Патруль FZ и прилегающей к ней территории',
            category: 'Наземный / Воздушный',
            image: 'assets/routes/fz-1.png',
            badge: 'Fort-Zancudo 1 (FZ-1)',
            description: 'Контроль периметра Форта-Занкудо, взлётно-посадочной полосы и прилегающих подступов.'
        },
        {
            code: 'TR-1',
            title: 'Тренировочный патруль на вертолете',
            category: 'Винтокрылая техника',
            image: 'assets/routes/tr-1.png',
            badge: 'Training-route 1 (TR-1)',
            description: 'Учебный полёт вдоль побережья и горного хребта с отработкой маневрирования и контроля высот.'
        },
        {
            code: 'TR-2',
            title: 'Тренировочный патруль на самолете',
            category: 'Авиация / Маршрут A–E',
            image: 'assets/routes/tr-2.png',
            badge: 'Training-route 2 (TR-2)',
            description: 'Контрольный полёт по точкам: A (Форт-Занкудо) → B (Аэропорт Los-Santos) → C (Авианосец) → D (Аэропорт Cayo-Perico) → E (Аэропорт Sandy-Shores).'
        },
        {
            code: 'B-1',
            title: 'Патруль округа Блейн',
            category: 'Округ Блейн',
            image: 'assets/routes/b-1.png',
            badge: 'Blaine (B-1)',
            description: 'Обход удалённых районов, побережья и воздушного пространства округа Блейн.'
        },
        {
            code: 'MLS',
            title: 'Патруль во время ВПФ',
            category: 'Военное положение',
            image: 'assets/routes/mls.png',
            badge: 'Martial-Law (MLS)',
            description: 'Усиленное патрулирование в радиусе действия режима ВПФ с мониторингом точек массового скопления.'
        }
    ],
    tenCodes: [
        { code: '10-130', meaning: 'Сопровождение поставки' },
        { code: '10-131', meaning: 'Начало патруля' },
        { code: '10-132', meaning: 'Конец патруля' },
        { code: '10-133', meaning: 'Замечено нарушение на FZ' },
        { code: '10-134', meaning: 'Состояние патруля стабильно' },
        { code: '10-150', meaning: 'Запрашиваю разрешение на взлёт' },
        { code: '10-159', meaning: 'Запрашиваю разрешение на посадку' }
    ],
    example: 'POGODA (позывной) FG (воздушный транспорт) FZ-1 (маршрут) 10-131 (тен код)'
};

const SPOT_META = {
    'ВП/S1': { label: 'Сектор ВП/S1', sector: 'S1' },
    'S2': { label: 'Сектор S2', sector: 'S2' },
    'S3': { label: 'Сектор S3', sector: 'S3' },
    'S4': { label: 'Сектор S4', sector: 'S4' },
    'S5': { label: 'Сектор S5', sector: 'S5' },
    'HANGAR 0101': { label: 'Ангар HANGAR 0101', sector: 'HANGAR 0101' },
    'S6': { label: 'Сектор S6', sector: 'S6' },
    'G6': { label: 'Стоянка G6', sector: 'G6' },
    'G7': { label: 'Стоянка G7', sector: 'G7' },
    '25': { label: 'Позиция №25 (S3)', sector: 'S3', spotNum: '25' },
    '24': { label: 'Позиция №24 (S3)', sector: 'S3', spotNum: '24' },
    '34': { label: 'Позиция №34 (S3)', sector: 'S3', spotNum: '34' },
    '23': { label: 'Позиция №23 (S4)', sector: 'S4', spotNum: '23' },
    '35': { label: 'Позиция №35 (HANGAR 0101)', sector: 'HANGAR 0101', spotNum: '35' },
    '36': { label: 'Позиция №36 (HANGAR 0101)', sector: 'HANGAR 0101', spotNum: '36' },
    '47': { label: 'Позиция №47 (G6)', sector: 'G6', spotNum: '47' },
    '49': { label: 'Позиция №49 (S6)', sector: 'S6', spotNum: '49' },
    '50': { label: 'Позиция №50 (S6)', sector: 'S6', spotNum: '50' },
    '48': { label: 'Позиция №48 (S6)', sector: 'S6', spotNum: '48' }
};