import sqlite3

# Подключаемся к нашей базе
conn = sqlite3.connect('app.db')
cursor = conn.cursor()

# Запрашиваем пользователей
print("--- Пользователи в базе ---")
cursor.execute("SELECT id, username, password_hash FROM users")
for row in cursor.fetchall():
    print(f"ID: {row[0]} | Логин: {row[1]} | Хеш пароля: {row[2]}")

# Запрашиваем количество упражнений
print("\n--- Упражнения ---")
cursor.execute("SELECT COUNT(*) FROM exercises")
print(f"Всего упражнений в базе: {cursor.fetchone()[0]}")

conn.close()