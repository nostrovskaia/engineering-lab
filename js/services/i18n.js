const DICTIONARY = {
  ru: {
    btn_import: 'Импорт JSON',
    btn_export: 'Экспорт JSON',
    btn_new: '+ Добавить запись',
    search_placeholder: 'Поиск по записям, навыкам, заметкам...',
    filters_title: 'Фильтры',
    btn_reset: 'Сбросить',
    filter_tech: 'Навыки и технологии',
    filter_levels: 'Уровень освоения',
    filter_domains: 'Предметные области',
    filter_types: 'Тип активности',
    logic_any: 'Любой',
    logic_all: 'Все',
    active_filters_lbl: 'Выбрано:',
    no_techs: 'Нет навыков и технологий',
    no_domains: 'Нет областей',
    empty_db: 'База Engineering Lab пока пуста',
    btn_load_sample: 'Загрузить демо-данные (RU)',
    empty_filter: 'Нет записей, соответствующих фильтрам',
    today: 'Сегодня',
    sec_exp: 'Опыт работы',
    sec_sub: 'Проекты и активности',
    legend_proj: 'Проект',
    legend_act: 'Активность',
    zoom_in_title: 'Увеличить масштаб',
    zoom_out_title: 'Уменьшить масштаб',
    details_title: 'Детали записи',
    editor_new: 'Новая запись',
    editor_edit: 'Редактирование записи',
    btn_edit: 'Редактировать',
    btn_delete: 'Удалить',
    btn_save: 'Сохранить',
    btn_cancel: 'Отмена',
    confirm_delete: 'Удалить запись',
    import_mode_prompt:
      'В базе уже есть записи.\n\nНажмите «ОК», чтобы ДОБАВИТЬ записи из файла к текущим.\nНажмите «Отмена», чтобы ОТКРЫТЬ файл как новую базу (заменив текущие данные).',
    lbl_type: 'Тип записи',
    lbl_title: 'Название / Заголовок *',
    lbl_start: 'Дата начала *',
    lbl_end: 'Дата окончания',
    lbl_desc: 'Описание',
    lbl_domains: 'Предметные области (через запятую)',
    lbl_techs: 'Навыки, технологии и уровень освоения',
    btn_add_tech: '+ Навык / Технология',
    lbl_links: 'Ссылки и материалы (Название | URL)',
    lbl_notes: 'Личные заметки',
    lbl_company: 'Компания',
    lbl_role: 'Должность / Роль',
    lbl_current: 'Текущее место работы',
    lbl_resp: 'Основные обязанности',
    lbl_achiev: 'Достижения и результаты',
    lbl_act_type: 'Подтип активности',
    lbl_format: 'Формат',
    lbl_org: 'Организатор / Площадка',
    lbl_topics: 'Основные темы',
    lbl_takeaways: 'Личные выводы (Takeaways)',
    lbl_proj_type: 'Тип проекта',
    lbl_status: 'Статус',
    lbl_goals: 'Цели проекта',
    lbl_tasks: 'Задачи',
    lbl_results: 'Результаты проекта',
    lbl_materials: 'Материалы и ссылки',
    lbl_stack: 'Навыки, стек и уровень применения',
    lbl_role_short: 'Роль',
    lbl_evidence_short: 'Подтверждение',
    no_tech_linked: 'Навыки и технологии не привязаны',
    not_specified: 'Не указаны',
    present_time: 'По настоящее время',
    lvl_Exposed: 'Знакомство',
    lvl_Studied: 'Изучено в теории',
    lvl_Practiced: 'Практика',
    lvl_Applied: 'Применено в проекте',
    lvl_Professional: 'Профессионально',
    enum_Experience: 'Опыт работы',
    enum_Project: 'Проект',
    enum_Activity: 'Активность',
    enum_Conference: 'Конференция',
    enum_Webinar: 'Вебинар',
    enum_Course: 'Курс',
    enum_Self_study: 'Самообучение',
    enum_Experiment: 'Эксперимент',
    enum_Primary: 'Основная',
    enum_Secondary: 'Второстепенная',
    enum_Background: 'Фоновая',
    enum_Completed: 'Завершён',
    enum_In_Progress: 'В процессе',
    enum_Planned: 'Запланирован',
    enum_Archived: 'В архиве',
    enum_Personal: 'Личный',
    enum_Educational: 'Учебный',
    enum_Commercial: 'Коммерческий',
    enum_Professional_Work: 'Коммерческий опыт',
    enum_Personal_Project: 'Личный проект',
    enum_Conference_Webinar: 'Конференция / Вебинар',
  },
  en: {
    btn_import: 'Import JSON',
    btn_export: 'Export JSON',
    btn_new: '+ Add Record',
    search_placeholder: 'Search records, skills, notes...',
    filters_title: 'Filters',
    btn_reset: 'Reset',
    filter_tech: 'Skills & Technologies',
    filter_levels: 'Proficiency Level',
    filter_domains: 'Domains',
    filter_types: 'Activity Type',
    logic_any: 'Any',
    logic_all: 'All',
    active_filters_lbl: 'Active:',
    no_techs: 'No skills or technologies',
    no_domains: 'No domains',
    empty_db: 'Engineering Lab database is empty',
    btn_load_sample: 'Load Demo Data (EN)',
    empty_filter: 'No records match current filters',
    today: 'Today',
    sec_exp: 'Career Experience',
    sec_sub: 'Projects & Activities',
    legend_proj: 'Project',
    legend_act: 'Activity',
    zoom_in_title: 'Zoom In',
    zoom_out_title: 'Zoom Out',
    details_title: 'Record Details',
    editor_new: 'New Record',
    editor_edit: 'Edit Record',
    btn_edit: 'Edit',
    btn_delete: 'Delete',
    btn_save: 'Save',
    btn_cancel: 'Cancel',
    confirm_delete: 'Delete record',
    import_mode_prompt:
      'Database already contains records.\n\nClick "OK" to MERGE records into current database.\nClick "Cancel" to REPLACE current database with this file.',
    lbl_type: 'Record Type',
    lbl_title: 'Title *',
    lbl_start: 'Start Date *',
    lbl_end: 'End Date',
    lbl_desc: 'Description',
    lbl_domains: 'Domains (comma-separated)',
    lbl_techs: 'Skills, Technologies & Proficiency',
    btn_add_tech: '+ Skill / Tech',
    lbl_links: 'Links & Materials (Label | URL)',
    lbl_notes: 'Personal Notes',
    lbl_company: 'Company',
    lbl_role: 'Role / Position',
    lbl_current: 'Current workplace',
    lbl_resp: 'Responsibilities',
    lbl_achiev: 'Achievements & Results',
    lbl_act_type: 'Activity Subtype',
    lbl_format: 'Format',
    lbl_org: 'Organizer / Venue',
    lbl_topics: 'Key Topics',
    lbl_takeaways: 'Personal Takeaways',
    lbl_proj_type: 'Project Type',
    lbl_status: 'Status',
    lbl_goals: 'Project Goals',
    lbl_tasks: 'Tasks',
    lbl_results: 'Project Results',
    lbl_materials: 'Materials & Links',
    lbl_stack: 'Skills, Stack & Proficiency',
    lbl_role_short: 'Role',
    lbl_evidence_short: 'Evidence',
    no_tech_linked: 'No skills or technologies linked',
    not_specified: 'Not specified',
    present_time: 'Present',
    lvl_Exposed: 'Exposed',
    lvl_Studied: 'Studied',
    lvl_Practiced: 'Practiced',
    lvl_Applied: 'Applied',
    lvl_Professional: 'Professional',
  },
};

const TRAVEL_OVERRIDES = {
  ru: {
    search_placeholder: 'Поиск по поездкам, странам, городам, заметкам...',
    filter_tech: 'Города и локации',
    filter_levels: 'Формат отпуска',
    filter_domains: 'Страны',
    filter_types: 'Тип поездки',
    no_techs: 'Нет городов',
    no_domains: 'Нет стран',
    empty_db: 'Дневник путешествий пока пуст',
    btn_load_sample: 'Загрузить демо-поездки (RU)',
    sec_exp: 'Зимовки и длительное проживание',
    sec_sub: 'Путешествия, туры и уикенды',
    legend_proj: 'Поездка / Тур',
    legend_act: 'Уикенд / Событие',
    lbl_domains: 'Страны (через запятую)',
    lbl_techs: 'Города и формат посещения',
    btn_add_tech: '+ Город / Локация',
    lbl_company: 'Страна / Регион',
    lbl_role: 'Маршрут / База',
    lbl_current: 'Сейчас нахожусь здесь',
    lbl_resp: 'Маршрут и программа',
    lbl_achiev: 'Главные впечатления и хайлайты',
    lbl_org: 'Авиакомпания / Организатор',
    lbl_topics: 'Посещённые места',
    lbl_takeaways: 'Советы и заметки на будущее',
    lbl_stack: 'Посещённые города и формат',
    no_tech_linked: 'Города не указаны',
    lvl_Exposed: 'Транзит / Остановка',
    lvl_Studied: 'Экскурсионный',
    lvl_Practiced: 'Активный / Горы',
    lvl_Applied: 'Workation (Удалёнка)',
    lvl_Professional: 'Пляжный / Релакс',
    enum_Experience: 'Длительная поездка',
    enum_Project: 'Путешествие',
    enum_Activity: 'Уикенд / Событие',
  },
  en: {
    search_placeholder: 'Search trips, countries, cities, notes...',
    filter_tech: 'Cities & Locations',
    filter_levels: 'Trip Style',
    filter_domains: 'Countries',
    filter_types: 'Trip Type',
    no_techs: 'No cities',
    no_domains: 'No countries',
    empty_db: 'Travel timeline is empty',
    btn_load_sample: 'Load Demo Trips (EN)',
    sec_exp: 'Long Stays & Living Abroad',
    sec_sub: 'Trips, Tours & Weekends',
    legend_proj: 'Trip / Tour',
    legend_act: 'Weekend / Event',
    lbl_domains: 'Countries (comma-separated)',
    lbl_techs: 'Cities & Trip Style',
    btn_add_tech: '+ City / Location',
    lbl_company: 'Country / Region',
    lbl_role: 'Route / Base',
    lbl_current: 'Currently here',
    lbl_resp: 'Itinerary & Highlights',
    lbl_achiev: 'Memorable Moments',
    lbl_org: 'Airline / Organizer',
    lbl_topics: 'Places Visited',
    lbl_takeaways: 'Travel Tips & Notes',
    lbl_stack: 'Visited Cities & Style',
    no_tech_linked: 'No cities linked',
    lvl_Exposed: 'Stopover / Transit',
    lvl_Studied: 'Sightseeing',
    lvl_Practiced: 'Active / Hiking',
    lvl_Applied: 'Workation',
    lvl_Professional: 'Beach / Relax',
    enum_Experience: 'Long Stay',
    enum_Project: 'Trip',
    enum_Activity: 'Weekend / Event',
  },
};

class I18nService {
  constructor() {
    this.lang = this._detectInitialLang();
    this.mode = this._detectMode();
  }

  _detectInitialLang() {
    if (typeof window === 'undefined') return 'ru';
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang')?.toLowerCase();
    return urlLang === 'en' || urlLang === 'ru' || urlLang === 'nvo' ? urlLang : 'ru';
  }

  _detectMode() {
    if (typeof window === 'undefined') return 'career';
    const params = new URLSearchParams(window.location.search);
    return params.get('mode')?.toLowerCase() === 'travel' ? 'travel' : 'career';
  }

  getLang() {
    return this.lang;
  }

  getUiLang() {
    return this.lang === 'nvo' ? 'ru' : this.lang;
  }

  getMode() {
    return this.mode;
  }

  isTravelMode() {
    return this.mode === 'travel';
  }

  setLang(newLang) {
    if (newLang !== 'ru' && newLang !== 'en' && newLang !== 'nvo') return;
    this.lang = newLang;

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', newLang);
      window.history.replaceState({}, '', url.toString());
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = this.getUiLang();
      this.applyStaticDOM();
    }
  }
  t(key) {
    const uiLang = this.getUiLang();
    if (this.mode === 'travel' && TRAVEL_OVERRIDES[uiLang]?.[key]) {
      return TRAVEL_OVERRIDES[uiLang][key];
    }
    return DICTIONARY[uiLang]?.[key] || DICTIONARY.ru[key] || key;
  }
  tLevel(levelKey) {
    return this.t('lvl_' + levelKey);
  }
  tEnum(val) {
    if (!val) return '';
    const normalizedKey = 'enum_' + String(val).replace(/[^a-zA-Z0-9]+/g, '_');
    const translated = this.t(normalizedKey);
    return translated === normalizedKey ? val : translated;
  }
  applyStaticDOM() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = this.t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = this.t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      el.title = this.t(el.dataset.i18nTitle);
    });
    document.querySelectorAll('#langToggle button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === this.lang);
    });
  }
}
export const i18n = new I18nService();
