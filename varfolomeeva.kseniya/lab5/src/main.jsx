import React, {StrictMode, useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {books} from './books.js';
import './styles.css';

const storageKey = 'lab5-favorite-books';
const priceFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});
const ratingFormat = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 1,
});

function readFavoriteIds() {
  try {
    const savedIds = JSON.parse(localStorage.getItem(storageKey));

    if (Array.isArray(savedIds)) {
      return [...new Set(savedIds)].filter((id) =>
        books.some((book) => book.id === id),
      );
    }
  } catch {
    // При недоступном хранилище или повреждённых данных список будет пуст.
  }
  return [];
}

function BookCard({book, isFavorite, onToggle}) {
  return (
    <li className="book-card" data-testid="book-card">
      <div className="book-display">
        <img
          className="book-cover"
          src={book.cover}
          alt={`Обложка «${book.title}»`}
          width="360"
          height="510"
        />
      </div>
      <div className="book-content">
        <div className="book-meta">
          <span>{book.author}</span>
          <span
            className="rating"
            aria-label={`Рейтинг ${ratingFormat.format(book.rating)} из 5`}
          >
            <span aria-hidden="true">★</span> {ratingFormat.format(book.rating)}
          </span>
        </div>
        <h2>{book.title}</h2>
        <p>{book.description}</p>
        <strong className="price">{priceFormat.format(book.price)}</strong>
        <button
          type="button"
          className="favorite-button"
          data-testid="favorite-add"
          aria-pressed={isFavorite}
          onClick={() => onToggle(book.id)}
        >
          <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
          {isFavorite ? 'В избранном' : 'Добавить в избранное'}
        </button>
      </div>
    </li>
  );
}

function Favorites({items, isOpen, onRemove}) {
  return (
    <section
      id="favorites-panel"
      className="favorites"
      data-testid="favorites-list"
      aria-labelledby="favorites-heading"
      hidden={!isOpen}
    >
      <h2 id="favorites-heading">Избранное</h2>
      {items.length === 0 ? (
        <p className="empty-message">
          Здесь появятся книги, которые вы добавите из каталога.
        </p>
      ) : (
        <ul className="favorite-items">
          {items.map((book) => (
            <li
              className="favorite-item"
              key={book.id}
              data-testid="favorite-item"
            >
              <img src={book.cover} alt="" width="42" height="60" />
              <div>
                <strong>{book.title}</strong>
                <span>{priceFormat.format(book.price)}</span>
              </div>
              <button
                type="button"
                className="remove-button"
                data-testid="favorite-remove"
                aria-label={`Удалить «${book.title}» из избранного`}
                onClick={() => onRemove(book.id)}
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function App() {
  const [favoriteIds, setFavoriteIds] = useState(readFavoriteIds);
  const [isOpen, setIsOpen] = useState(false);
  const favoriteBooks = books.filter((book) => favoriteIds.includes(book.id));

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(favoriteIds));
    } catch {
      // При недоступном хранилище избранное работает до закрытия страницы.
    }
  }, [favoriteIds]);

  function toggleFavorite(id) {
    setFavoriteIds((current) =>
      current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id],
    );
  }

  function removeFavorite(id) {
    setFavoriteIds((current) =>
      current.filter((favoriteId) => favoriteId !== id),
    );
  }

  return (
    <>
      <header className="store-header">
        <div className="container header-content">
          <p className="store-name">Переплёт</p>
          <button
            type="button"
            className="favorites-toggle"
            data-testid="favorites-toggle"
            aria-expanded={isOpen}
            aria-controls="favorites-panel"
            onClick={() => setIsOpen((open) => !open)}
          >
            <span aria-hidden="true">♥</span>
            Избранное
            <span
              className="favorites-count"
              data-testid="favorites-count"
              aria-live="polite"
            >
              {favoriteBooks.length}
            </span>
          </button>
        </div>
      </header>
      <div className="container">
        <Favorites
          items={favoriteBooks}
          isOpen={isOpen}
          onRemove={removeFavorite}
        />
        <section className="catalog" aria-labelledby="catalog-heading">
          <h1 id="catalog-heading">Каталог книг</h1>
          <ul className="book-list" data-testid="book-list">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isFavorite={favoriteIds.includes(book.id)}
                onToggle={toggleFavorite}
              />
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

const rootElement = document.querySelector('[data-testid="app"]');

if (!rootElement) {
  throw new Error('Корневой элемент приложения не найден.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
