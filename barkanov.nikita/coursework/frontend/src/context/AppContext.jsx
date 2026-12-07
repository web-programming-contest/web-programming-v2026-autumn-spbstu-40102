import {createContext, useContext, useState} from 'react';
import {api} from '../api';

// ---------- Авторизация ----------

const AuthContext = createContext(null);

export function AuthProvider({children}) {
  const [user, setUser] = useState(
    () => localStorage.getItem('gadget_hub_user') || null,
  );

  const login = async (username, password) => {
    const data = await api('/login', {
      method: 'POST',
      body: JSON.stringify({username, password}),
    });
    localStorage.setItem('gadget_hub_token', data.token);
    localStorage.setItem('gadget_hub_user', data.username);
    setUser(data.username);
  };

  const logout = async () => {
    try {
      await api('/logout', {method: 'POST'});
    } catch {
      // если сессия на сервере уже истекла — просто разлогиниваемся локально
    }
    localStorage.removeItem('gadget_hub_token');
    localStorage.removeItem('gadget_hub_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{user, login, logout}}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

// ---------- Корзина (localStorage) ----------

const CART_KEY = 'gadget_hub_cart';
const CartContext = createContext(null);

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || {};
  } catch {
    return {};
  }
}

// Корзина хранится в localStorage: { [id товара]: количество }
export function CartProvider({children}) {
  const [cart, setCart] = useState(loadCart);

  const update = (fn) =>
    setCart((prev) => {
      const next = fn(prev);
      localStorage.setItem(CART_KEY, JSON.stringify(next));
      return next;
    });

  const add = (id) => update((c) => ({...c, [id]: (c[id] || 0) + 1}));
  const inc = (id) => update((c) => ({...c, [id]: (c[id] || 0) + 1}));
  const dec = (id) =>
    update((c) => {
      const next = {...c};
      const qty = (c[id] || 0) - 1;
      if (qty <= 0) {
        delete next[id];
      } else {
        next[id] = qty;
      }
      return next;
    });
  const setQty = (id, qty) =>
    update((c) => {
      const next = {...c};
      if (qty <= 0) {
        delete next[id];
      } else {
        next[id] = qty;
      }
      return next;
    });
  const remove = (id) =>
    update((c) => {
      const next = {...c};
      delete next[id];
      return next;
    });
  const removeMany = (ids) =>
    update((c) => {
      const next = {...c};
      ids.forEach((i) => delete next[i]);
      return next;
    });
  // Очистка корзины после оформления заказа
  const clear = () => update(() => ({}));

  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <CartContext.Provider
      value={{cart, add, inc, dec, setQty, remove, removeMany, clear, count}}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
