USE app_db;

INSERT INTO users (name, email)
VALUES ('Demo User', 'demo@gmail.com');

INSERT INTO orders (user_id, amount)
VALUES (LAST_INSERT_ID(), 150);