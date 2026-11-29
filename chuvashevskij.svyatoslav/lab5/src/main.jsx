import React, {StrictMode, useState} from 'react';
import {createRoot} from 'react-dom/client';
import duneCover from '../assets/covers/dune.png';
import masterCover from '../assets/covers/master.png';
import sailsCover from '../assets/covers/sails.png';
import solarisCover from '../assets/covers/solaris.png';
import './styles.css';

const books = [
  {
    id: 'solaris',
    cover: solarisCover,
    title: 'Солярис',
    author: 'Станислав Лем',
    rating: 4.8,
    price: 590,
    description:
      'На далёкой станции психолог пытается понять океан, который возвращает людям их воспоминания.',
  },
  {
    id: 'dune',
    cover: duneCover,
    title: 'Дюна',
    author: 'Фрэнк Герберт',
    rating: 4.9,
    price: 850,
    description:
      'Судьба юного Пола Атрейдеса меняется, когда его семья получает власть над пустынной планетой Арракис.',
  },
  {
    id: 'master',
    cover: masterCover,
    title: 'Мастер и Маргарита',
    author: 'Михаил Булгаков',
    rating: 4.7,
    price: 680,
    description:
      'Весенним вечером в Москве появляется загадочный иностранец, и город теряет привычный ход времени.',
  },
  {
    id: 'sails',
    cover: sailsCover,
    title: 'Алые паруса',
    author: 'Александр Грин',
    rating: 4.6,
    price: 390,
    description:
      'Ассоль ждёт у моря корабль с алыми парусами, а молодой капитан решает исполнить её давнюю мечту.',
  },
];

const labels = {title: 'Название', price: 'Цена', rating: 'Рейтинг'};

function BookCard({book}) {
  const {cover, title, author, description, rating, price} = book;
  return (
    <li data-testid="book-card">
      <img
        src={cover}
        alt={`Обложка книги «${title}»`}
        width="360"
        height="480"
      />
      <div className="details">
        <small>{author}</small>
        <h2>{title}</h2>
        <p>{description}</p>
        <footer>
          <strong>{price} ₽</strong>
          <span aria-label={`Рейтинг ${rating} из 5`}>
            ★ {rating.toLocaleString('ru-RU')}
          </span>
        </footer>
      </div>
    </li>
  );
}

function App() {
  const [sort, setSort] = useState(null);
  function toggleSort(key) {
    setSort((previous) => {
      if (previous?.key !== key) {
        return {key, ascending: true};
      }
      return previous.ascending ? {key, ascending: false} : null;
    });
  }
  const ordered = sort
    ? [...books].sort((a, b) => {
        const key = sort.key;
        const result =
          key === 'title'
            ? a.title.localeCompare(b.title, 'ru')
            : a[key] - b[key];
        return sort.ascending ? result : -result;
      })
    : books;
  return (
    <>
      <h1>Книжная полка</h1>
      <div className="controls" role="group" aria-label="Сортировка книг">
        <span>Сортировать по</span>
        {Object.entries(labels).map(([key, label]) => (
          <button
            type="button"
            key={key}
            data-testid={`sort-${key}`}
            aria-pressed={sort?.key === key}
            onClick={() => toggleSort(key)}
          >
            {label}
            {sort?.key === key && (sort.ascending ? ' ↑' : ' ↓')}
          </button>
        ))}
      </div>
      <p className="status" data-testid="sort-direction" role="status">
        {sort
          ? `${labels[sort.key]} · по ${sort.ascending ? 'возрастанию' : 'убыванию'}`
          : 'Исходный порядок'}
      </p>
      <ul>
        {ordered.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </ul>
    </>
  );
}

createRoot(document.querySelector('[data-testid="app"]')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
