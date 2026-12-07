import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Rating, Labels, Modal, QtyInput} from './ui';
import {useCart, useAuth} from '../context/AppContext';

const FALLBACK = '/images/placeholder.svg';

function handleImgError(e) {
  if (e.currentTarget.src !== FALLBACK) {
    e.currentTarget.src = FALLBACK;
  }
}

const fmt = (n) => n.toLocaleString('ru-RU');

// Блок добавления в корзину: кнопка «В корзину», а после добавления —
// контрол количества и розовая кнопка «В корзине N шт.».
// Добавлять можно только вошедшим: гость отправляется на страницу входа.
export function AddToCart({product}) {
  const {cart, add, inc, dec, setQty} = useCart();
  const {user} = useAuth();
  const navigate = useNavigate();
  const qty = cart[product.id] || 0;

  const addToCart = (e) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    add(product.id);
  };

  if (qty === 0) {
    return (
      <button
        className="btn btn-primary btn-block"
        onClick={addToCart}
        title={user ? '' : 'Войдите, чтобы добавить товар в корзину'}
      >
        <CartIconSmall />В корзину
      </button>
    );
  }

  return (
    <div className="added-row" onClick={(e) => e.stopPropagation()}>
      <QtyInput
        value={qty}
        onInc={() => inc(product.id)}
        onDec={() => dec(product.id)}
        onSet={(n) => setQty(product.id, n)}
      />
      <button
        className="btn btn-pink btn-block"
        title="Перейти в корзину"
        onClick={(e) => {
          e.stopPropagation();
          navigate('/cart');
        }}
      >
        <CartIconSmall />В корзине {qty} шт.
      </button>
    </div>
  );
}

function CartIconSmall() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="21" r="1.4" />
      <circle cx="19" cy="21" r="1.4" />
      <path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h8.9a2 2 0 0 0 2-1.6L21.5 7H6" />
    </svg>
  );
}

// Карточка товара в сетке каталога и каруселях
export function ProductCard({product, onOpen}) {
  return (
    <div className="product-card" onClick={() => onOpen(product)}>
      <div className="card-media">
        <Labels product={product} />
        <img src={product.image} alt={product.name} onError={handleImgError} />
      </div>
      <div className="card-price">{fmt(product.price)} ₽</div>
      <h3 className="card-name" title={product.name}>
        {product.name}
      </h3>
      <Rating value={product.rating} />
      <AddToCart product={product} />
    </div>
  );
}

// Pop-up с подробным описанием товара
export function ProductModal({product, onClose}) {
  if (!product) {
    return null;
  }

  return (
    <Modal open={!!product} onClose={onClose} wide>
      <div className="product-modal">
        <div className="product-modal-image">
          <img
            src={product.image}
            alt={product.name}
            onError={handleImgError}
          />
        </div>
        <div className="product-modal-info">
          <h2 className="product-modal-name">{product.name}</h2>
          <Rating value={product.rating} />
          <p className="product-modal-desc">{product.description}</p>
          <h4>Характеристики</h4>
          <ul className="specs">
            {Object.entries(product.specs || {}).map(([key, value]) => (
              <li key={key}>
                <span>{key}</span>
                <span>{value}</span>
              </li>
            ))}
          </ul>
          <div className="product-modal-bottom">
            <span className="price price-big">{fmt(product.price)} ₽</span>
            <AddToCart product={product} />
          </div>
        </div>
      </div>
    </Modal>
  );
}

const VISIBLE = 3;

// Закольцованная карусель: стрелки переключают страницы по кругу
export function Carousel({title, icon, description, items}) {
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);

  const pages = [];
  for (let i = 0; i < items.length; i += VISIBLE) {
    pages.push(items.slice(i, i + VISIBLE));
  }
  const totalPages = Math.max(pages.length, 1);
  const prev = () => setPage((p) => (p - 1 + totalPages) % totalPages);
  const next = () => setPage((p) => (p + 1) % totalPages);

  return (
    <section className="section carousel">
      <div className="carousel-head">
        <div>
          <div className="carousel-title">
            <span
              className={`carousel-icon ${
                icon === 'flame' ? 'icon-flame' : 'icon-new'
              }`}
            >
              {icon === 'flame' ? '🔥' : '✨'}
            </span>
            <h2>{title}</h2>
          </div>
          {description && <p className="carousel-desc">{description}</p>}
        </div>
        <div className="carousel-arrows">
          <button className="arrow-btn" onClick={prev} aria-label="Назад">
            ‹
          </button>
          <button className="arrow-btn" onClick={next} aria-label="Вперёд">
            ›
          </button>
        </div>
      </div>
      <div className="carousel-viewport">
        <div
          className="carousel-track"
          style={{transform: `translateX(-${page * 100}%)`}}
        >
          {pages.map((chunk, i) => (
            <div className="carousel-page" key={i}>
              {chunk.map((p) => (
                <ProductCard key={p.id} product={p} onOpen={setSelected} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
