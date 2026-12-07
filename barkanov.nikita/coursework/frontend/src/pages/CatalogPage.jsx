import {useEffect, useMemo, useState} from 'react';
import {api} from '../api';
import {ProductCard, ProductModal} from '../components/Product';
import {Pagination, DualRange} from '../components/ui';

const PER_PAGE = 9;

const EMPTY_FILTERS = {priceFrom: '', priceTo: '', types: [], colors: []};

// Сортировка по методичке: свойство (цена / популярность / новизна)
// и направление (возрастание / убывание)
const SORT_FIELDS = [
  {key: 'price', label: 'Цена'},
  {key: 'popularity', label: 'Популярность'},
  {key: 'novelty', label: 'Новизна'},
];

const SORT_DIRS = [
  {key: 'asc', label: 'Возрастание'},
  {key: 'desc', label: 'Убывание'},
];

const DEFAULT_SORT = {field: 'price', dir: 'asc'};

// Сравнение по выбранному свойству и направлению.
// Правило единое: «возрастание» — от меньшего к большему.
// Для новизны порядок такой: не-новинки раньше новинок, при равенстве —
// меньший id раньше (у нас большие id — более новые товары).
function compareGoods(a, b, field, dir) {
  const sign = dir === 'asc' ? 1 : -1;
  switch (field) {
    case 'popularity':
      return sign * (a.popularity - b.popularity);
    case 'novelty':
      return sign * (a.isNew - b.isNew || a.id - b.id);
    default:
      return sign * (a.price - b.price);
  }
}

export default function CatalogPage() {
  const [goods, setGoods] = useState([]);
  const [draft, setDraft] = useState(EMPTY_FILTERS); // черновик фильтров в панели
  const [filters, setFilters] = useState(EMPTY_FILTERS); // применённые фильтры
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api('/goods')
      .then(setGoods)
      .catch(() => setGoods([]));
  }, []);

  const types = useMemo(() => [...new Set(goods.map((g) => g.type))], [goods]);
  const colors = useMemo(
    () => [...new Set(goods.map((g) => g.color))],
    [goods],
  );
  const maxPrice = useMemo(
    () => goods.reduce((m, g) => Math.max(m, g.price), 0),
    [goods],
  );
  const minPrice =
    useMemo(
      () => goods.reduce((m, g) => Math.min(m, g.price), Infinity),
      [goods],
    ) || 0;

  // Минимальная разница между «От» и «До», чтобы бегунки не слипались
  const GAP = 100;
  const fromVal = draft.priceFrom === '' ? minPrice : Number(draft.priceFrom);
  const toVal = draft.priceTo === '' ? maxPrice : Number(draft.priceTo);
  const clampFrom = (v) => Math.max(minPrice, Math.min(Number(v), toVal - GAP));
  const clampTo = (v) => Math.min(maxPrice, Math.max(Number(v), fromVal + GAP));

  // Фильтрация и сортировка списка на фронтенде
  const filtered = useMemo(() => {
    let list = goods;
    if (filters.priceFrom !== '') {
      list = list.filter((g) => g.price >= Number(filters.priceFrom));
    }
    if (filters.priceTo !== '') {
      list = list.filter((g) => g.price <= Number(filters.priceTo));
    }
    if (filters.types.length > 0) {
      list = list.filter((g) => filters.types.includes(g.type));
    }
    if (filters.colors.length > 0) {
      list = list.filter((g) => filters.colors.includes(g.color));
    }

    const sorted = [...list].sort((a, b) =>
      compareGoods(a, b, sort.field, sort.dir),
    );
    return sorted;
  }, [goods, filters, sort]);

  const totalPages = Math.max(Math.ceil(filtered.length / PER_PAGE), 1);

  // При смене фильтров или сортировки возвращаемся на первую страницу
  useEffect(() => {
    setPage(1);
  }, [filters, sort]);

  // Переключение страницы: наверху список и начинается с начала новой страницы
  const changePage = (p) => {
    setPage(p);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const start = (page - 1) * PER_PAGE;
  const visible = filtered.slice(start, start + PER_PAGE);

  const toggle = (field, value) =>
    setDraft((d) => ({
      ...d,
      [field]: d[field].includes(value)
        ? d[field].filter((v) => v !== value)
        : [...d[field], value],
    }));

  const resetFilters = () => {
    setDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
  };

  // «Выбрать все» в группе фильтров: если выбраны не все — выбрать все,
  // если все — снять выбор
  const toggleAll = (field, options) => {
    const current = draft[field];
    const all = options.every((o) => current.includes(o));
    setDraft((d) => ({...d, [field]: all ? [] : options}));
  };

  return (
    <div className="container">
      <h1>Каталог товаров</h1>
      <div className="catalog-layout">
        <div className="catalog-main">
          <div className="sort-bar">
            {SORT_FIELDS.map((s) => (
              <button
                key={s.key}
                className={`sort-btn${sort.field === s.key ? ' active' : ''}`}
                onClick={() => setSort((prev) => ({...prev, field: s.key}))}
              >
                {s.label}
              </button>
            ))}
            <span className="sort-divider" />
            {SORT_DIRS.map((d) => (
              <button
                key={d.key}
                className={`sort-btn${sort.dir === d.key ? ' active' : ''}`}
                onClick={() => setSort((prev) => ({...prev, dir: d.key}))}
              >
                {d.label}
              </button>
            ))}
            <span className="sort-count">Найдено: {filtered.length}</span>
          </div>

          {visible.length === 0 ? (
            <p className="empty">Товары по вашему запросу не найдены</p>
          ) : (
            <div className="catalog-grid">
              {visible.map((p) => (
                <ProductCard key={p.id} product={p} onOpen={setSelected} />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={changePage}
          />
        </div>

        <aside className="filters">
          <div className="filter-group">
            <span className="filter-title">Цена</span>
            <div className="price-inputs">
              <input
                type="number"
                min="0"
                placeholder="От"
                value={draft.priceFrom}
                onChange={(e) =>
                  setDraft({...draft, priceFrom: e.target.value})
                }
              />
              <input
                type="number"
                min="0"
                placeholder="До"
                value={draft.priceTo}
                onChange={(e) => setDraft({...draft, priceTo: e.target.value})}
              />
            </div>
            <DualRange
              min={minPrice}
              max={maxPrice}
              from={fromVal}
              to={toVal}
              onFromChange={(v) =>
                setDraft({...draft, priceFrom: clampFrom(v)})
              }
              onToChange={(v) => setDraft({...draft, priceTo: clampTo(v)})}
            />
          </div>

          <div className="filter-group">
            <span className="filter-title">
              Тип товара
              <button
                className="filter-select-all"
                onClick={() => toggleAll('types', types)}
                disabled={types.length === 0}
              >
                {types.length > 0 && types.every((t) => draft.types.includes(t))
                  ? 'Снять все'
                  : 'Выбрать все'}
              </button>
            </span>
            {types.map((t) => (
              <label className="checkbox" key={t}>
                <input
                  type="checkbox"
                  checked={draft.types.includes(t)}
                  onChange={() => toggle('types', t)}
                />
                <span>{t}</span>
              </label>
            ))}
          </div>

          <div className="filter-group">
            <span className="filter-title">
              Цвет
              <button
                className="filter-select-all"
                onClick={() => toggleAll('colors', colors)}
                disabled={colors.length === 0}
              >
                {colors.length > 0 &&
                colors.every((c) => draft.colors.includes(c))
                  ? 'Снять все'
                  : 'Выбрать все'}
              </button>
            </span>
            {colors.map((c) => (
              <label className="checkbox" key={c}>
                <input
                  type="checkbox"
                  checked={draft.colors.includes(c)}
                  onChange={() => toggle('colors', c)}
                />
                <span>{c}</span>
              </label>
            ))}
          </div>

          <button
            className="btn btn-primary btn-block"
            onClick={() => setFilters(draft)}
          >
            Показать
          </button>
          <button className="btn btn-outline btn-block" onClick={resetFilters}>
            Сбросить
          </button>
        </aside>
      </div>
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
