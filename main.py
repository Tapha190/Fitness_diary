# 1. ИМПОРТ БИБЛИОТЕК
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
import sqlite3
import hashlib
from pydantic import BaseModel


# 2. ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ
app = FastAPI()

# Разрешаем фронтенду (HTML страницам) делать запросы к серверу
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # В реальном проекте тут пишут точный адрес сайта
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. ФУНКЦИЯ ДЛЯ ПОДКЛЮЧЕНИЯ К БАЗЕ ДАННЫХ
# Она создает файл app.db, если его нет, и разрешает доставать из него данные по именам, а не по индексам
DB_PATH = os.environ.get("DB_PATH", "app.db")

def get_db():
    conn = sqlite3.connect(DB_PATH) # <--- ТЕПЕРЬ ИСПОЛЬЗУЕМ ПЕРЕМЕННУЮ
    conn.row_factory = sqlite3.Row 
    return conn

# 4. СОЗДАНИЕ ТАБЛИЦ (Инициализация БД)
# Это выполнится один раз при запуске сервера
@app.on_event("startup")
def startup():
    conn = get_db()
    cursor = conn.cursor()
    
    # Таблица пользователей
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL
        )
    """)
    
    # Таблица упражнений
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS exercises (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            description TEXT
        )
    """)
    
    # Таблица тренировок (связывает пользователя и упражнение)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS workouts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            exercise_id INTEGER,
            date TEXT,
            weight REAL,
            sets INTEGER,
            reps INTEGER,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        )
    """)
    
    conn.commit()
    conn.close()

# 5. ПЕРВЫЙ ОБРАБОТЧИК (ТЕСТОВЫЙ)
# Когда мы зайдем по адресу http://127.0.0.1:8000/ , сервер ответит нам этим текстом
@app.get("/")
def read_root():
    return {"message": "Сервер FitDiary работает!"}

# 6. НАПОЛНЕНИЕ БАЗЫ УПРАЖНЕНИЯМИ (Инициализация данных)
@app.on_event("startup")
def fill_exercises():
    conn = get_db()
    cursor = conn.cursor()
    
    # Проверяем, есть ли уже упражнения в базе
    cursor.execute("SELECT COUNT(*) FROM exercises")
    count = cursor.fetchone()[0]
    
    if count == 0:
        # Список упражнений из твоего HTML
        exercises_data = [
            ("Вертикальная тяга", "upper", "Тяга верхнего блока к груди"),
            ("Горизонтальная тяга", "upper", "Тяга к поясу"),
            ("Жим от плеч с гантелями", "upper", "Развитие дельтовидных мышц"),
            ("Сгибание на трицепс", "upper", "Изолирующее упражнение на трицепс"),
            ("Сгибание на бицепс", "upper", "Изолирующее упражнение на бицепс"),
            ("Бабочка с гантелями полулежа", "upper", "Разведение рук лежа"),
            ("Ягодичный мост", "lower", "Подъем таза лежа"),
            ("Румынская тяга", "lower", "Развитие бицепса бедра и ягодиц"),
            ("Отведение в 3D ягодицы", "lower", "Изолирующее упражнение на ягодицы"),
            ("Ягодичная гиперэкстензия", "lower", "Разгибание спины с акцентом на ягодицы"),
            ("Выпады в шаге с гантелью", "core", "Базовое упражнение на ноги"),
            ("Жим ног", "lower", "Базовое упражнение на квадрицепс"),
            ("Сгибание ног", "lower", "Изолирующее упражнение на бицепс бедра"),
            ("Приведение ног", "lower", "Изолирующее упражнение на внутреннюю поверхность бедра"),
            ("Разведение ног", "lower", "Изолирующее упражнение на среднюю ягодичную"),
            ("Отжимания", "core", "Базовое упражнение на грудь и трицепс"),
            ("Подтягивания", "core", "Базовое упражнение на спину"),
            ("Планка", "core", "Статическое упражнение на пресс")
        ]
        
        # Вставляем все упражнения разом
        cursor.executemany(
            "INSERT INTO exercises (name, category, description) VALUES (?, ?, ?)",
            exercises_data
        )
        conn.commit()
        print("База данных успешно наполнена 18 упражнениями!")
    
    conn.close()


# Создаем модель для данных, которые придут от пользователя при регистрации
class UserRegister(BaseModel):
    username: str
    password: str

# Функция для превращения пароля в хеш (шифрование)
def hash_password(password: str):
    # Используем алгоритм SHA-256
    return hashlib.sha256(password.encode()).hexdigest()

# Обработчик регистрации
@app.post("/api/register")
def register_user(user: UserRegister):
    conn = get_db()
    cursor = conn.cursor()
    
    # 1. ПРОВЕРКА: есть ли уже такой пользователь?
    # Обрати внимание: мы используем знак "?" вместо склейки строк! Это и есть защита от SQL-инъекций.
    cursor.execute("SELECT id FROM users WHERE username = ?", (user.username,))
    existing_user = cursor.fetchone()
    
    if existing_user:
        conn.close()
        return {"error": "Пользователь с таким именем уже существует"}
    
    # 2. ХЕШИРОВАНИЕ: превращаем пароль в безопасный код
    pwd_hash = hash_password(user.password)
    
    # 3. СОХРАНЕНИЕ: записываем пользователя в базу
    cursor.execute(
        "INSERT INTO users (username, password_hash) VALUES (?, ?)",
        (user.username, pwd_hash)
    )
    conn.commit()
    conn.close()
    
    return {"message": "Пользователь успешно зарегистрирован!"}

# Модель для входа
class UserLogin(BaseModel):
    username: str
    password: str

@app.post("/api/login")
def login_user(user: UserLogin):
    conn = get_db()
    cursor = conn.cursor()
    
    # 1. Ищем пользователя по имени
    cursor.execute("SELECT id, password_hash FROM users WHERE username = ?", (user.username,))
    db_user = cursor.fetchone()
    
    if not db_user:
        conn.close()
        return {"error": "Неверный логин или пароль"}
    
    # 2. Проверяем пароль
    # Мы хешируем тот пароль, который ввел пользователь, и сравниваем с тем, что в базе
    input_hash = hash_password(user.password)
    
    if input_hash != db_user["password_hash"]:
        conn.close()
        return {"error": "Неверный логин или пароль"}
        
    conn.close()
    # В реальном приложении здесь выдается токен (JWT), но для ПР3 мы просто подтверждаем вход
    return {"message": "Вход выполнен успешно!", "user_id": db_user["id"]}

# Модель для добавления тренировки
class WorkoutAdd(BaseModel):
    user_id: int
    exercise_id: int
    date: str
    weight: float
    sets: int
    reps: int

@app.post("/api/workouts")
def add_workout(workout: WorkoutAdd):
    conn = get_db()
    cursor = conn.cursor()
    
    # Сохраняем тренировку, используя параметризованные запросы (?)
    cursor.execute(
        """INSERT INTO workouts (user_id, exercise_id, date, weight, sets, reps) 
           VALUES (?, ?, ?, ?, ?, ?)""",
        (workout.user_id, workout.exercise_id, workout.date, workout.weight, workout.sets, workout.reps)
    )
    conn.commit()
    conn.close()
    
    return {"message": "Тренировка успешно добавлена!"}

# Обработчик для получения последних тренировок
@app.get("/api/workouts/recent")
def get_recent_workouts():
    conn = get_db()
    cursor = conn.cursor()
    
    # Мы "склеиваем" (JOIN) таблицу тренировок и упражнений, чтобы получить не просто id упражнения, а его название
    cursor.execute("""
        SELECT w.date, e.name, w.weight, w.sets, w.reps
        FROM workouts w
        JOIN exercises e ON w.exercise_id = e.id
        ORDER BY w.date DESC
        LIMIT 5
    """)
    
    # Превращаем результат в список словарей для удобства JavaScript
    rows = cursor.fetchall()
    workouts = []
    for row in rows:
        workouts.append({
            "date": row["date"],
            "exercise": row["name"],
            "weight": row["weight"],
            "sets": row["sets"],
            "reps": row["reps"]
        })
    
    conn.close()
    return workouts