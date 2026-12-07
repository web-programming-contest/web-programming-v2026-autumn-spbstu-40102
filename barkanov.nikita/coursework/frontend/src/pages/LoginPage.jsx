import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AppContext';

export default function LoginPage() {
  const {login, user} = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    // Валидация: пустые поля не отправляются на сервер
    const errs = {};
    if (!username.trim()) {
      errs.username = 'Заполните обязательное поле';
    }
    if (!password.trim()) {
      errs.password = 'Заполните обязательное поле';
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    setServerError('');
    try {
      await login(username.trim(), password);
      // После успешного входа отправляем на главную
      navigate('/');
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decor decor-1" />
      <div className="login-decor decor-2" />
      <div className="login-decor decor-3" />
      <div className="login-card">
        <h1>Добро пожаловать!</h1>
        {user && <p className="login-hint">Вы уже вошли как {user}.</p>}
        <form onSubmit={submit} noValidate>
          <label className="field">
            <span>Логин</span>
            <input
              type="text"
              value={username}
              className={errors.username ? 'invalid' : ''}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Введите логин"
            />
            {errors.username && (
              <span className="field-error">{errors.username}</span>
            )}
          </label>
          <label className="field">
            <span>Пароль</span>
            <input
              type="password"
              value={password}
              className={errors.password ? 'invalid' : ''}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
            />
            {errors.password && (
              <span className="field-error">{errors.password}</span>
            )}
          </label>
          {serverError && <div className="server-error">{serverError}</div>}
          <button type="submit" className="btn btn-primary btn-block">
            Войти
          </button>
        </form>
      </div>
    </div>
  );
}
