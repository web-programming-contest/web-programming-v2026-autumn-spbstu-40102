import {useEffect, useState} from 'react';
import {api} from '../api';
import {Carousel, ProductModal} from '../components/Product';
import {PhoneIcon, MailIcon, PinIcon} from '../components/Layout';

const DAY_MS = 24 * 60 * 60 * 1000;

const fmt = (n) => n.toLocaleString('ru-RU');

const ADVANTAGES = [
  {
    icon: '🚀',
    color: 'pink',
    title: 'Утром заказали, вечером получили',
    text: 'Привезём заказ по Санкт-Петербургу уже сегодня',
  },
  {
    icon: '🛡',
    color: 'blue',
    title: 'С товаром что-то не так? Вернём деньги',
    text: 'Без лишних вопросов и длинных анкет',
  },
  {
    icon: '✅',
    color: 'green',
    title: 'Только оригинальные товары',
    text: 'Официальные поставки и гарантия производителя',
  },
];

export default function HomePage() {
  const [goods, setGoods] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api('/goods')
      .then(setGoods)
      .catch(() => setGoods([]));
  }, []);

  const hits = goods.filter((g) => g.isHit);
  const newItems = goods.filter((g) => g.isNew);

  // Рекламный пул: товары с полем promo. Как будто продавцы выкупили баннер.
  // Баннер ротируется: каждый день — следующий товар из пула.
  const pool = goods.filter((g) => g.promo);
  const promo =
    pool.length > 0
      ? pool[Math.floor(Date.now() / DAY_MS) % pool.length]
      : null;

  return (
    <div className="container">
      {promo ? (
        <section
          className="hero"
          role="button"
          tabIndex={0}
          title="Открыть карточку товара"
          onClick={() => setSelected(promo)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setSelected(promo);
            }
          }}
        >
          <div className="hero-content">
            <span
              className={`hero-chip ${
                promo.promo === 'sale' ? 'chip-sale' : 'chip-new'
              }`}
            >
              {promo.promo === 'sale'
                ? `РАСПРОДАЖА -${Math.round(
                    (1 - promo.price / promo.oldPrice) * 100,
                  )}%`
                : 'НОВИНКА'}
            </span>
            <h1 className="hero-title">SUPER SALE</h1>
            <p className="hero-sub">{promo.name}</p>
            <div className="hero-prices">
              {promo.promo === 'sale' && promo.oldPrice ? (
                <span className="hero-old">{fmt(promo.oldPrice)} ₽</span>
              ) : null}
              <span className="hero-new">{fmt(promo.price)} ₽</span>
            </div>
          </div>
          <img className="hero-img" src={promo.image} alt={promo.name} />
        </section>
      ) : (
        <section className="hero">
          <div className="hero-content">
            <h1 className="hero-title">SUPER SALE</h1>
            <p className="hero-sub">
              Смартфоны, наушники, часы и техника для жизни и работы
            </p>
          </div>
        </section>
      )}

      <Carousel
        title="Хиты продаж"
        icon="flame"
        description="Тысячи покупателей уже одобрили эти товары. Самые популярные, проверенные и надёжные гаджеты!"
        items={hits}
      />

      <Carousel
        title="Новинки"
        icon="new"
        description="Их только произвели — они уже у нас! Всё самое новое и свежее на рынке электроники"
        items={newItems}
      />

      <section className="section advantages">
        <h2>Преимущества</h2>
        <div className="advantages-grid">
          {ADVANTAGES.map((adv) => (
            <div className="advantage" key={adv.title}>
              <div className={`adv-icon adv-${adv.color}`}>{adv.icon}</div>
              <h3>{adv.title}</h3>
              <p>{adv.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section contacts">
        <h2>Работаем 24/7</h2>
        <div className="contacts-list">
          <a className="contact" href="tel:88006783424">
            <PhoneIcon />
            <span>8 (800) 678-34-24</span>
          </a>
          <a className="contact" href="mailto:gadget@hub.ru">
            <MailIcon />
            <span>gadget@hub.ru</span>
          </a>
          <a
            className="contact"
            href="https://yandex.ru/maps/?text=Санкт-Петербург, улица Барочная, 7 корпус 2"
            target="_blank"
            rel="noreferrer"
            title="Открыть на Яндекс Картах"
          >
            <PinIcon />
            <span>Санкт-Петербург, ул. Барочная, д.7, корпус 2</span>
          </a>
        </div>
      </section>

      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
