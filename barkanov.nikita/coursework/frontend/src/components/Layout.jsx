import {Link, NavLink} from 'react-router-dom';
import {useAuth, useCart} from '../context/AppContext';

// ---------- Иконки ----------

const S = 18;

export function CatalogIcon() {
  return (
    <svg
      width={S}
      height={S}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export function CartIcon() {
  return (
    <svg
      width={S}
      height={S}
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

export function UserIcon() {
  return (
    <svg
      width={S}
      height={S}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  );
}

export function PhoneIcon({size = 16}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg
      width={S}
      height={S}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  );
}

export function PinIcon() {
  return (
    <svg
      width={S}
      height={S}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

// ---------- Шапка ----------

export function Header() {
  const {user, logout} = useAuth();
  const {count, clear} = useCart();

  // При выходе корзина тоже очищается: товары жили в localStorage,
  // и оставлять их после выхода было бы странно
  const handleLogout = () => {
    logout();
    clear();
  };

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          Gadget Hub
        </Link>
        <nav className="nav">
          <NavLink
            to="/catalog"
            className={({isActive}) => `nav-link${isActive ? ' active' : ''}`}
          >
            <CatalogIcon />
            <span>Каталог</span>
          </NavLink>
          <NavLink
            to="/cart"
            className={({isActive}) =>
              `nav-link cart-link${isActive ? ' active' : ''}`
            }
          >
            <CartIcon />
            <span>Корзина</span>
            {user && count > 0 && <span className="cart-badge">{count}</span>}
          </NavLink>
          {user ? (
            <button className="nav-link" onClick={handleLogout}>
              <UserIcon />
              <span>Выйти</span>
            </button>
          ) : (
            <Link to="/login" className="nav-link">
              <UserIcon />
              <span>Войти</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

// ---------- Подвал ----------

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-logo">Gadget Hub</div>
          <div className="footer-tagline">Магазин надёжных гаджетов</div>
          <div className="footer-copy">
            © 2024 ООО «Гаджет Хаб». Все права защищены
          </div>
        </div>
        <div className="footer-right">
          <a href="tel:88006783424" className="footer-phone">
            <PhoneIcon size={18} />8 (800) 678-34-24
          </a>
          <div className="socials">
            <a
              className="social social-vk"
              href="https://vk.com"
              target="_blank"
              rel="noreferrer"
              aria-label="VK"
              title="Мы во ВКонтакте"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12.7 17.3c-5 0-7.9-3.4-8-9.1h2.5c.1 4.2 1.9 5.9 3.3 6.3V8.2h2.4v3.6c1.4-.2 2.8-1.7 3.3-3.6h2.4c-.4 2.2-1.9 3.7-3 4.3 1.1.5 2.8 1.9 3.4 4.5h-2.7c-.5-1.9-1.8-3.4-3.4-3.6v3.6c-.2.2-.4.3-.2.3z" />
              </svg>
            </a>
            <a
              className="social social-tg"
              href="https://t.me/gadgethub"
              target="_blank"
              rel="noreferrer"
              aria-label="Telegram"
              title="Мы в Telegram"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M9.04 15.9l-.38 4.02c.54 0 .78-.23 1.06-.51l2.55-2.42 5.28 3.87c.97.53 1.66.26 1.92-.89L23.1 4.63c.31-1.42-.51-1.98-1.46-1.63L2.8 10.83c-1.4.55-1.38 1.33-.24 1.68l4.62 1.44 10.72-6.76c.5-.33.97-.15.59.18l-9.45 8.53z" />
              </svg>
            </a>
            <a
              className="social social-wa"
              href="https://wa.me/78006783424"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              title="Мы в WhatsApp"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
