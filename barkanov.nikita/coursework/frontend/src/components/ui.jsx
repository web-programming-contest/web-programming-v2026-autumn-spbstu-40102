import {useEffect, useState} from 'react';

// Рейтинг по 5-балльной шкале звёздами
export function Rating({value}) {
  const rounded = Math.round(value);
  return (
    <div className="rating">
      <span className="rating-stars" aria-label={`Рейтинг ${value} из 5`}>
        {'★'.repeat(rounded)}
        {'☆'.repeat(5 - rounded)}
      </span>
      <span className="rating-value">{value}</span>
    </div>
  );
}

// Счётчик количества: кнопки −/+ плюс ручной ввод числа.
// Пока пользователь печатает — показываем черновик, применяем на blur или Enter.
export function QtyInput({value, onInc, onDec, onSet}) {
  const [draft, setDraft] = useState(null);

  const commit = () => {
    if (draft === null) {
      return;
    }
    const parsed = parseInt(String(draft).replace(/[^\d]/g, ''), 10);
    if (!isNaN(parsed) && parsed >= 1) {
      onSet(parsed);
    }
    setDraft(null);
  };

  return (
    <div className="qty">
      <button
        className="qty-btn"
        onClick={onDec}
        aria-label="Уменьшить количество"
      >
        −
      </button>
      <input
        className="qty-input"
        inputMode="numeric"
        value={draft === null ? value : draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commit();
          }
        }}
        aria-label="Количество"
      />
      <button
        className="qty-btn"
        onClick={onInc}
        aria-label="Увеличить количество"
      >
        +
      </button>
    </div>
  );
}

// Лейблы «Новинка» и «Хит» — круглые, в углу картинки
export function Labels({product}) {
  return (
    <div className="labels">
      {product.isNew && <span className="label label-new">Новинка</span>}
      {product.isHit && <span className="label label-hit">Хит</span>}
    </div>
  );
}

// Универсальное модальное окно: закрытие по крестику, клику по фону и Esc
export function Modal({open, onClose, children, wide, narrow}) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal${
          wide ? ' modal-wide' : ''
        }${narrow ? ' modal-narrow' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Закрыть">
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

// Диалог подтверждения удаления
export function ConfirmDialog({open, text, onConfirm, onCancel}) {
  return (
    <Modal open={open} onClose={onCancel} narrow>
      <div className="confirm">
        <p>{text}</p>
        <div className="confirm-actions">
          <button className="btn btn-danger" onClick={onConfirm}>
            Да, удалить
          </button>
          <button className="btn btn-outline" onClick={onCancel}>
            Отмена
          </button>
        </div>
      </div>
    </Modal>
  );
}

// Пагинация: окно из трёх ближайших страниц вокруг текущей.
// Показываем current-1, current, current+1; у краёв окно прижимается к краю.
// Многоточие — в начале, если окно не с первой страницы, и в конце, если не до последней.
export function Pagination({page, totalPages, onChange}) {
  if (totalPages <= 1) {
    return null;
  }

  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  const end = Math.min(totalPages, start + 2);
  const items = [];
  if (start > 1) {
    items.push('…');
  }
  for (let n = start; n <= end; n += 1) {
    items.push(n);
  }
  if (end < totalPages) {
    items.push('…');
  }

  return (
    <div className="pagination">
      <button
        className="page-arrow"
        disabled={page <= 1}
        onClick={() => onChange(Math.max(1, page - 1))}
        aria-label="Назад"
      >
        ‹
      </button>
      {items.map((b, i) =>
        b === '…' ? (
          <span key={`dots${i}`} className="page-dots">
            …
          </span>
        ) : (
          <button
            key={b}
            className={`page-btn${b === page ? ' active' : ''}`}
            onClick={() => onChange(b)}
          >
            {b}
          </button>
        ),
      )}
      <button
        className="page-arrow"
        disabled={page >= totalPages}
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        aria-label="Вперёд"
      >
        ›
      </button>
    </div>
  );
}

// Ползунок диапазона цен: два бегунка на одной дорожке.
// Нативный input[type=range] умеет только один бегунок, поэтому кладём два
// прозрачных ползунка друг на друга, а синюю «начинку» рисуем сами.
export function DualRange({min, max, from, to, onFromChange, onToChange}) {
  const span = Math.max(max - min, 1);
  const left = ((from - min) / span) * 100;
  const right = ((to - min) / span) * 100;

  return (
    <div className="dual-range">
      <div className="dual-track" />
      <div
        className="dual-fill"
        style={{left: `${left}%`, width: `${Math.max(right - left, 0)}%`}}
      />
      <input
        type="range"
        className="dual-input"
        min={min}
        max={max}
        value={from}
        style={{zIndex: from >= to ? 6 : 4}}
        onChange={(e) => onFromChange(e.target.value)}
        aria-label="Цена от"
      />
      <input
        type="range"
        className="dual-input"
        min={min}
        max={max}
        value={to}
        style={{zIndex: 5}}
        onChange={(e) => onToChange(e.target.value)}
        aria-label="Цена до"
      />
    </div>
  );
}
