// ==========================================
// 1. ИНИЦИАЛИЗАЦИЯ
// ==========================================
// Ждем, пока весь HTML-документ загрузится, прежде чем запускать скрипты
document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 2. ЛОГИКА КАТАЛОГА (ФИЛЬТРЫ И ПОИСК)
    // ==========================================
    // Находим все элементы фильтрации на странице каталога
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('search-input');
    const exerciseItems = document.querySelectorAll('.exercise-item');

    // Проверяем, находимся ли мы на странице каталога (если кнопок нет - скрипт не выполняется)
    if (filterButtons.length > 0) {
        
        // Функция, которая фильтрует карточки
        function filterExercises() {
            const activeBtn = document.querySelector('.filter-btn.active');
            const category = activeBtn ? activeBtn.dataset.filter : 'all';
            const searchText = searchInput ? searchInput.value.toLowerCase() : '';

            exerciseItems.forEach(item => {
                const itemCategory = item.dataset.category;
                const itemTitle = item.dataset.title.toLowerCase();

                // Проверяем, подходит ли карточка под выбранный фильтр
                const matchesCategory = (category === 'all' || itemCategory === category);
                const matchesSearch = itemTitle.includes(searchText);

                // Показываем карточку, если она подходит под фильтр И под поиск
                if (matchesCategory && matchesSearch) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        }

        // Добавляем обработчик клика на кнопки фильтров
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Убираем класс active у всех кнопок
                filterButtons.forEach(btn => btn.classList.remove('active'));
                // Добавляем класс active на нажатую кнопку
                button.classList.add('active');
                // Запускаем фильтрацию
                filterExercises();
            });
        });

        // Добавляем обработчик ввода в поисковую строку
        if (searchInput) {
            searchInput.addEventListener('input', filterExercises);
        }
    }

    // ==========================================
    // 3. ВАЛИДАЦИЯ ФОРМ (ПРОВЕРКА НА ОШИБКИ)
    // ==========================================
    
    // Функция для вывода сообщения об ошибке под полем
    function showError(inputId, errorId, message) {
        const inputElement = document.getElementById(inputId);
        const errorElement = document.getElementById(errorId);
        
        if (inputElement && errorElement) {
            inputElement.style.borderColor = '#e74c3c'; // Красим рамку в красный
            errorElement.textContent = message;         // Вставляем текст ошибки
            errorElement.style.display = 'block';       // Показываем блок
        }
    }

    // Функция для очистки ошибки (когда пользователь начинает исправлять)
    function clearError(inputId, errorId) {
        const inputElement = document.getElementById(inputId);
        const errorElement = document.getElementById(errorId);
        
        if (inputElement && errorElement) {
            inputElement.style.borderColor = '#ccc';    // Возвращаем обычный цвет
            errorElement.textContent = '';              // Убираем текст ошибки
            errorElement.style.display = 'none';        // Скрываем блок
        }
    }

    // --- ВАЛИДАЦИЯ ФОРМЫ КОНТАКТОВ (contacts.html) ---
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        // Добавляем обработчик событий на отправку формы
        contactForm.addEventListener('submit', function(event) {
            event.preventDefault(); // Отменяем стандартную перезагрузку страницы
            let isValid = true;     // Флаг, который покажет, все ли поля верны

            // 1. Проверка имени (не пустое)
            const nameInput = document.getElementById('name');
            if (nameInput.value.trim() === '') {
                showError('name', 'error-name', 'Пожалуйста, введите ваше имя.');
                isValid = false;
            } else {
                clearError('name', 'error-name');
            }

            // 2. Проверка email (должен содержать @ и точку)
            const emailInput = document.getElementById('email');
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Регулярное выражение для email
            if (!emailRegex.test(emailInput.value)) {
                showError('email', 'error-email', 'Введите корректный email (например, mail@mail.ru).');
                isValid = false;
            } else {
                clearError('email', 'error-email');
            }

            // 3. Проверка сообщения (не пустое)
            const messageInput = document.getElementById('message');
            if (messageInput.value.trim() === '') {
                showError('message', 'error-message-text', 'Напишите ваше сообщение.');
                isValid = false;
            } else {
                clearError('message', 'error-message-text');
            }

            // Если форма прошла проверку - показываем успех
            if (isValid) {
                // В ПР2 форма ничего не отправляет, просто показываем сообщение
                alert('Форма заполнена верно! (В следующей ПР данные отправятся на сервер)');
                contactForm.reset(); // Очищаем поля формы
            }
        });

        // Очищаем ошибки при начале ввода в поля
        document.getElementById('name').addEventListener('input', () => clearError('name', 'error-name'));
        document.getElementById('email').addEventListener('input', () => clearError('email', 'error-email'));
        document.getElementById('message').addEventListener('input', () => clearError('message', 'error-message-text'));
    }


    // --- ВАЛИДАЦИЯ ФОРМЫ ДОБАВЛЕНИЯ ТРЕНИРОВКИ (action.html) ---
    const workoutForm = document.getElementById('workout-form');
    if (workoutForm) {
        workoutForm.addEventListener('submit', function(event) {
            event.preventDefault();
            let isValid = true;

            // 1. Проверка даты
            const dateInput = document.getElementById('date');
            if (dateInput.value === '') {
                showError('date', 'error-date', 'Выберите дату тренировки.');
                isValid = false;
            } else {
                clearError('date', 'error-date');
            }

            // 2. Проверка упражнения (чтобы был выбран не пустой первый вариант)
            const exerciseInput = document.getElementById('exercise');
            if (exerciseInput.value === '') {
                showError('exercise', 'error-exercise', 'Выберите упражнение из списка.');
                isValid = false;
            } else {
                clearError('exercise', 'error-exercise');
            }

            // 3. Проверка подходов и повторений (должны быть больше 0)
            const setsInput = document.getElementById('sets');
            if (setsInput.value <= 0 || setsInput.value === '') {
                showError('sets', 'error-sets', 'Количество подходов должно быть больше 0.');
                isValid = false;
            } else {
                clearError('sets', 'error-sets');
            }

            const repsInput = document.getElementById('reps');
            if (repsInput.value <= 0 || repsInput.value === '') {
                showError('reps', 'error-reps', 'Количество повторений должно быть больше 0.');
                isValid = false;
            } else {
                clearError('reps', 'error-reps');
            }

            if (isValid) {
                // Собираем данные из формы в объект
                const workoutData = {
                    user_id: 1, // Пока hardcode (зашито), в реальном проекте берется из логина
                    exercise_id: parseInt(exerciseInput.value),
                    date: dateInput.value,
                    weight: parseFloat(document.getElementById('weight').value) || 0,
                    sets: parseInt(setsInput.value),
                    reps: parseInt(repsInput.value)
                };

                // Отправляем запрос на сервер
                fetch('http://127.0.0.1:8000/api/workouts', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(workoutData)
                })
                .then(response => {
                    if (!response.ok) throw new Error('Ошибка сервера');
                    return response.json();
                })
                .then(data => {
                    alert('Успех: ' + data.message);
                    workoutForm.reset(); // Очищаем форму
                    // Здесь позже мы добавим обновление списка "Последние записи"
                })
                .catch(error => {
                    console.error('Ошибка:', error);
                    alert('Не удалось сохранить тренировку. Проверьте, запущен ли сервер.');
                });
            }
        });

        // Очистка ошибок при вводе
        document.getElementById('date').addEventListener('input', () => clearError('date', 'error-date'));
        document.getElementById('exercise').addEventListener('change', () => clearError('exercise', 'error-exercise'));
        document.getElementById('sets').addEventListener('input', () => clearError('sets', 'error-sets'));
        document.getElementById('reps').addEventListener('input', () => clearError('reps', 'error-reps'));
    }


    // ==========================================
    // 4. РАБОТА С ВНЕШНИМ API (ПОГОДА)
    // ==========================================
    // Проверяем, находимся ли мы на странице, где есть блок для вывода погоды
    const weatherContainer = document.getElementById('weather-widget');
    
    if (weatherContainer) {
        // Сначала показываем пользователю, что идет загрузка
        weatherContainer.innerHTML = '<h2>Погода для тренировок на улице</h2><p class="loading">Загрузка данных о погоде...</p>';

        // Координаты для примера (Москва или ваш город)
        const latitude = 59.93; // Питер
        const longitude = 30.31; 

        // Формируем URL для запроса к бесплатному API Open-Meteo
        const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

        // Выполняем асинхронный запрос (fetch)
        fetch(apiUrl)
            .then(response => {
                // Если сервер вернул ошибку (например, 404 или 500), выбрасываем исключение
                if (!response.ok) {
                    throw new Error('Ошибка сети');
                }
                return response.json(); // Превращаем ответ в формат JSON
            })
            .then(data => {
                // Получаем температуру и скорость ветра из ответа API
                const temp = data.current_weather.temperature;
                const wind = data.current_weather.windspeed;

                // Выводим данные на страницу
                weatherContainer.innerHTML = `
                    <h2>Погода для тренировок на улице</h2>
                    <div id="weather-result">
                        🌡 Температура: ${temp} °C<br>
                        💨 Ветер: ${wind} км/ч
                    </div>
                    <p style="font-size: 14px; color: #7f8c8d; margin-top: 10px;">Данные предоставлены Open-Meteo API</p>
                `;
            })
            .catch(error => {
                // Если произошла ошибка (например, отключен интернет), показываем понятное сообщение
                console.error('Ошибка:', error);
                weatherContainer.innerHTML = `
                    <h2>Погода для тренировок на улице</h2>
                    <div id="weather-result" style="color: #e74c3c;">
                        ⚠ Не удалось загрузить данные о погоде. 
                        Проверьте подключение к интернету.
                    </div>
                `;
            });
    }
        // ==========================================
    // 5. ЗАГРУЗКА ПОСЛЕДНИХ ЗАПИСЕЙ (action.html)
    // ==========================================
    const recordList = document.getElementById('record-list');
    
    if (recordList) {
        fetch('http://127.0.0.1:8000/api/workouts/recent')
            .then(response => response.json())
            .then(data => {
                recordList.innerHTML = ''; // Очищаем список
                if (data.length === 0) {
                    recordList.innerHTML = '<li>Пока нет записей. Добавьте первую!</li>';
                    return;
                }
                
                // Проходимся по каждой записи и создаем HTML-элемент
                data.forEach(workout => {
                    // Форматируем дату (из 2026-11-23 делаем 23.11.2026)
                    const dateParts = workout.date.split('-');
                    const formattedDate = `${dateParts[2]}.${dateParts[1]}.${dateParts[0]}`;
                    
                    const li = document.createElement('li');
                    li.innerHTML = `
                        <div class="record-date">${formattedDate}</div>
                        <div class="record-info">
                            <strong>${workout.exercise}</strong><br>
                            ${workout.weight} кг × ${workout.sets} подхода × ${workout.reps} повторов
                        </div>
                    `;
                    recordList.appendChild(li);
                });
            })
            .catch(error => {
                console.error('Ошибка загрузки записей:', error);
                recordList.innerHTML = '<li>Не удалось загрузить записи с сервера.</li>';
            });
    }
});