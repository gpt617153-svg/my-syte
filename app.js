// Словари локализации
const translations = {
    ru: {
        title: "Создай профессиональное резюме и портфолио за минуты",
        subtitle: "Локальный интеллектуальный модуль оптимизирует ваш опыт и создаст потрясающее онлайн-портфолио.",
        formTitle: "Заполнение данных",
        generateBtn: "Сгенерировать с ИИ ✨",
        generating: "ИИ анализирует и улучшает текст...",
        photoLabel: "Фото профиля (JPG/PNG, до 1MB)",
        labels: { fullName: "Имя и Фамилия", profession: "Профессия / Должность", city: "Город", phone: "Телефон", email: "Email", languages: "Владение языками", skills: "Навыки (через запятую)", education: "Образование", experience: "Опыт работы", projects: "Проекты" },
        sections: { about: "Обо мне", experience: "Опыт работы", education: "Образование", projects: "Проекты", skills: "Профессиональные навыки" }
    },
    kz: {
        title: "Кәсіби түйіндеме мен портфолионы бірнеше минутта жасаңыз",
        subtitle: "Локальды интеллектуалды модуль сіздің тәжірибеңізді оңтайландырады және заманауи стильде тамаша онлайн-портфолио жасайда.",
        formTitle: "Мәліметтерді толтыру",
        generateBtn: "AI арқылы жасау ✨",
        generating: "AI мәтінді талдау үстінде...",
        photoLabel: "Профиль суреті (JPG/PNG, 1MB дейін)",
        labels: { fullName: "Аты-жөні", profession: "Профессия / Лауазымы", city: "Қала", phone: "Телефон", email: "Email", languages: "Тілдерді білу", skills: "Дағдылар (үтір арқылы)", education: "Білім", experience: "Жұмыс тәжірибесі", projects: "Жобалар" },
        sections: { about: "Мен туралы", experience: "Жұмыс тәжірибесі", education: "Білім", projects: "Жобалар", skills: "Кәсіби дағдылар" }
    }
};

let currentLang = 'ru';
let userPhotoBase64 = ""; // Глобальная переменная для фото

function setLanguage(lang) {
    currentLang = lang;
    document.getElementById('btn-ru').classList.toggle('active', lang === 'ru');
    document.getElementById('btn-kz').classList.toggle('active', lang === 'kz');
    
    document.getElementById('hero-title').innerText = translations[lang].title;
    document.getElementById('hero-subtitle').innerText = translations[lang].subtitle;
    document.getElementById('form-title').innerText = translations[lang].formTitle;
    document.getElementById('submit-btn').innerText = translations[lang].generateBtn;
    document.getElementById('label-photo').innerText = translations[lang].photoLabel;

    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.getAttribute('data-key').split('.')[1];
        el.innerText = translations[lang].labels[key];
    });
}

document.getElementById('btn-ru').addEventListener('click', () => setLanguage('ru'));
document.getElementById('btn-kz').addEventListener('click', () => setLanguage('kz'));

const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    themeToggle.innerText = isDark ? '🌙 Dark' : '☀️ Light';
});

// Слушатель загрузки фото
document.getElementById('photo-input').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        if (file.size > 1024 * 1024) {
            alert(currentLang === 'ru' ? "Файл слишком большой! Выберите фото до 1 МБ." : "Файл тым үлкен! 1 МБ-қа дейінгі суретті таңдаңыз.");
            this.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = function(event) {
            userPhotoBase64 = event.target.result;
            localStorage.setItem('user_cv_photo', userPhotoBase64);
        };
        reader.readAsDataURL(file);
    }
});

const form = document.getElementById('resume-form');
form.addEventListener('input', () => {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    localStorage.setItem('raw_cv_data', JSON.stringify(data));
});

window.addEventListener('DOMContentLoaded', () => {
    // Загрузка текстовых данных
    const saved = localStorage.getItem('raw_cv_data');
    if (saved) {
        const data = JSON.parse(saved);
        Object.keys(data).forEach(key => {
            if(form.elements[key]) form.elements[key].value = data[key];
        });
    }
    // Загрузка сохранённого фото
    const savedPhoto = localStorage.getItem('user_cv_photo');
    if (savedPhoto) {
        userPhotoBase64 = savedPhoto;
    }
    // Загрузка сгенерированного резюме
    const savedAI = localStorage.getItem('ai_cv_output');
    if (savedAI) renderPortfolio(JSON.parse(savedAI));
});

// Симуляция работы ИИ
document.getElementById('submit-btn').addEventListener('click', () => {
    const btn = document.getElementById('submit-btn');
    const formData = new FormData(form);
    const rawData = Object.fromEntries(formData.entries());

    btn.disabled = true;
    btn.innerText = translations[currentLang].generating;

    setTimeout(() => {
        const aiResult = {
            fullName: rawData.fullName || (currentLang === 'ru' ? "Иван Иванов" : "Алихан Сұлтанов"),
            profession: rawData.profession || "Специалист",
            city: rawData.city || "",
            phone: rawData.phone || "",
            email: rawData.email || "",
            aboutMe: rawData.experience 
                ? (currentLang === 'ru' ? `Целеустремленный специалист в сфере "${rawData.profession}". Обладаю практическим опытом, нацелен на профессиональный рост и эффективное решение бизнес-задач.` : `"${rawData.profession}" саласындағы маман. Тәжірибелі, кәсіби өсуге және бизнес-міндеттерді тиімді шешуге бағытталғанмын.`)
                : "",
            education: rawData.education,
            experience: rawData.experience,
            skills: rawData.skills ? rawData.skills.split(',').map(s => s.trim()) : [],
            projects: rawData.projects
        };
        
        localStorage.setItem('ai_cv_output', JSON.stringify(aiResult));
        renderPortfolio(aiResult);

        btn.disabled = false;
        btn.innerText = translations[currentLang].generateBtn;
    }, 1200);
});

function renderPortfolio(data) {
    const output = document.getElementById('portfolio-output');
    document.getElementById('actions-bar').style.display = 'flex';
    const t = translations[currentLang];

    const skillsHTML = data.skills.length > 0 
        ? data.skills.map(s => `<span class="skill-badge">${s}</span>`).join('')
        : `<span class="skill-badge">CSS3</span><span class="skill-badge">HTML5</span><span class="skill-badge">JavaScript</span>`;

    output.innerHTML = `
        <div class="cv-header">
            <div style="flex: 1;">
                <div class="cv-name">${data.fullName}</div>
                <div class="cv-title">${data.profession}</div>
                <div class="cv-title" style="font-size:14px; font-weight:normal; color: var(--text-muted);">📍 ${data.city}</div>
                <div class="cv-contacts">
                    <div>📞 ${data.phone}</div>
                    <div>✉️ ${data.email}</div>
                </div>
            </div>
            ${userPhotoBase64 ? `<div><img src="${userPhotoBase64}" class="cv-avatar" alt="Avatar"></div>` : ''}
        </div>
        
        ${data.aboutMe ? `<div class="cv-section"><h3>${t.sections.about}</h3><p>${data.aboutMe}</p></div>` : ''}
        
        <div class="cv-section">
            <h3>${t.sections.skills}</h3>
            <div class="skills-container">${skillsHTML}</div>
        </div>

        ${data.experience ? `<div class="cv-section"><h3>${t.sections.experience}</h3><p>${data.experience}</p></div>` : ''}
        ${data.projects ? `<div class="cv-section"><h3>${t.sections.projects}</h3><p>${data.projects}</p></div>` : ''}
        ${data.education ? `<div class="cv-section"><h3>${t.sections.education}</h3><p>${data.education}</p></div>` : ''}
    `;
}

document.getElementById('btn-pdf').addEventListener('click', () => window.print());
document.getElementById('btn-share').addEventListener('click', () => {
    navigator.clipboard.writeText(window.location.href);
    alert(currentLang === 'ru' ? 'Ссылка скопирована!' : 'Сілтеме көшірілді!');
});