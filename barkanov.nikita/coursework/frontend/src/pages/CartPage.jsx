import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {api} from '../api';
import {useCart} from '../context/AppContext';
import {ConfirmDialog, Modal, QtyInput} from '../components/ui';

const FALLBACK = '/images/placeholder.svg';
const EMPTY_FORM = {
  email: '',
  phone: '',
  delivery: 'Самовывоз',
  address: '',
  payment: 'Не выбрано',
  packaging: false,
};

// 1 товар / 2-4 товара / 5+ товаров
function pluralize(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return one;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return few;
  }
  return many;
}

export default function CartPage() {
  const {cart, inc, dec, setQty, removeMany} = useCart();
  const [tab, setTab] = useState('cart');
  const [goods, setGoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [checked, setChecked] = useState(null); // null = все отмечены (по умолчанию)
  const [confirm, setConfirm] = useState(null); // { ids: [...], name: '...' } — что удаляем
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [lastOrder, setLastOrder] = useState(null); // номер успешного заказа

  useEffect(() => {
    api('/goods')
      .then(setGoods)
      .catch(() => setGoods([]));
  }, []);

  useEffect(() => {
    if (tab === 'history') {
      api('/orders')
        .then(setOrders)
        .catch(() => setOrders([]));
    }
  }, [tab]);

  const rows = goods
    .filter((g) => cart[g.id])
    .map((g) => ({...g, qty: cart[g.id], sum: g.price * cart[g.id]}));

  // Отмеченные товары: по умолчанию — все
  const ids = rows.map((r) => r.id);
  const active =
    checked === null ? ids : ids.filter((id) => checked.includes(id));
  const selectedRows = rows.filter((r) => active.includes(r.id));
  const total = selectedRows.reduce((acc, r) => acc + r.sum, 0);
  const selectedCount = selectedRows.reduce((acc, r) => acc + r.qty, 0);

  const toggleCheck = (id) =>
    setChecked((c) => {
      const base = c === null ? ids : c;
      return base.includes(id) ? base.filter((v) => v !== id) : [...base, id];
    });

  const allChecked = rows.length > 0 && selectedRows.length === rows.length;
  const toggleAll = () => setChecked(allChecked ? [] : null);

  const doRemove = (idsToRemove) => {
    removeMany(idsToRemove);
    setChecked((c) => {
      if (c === null) {
        return null;
      }
      return c.filter((v) => !idsToRemove.includes(v));
    });
    setConfirm(null);
  };

  const set = (field) => (e) =>
    setForm((f) => ({
      ...f,
      [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    }));

  const submitOrder = async (e) => {
    e.preventDefault();
    if (selectedRows.length === 0) {
      alert('Отметьте товары для оформления заказа');
      return;
    }
    const errs = {};
    if (!form.phone.trim()) {
      errs.phone = 'Заполните обязательное поле';
    }
    if (form.delivery === 'Доставка' && !form.address.trim()) {
      errs.address = 'Заполните обязательное поле';
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    try {
      const order = await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: selectedRows.map((r) => ({id: r.id, qty: r.qty})),
          email: form.email,
          phone: form.phone,
          delivery: form.delivery,
          address: form.address,
          payment: form.payment === 'Не выбрано' ? 'По карте' : form.payment,
          packaging: form.packaging,
        }),
      });
      // Заказ оформлен: из корзины уходят только заказанные товары, остальные остаются
      removeMany(selectedRows.map((r) => r.id));
      setChecked((c) => {
        if (c === null) {
          return null;
        }
        return c.filter((v) => !selectedRows.some((r) => r.id === v));
      });
      setForm(EMPTY_FORM);
      setLastOrder(order);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="container">
      <h1>Корзина</h1>
      <div className="tabs">
        <button
          className={`tab${tab === 'cart' ? ' active' : ''}`}
          onClick={() => setTab('cart')}
        >
          Корзина
        </button>
        <button
          className={`tab${tab === 'history' ? ' active' : ''}`}
          onClick={() => setTab('history')}
        >
          История заказов
        </button>
      </div>

      {tab === 'cart' && (
        <div className="cart-tab">
          {rows.length === 0 && !lastOrder ? (
            <div className="empty-cart">
              <h2>Пока пусто</h2>
              <p>
                Ознакомьтесь с новинками и хитами на главной или найдите нужное
                в каталоге
              </p>
              <div className="empty-actions">
                <Link to="/catalog" className="btn btn-primary">
                  Перейти в каталог
                </Link>
                <Link to="/" className="btn-link">
                  Главная страница
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="cart-tools">
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={toggleAll}
                  />
                  <span>Выбрать все</span>
                </label>
                <button
                  className="cart-remove"
                  onClick={() =>
                    allChecked
                      ? setConfirm({ids: [...ids], name: null, all: true})
                      : setConfirm({ids: [...active], name: null})
                  }
                  hidden={!allChecked && selectedRows.length <= 1}
                >
                  {allChecked ? '✕ Удалить все' : '✕ Удалить выбранное'}
                </button>
              </div>

              <div className="cart-list">
                {rows.map((r) => (
                  <div className="cart-item" key={r.id}>
                    <input
                      type="checkbox"
                      checked={active.includes(r.id)}
                      onChange={() => toggleCheck(r.id)}
                      aria-label="Выбрать товар"
                    />
                    <img
                      className="cart-img"
                      src={r.image}
                      alt={r.name}
                      onError={(e) => {
                        if (e.currentTarget.src !== FALLBACK) {
                          e.currentTarget.src = FALLBACK;
                        }
                      }}
                    />
                    <div className="cart-info">
                      <span className="cart-name">{r.name}</span>
                      <span className="cart-unit">
                        {r.price.toLocaleString('ru-RU')} ₽ / шт
                      </span>
                    </div>
                    <QtyInput
                      value={r.qty}
                      onInc={() => inc(r.id)}
                      onDec={() => dec(r.id)}
                      onSet={(n) => setQty(r.id, n)}
                    />
                    <span className="cart-sum">
                      {r.sum.toLocaleString('ru-RU')} ₽
                    </span>
                    <button
                      className="cart-remove"
                      onClick={() => setConfirm({ids: [r.id], name: r.name})}
                    >
                      ✕ Удалить
                    </button>
                  </div>
                ))}
              </div>

              <p className="cart-summary">
                {selectedCount}{' '}
                {pluralize(selectedCount, 'товар', 'товара', 'товаров')} на{' '}
                {total.toLocaleString('ru-RU')} ₽
              </p>

              <section className="order-section">
                <h2>Оформление заказа</h2>
                <form onSubmit={submitOrder} noValidate>
                  <div className="form-row">
                    <label className="field">
                      <span>
                        Телефон <span className="req">*</span>
                      </span>
                      <input
                        type="tel"
                        value={form.phone}
                        className={errors.phone ? 'invalid' : ''}
                        onChange={set('phone')}
                        placeholder="+7 (999) 000-00-00"
                      />
                      {errors.phone && (
                        <span className="field-error">{errors.phone}</span>
                      )}
                    </label>
                    <label className="field">
                      <span>E-mail</span>
                      <input
                        type="email"
                        value={form.email}
                        onChange={set('email')}
                        placeholder="you@example.ru"
                      />
                    </label>
                  </div>

                  <div className="field">
                    <span>Способ получения</span>
                    <div className="radio-row">
                      <label className="radio">
                        <input
                          type="radio"
                          name="delivery"
                          value="Самовывоз"
                          checked={form.delivery === 'Самовывоз'}
                          onChange={set('delivery')}
                        />
                        <span>Самовывоз</span>
                      </label>
                      <label className="radio">
                        <input
                          type="radio"
                          name="delivery"
                          value="Доставка"
                          checked={form.delivery === 'Доставка'}
                          onChange={set('delivery')}
                        />
                        <span>Доставка</span>
                      </label>
                    </div>
                  </div>

                  {form.delivery === 'Доставка' && (
                    <label className="field">
                      <span>
                        Адрес доставки <span className="req">*</span>
                      </span>
                      <input
                        type="text"
                        value={form.address}
                        className={errors.address ? 'invalid' : ''}
                        onChange={set('address')}
                        placeholder="Улица, дом, квартира"
                      />
                      {errors.address && (
                        <span className="field-error">{errors.address}</span>
                      )}
                    </label>
                  )}

                  <label className="field">
                    <span>Способ оплаты</span>
                    <select value={form.payment} onChange={set('payment')}>
                      <option value="Не выбрано">Не выбрано</option>
                      <option value="По карте">По карте</option>
                      <option value="Наличными">Наличными</option>
                    </select>
                  </label>

                  <label className="checkbox">
                    <input
                      type="checkbox"
                      checked={form.packaging}
                      onChange={set('packaging')}
                    />
                    <span>Нужна упаковка</span>
                  </label>

                  <button type="submit" className="btn btn-primary btn-block">
                    Оформить заказ
                  </button>
                </form>
              </section>
            </>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="history-tab">
          {orders.length === 0 ? (
            <p className="empty">Заказов пока нет</p>
          ) : (
            <div className="orders-table">
              {orders.map((o) => (
                <div className="orders-row" key={o.id}>
                  <span className="orders-id">
                    № {o.id} от {o.date}
                  </span>
                  <span>
                    {o.count} {pluralize(o.count, 'товар', 'товара', 'товаров')}
                  </span>
                  <span className="orders-total">
                    {o.total.toLocaleString('ru-RU')} ₽
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!confirm}
        text={
          confirm
            ? confirm.all
              ? 'Вы действительно хотите удалить все товары из корзины?'
              : confirm.ids.length > 1
                ? `Вы действительно хотите удалить выбранные товары (${
                    confirm.ids.length
                  })`
                : `Вы действительно хотите удалить ${confirm.name}?`
            : ''
        }
        onConfirm={() => doRemove(confirm.ids)}
        onCancel={() => setConfirm(null)}
      />

      <Modal open={!!lastOrder} onClose={() => setLastOrder(null)} narrow>
        <div className="success-modal">
          <div className="success-emoji">😊</div>
          <h2>Спасибо за заказ!</h2>
          <p>Номер заказа {lastOrder && lastOrder.id}.</p>
          <p>
            Мы свяжемся с вами в течение 10 минут, чтобы уточнить удобное для
            вас время доставки
          </p>
          <button
            className="btn btn-primary"
            onClick={() => setLastOrder(null)}
          >
            Ок
          </button>
        </div>
      </Modal>
    </div>
  );
}
