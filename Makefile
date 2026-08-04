.PHONY: help install dev prod migrate makemigrations shell superuser test freeze clean collectstatic lint format

# Цвета
GREEN  := $(shell tput -Txterm setaf 2)
YELLOW := $(shell tput -Txterm setaf 3)
RESET  := $(shell tput -Txterm sgr0)

help: ## Показать все команды
	@echo "${GREEN}Доступные команды:${RESET}"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  ${GREEN}%-20s${RESET} %s\n", $$1, $$2}'

install: ## Установка зависимостей
	pip install -r requirements.txt

dev: ## Запуск в режиме разработки
	python manage.py runserver

prod: ## Запуск на 0.0.0.0:8000
	python manage.py runserver 0.0.0.0:8000

makemigrations: ## Создать миграции
	python manage.py makemigrations

migrate: ## Применить миграции
	python manage.py migrate

shell: ## Запуск Django shell
	python manage.py shell

superuser: ## Создать суперпользователя
	python manage.py createsuperuser

test: ## Запуск тестов
	python manage.py test

collectstatic: ## Собрать статические файлы
	python manage.py collectstatic --noinput

freeze: ## Обновить requirements.lock.txt
	pip freeze > requirements.lock.txt

clean: ## Очистка кэша и временных файлов
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	find . -type f -name "*.pyo" -delete
	find . -type f -name "*.log" -delete
	rm -rf media/ staticfiles/ .pytest_cache/ .coverage htmlcov/

lint: ## Проверка кода (flake8 + isort)
	flake8 .
	isort --check-only .

format: ## Форматирование кода
	isort .
	black .

# Быстрые команды
mm: makemigrations
mg: migrate
rs: runserver

runserver: dev

messages:
	python manage.py makemessages \
	-l en \
	--ignore=venv/* \
	--ignore=node_modules/* \
	--ignore=static/* \
	--ignore=media/*

	python manage.py makemessages \
	-l ru \
	--ignore=venv/* \
	--ignore=node_modules/* \
	--ignore=static/* \
	--ignore=media/*

compile:
	python manage.py compilemessages

status: ## Сохранить статус git в файл
	git status > changes.txt

diff: ## Сохранить git diff в файл
	git diff --staged > staged.diff

check: 
	python manage.py check