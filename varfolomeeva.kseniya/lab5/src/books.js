import masterCover from '../assets/master.webp';
import picnicCover from '../assets/picnic.webp';
import wavesCover from '../assets/waves.webp';
import janeCover from '../assets/jane.webp';

export const books = [
  {
    id: 'master',
    title: 'Мастер и Маргарита',
    author: 'Михаил Булгаков',
    rating: 4.9,
    description:
      'В Москву приезжает загадочный Воланд. Его появление меняет судьбы писателя и женщины, которая в него верит.',
    price: 790,
    cover: masterCover,
  },
  {
    id: 'picnic',
    title: 'Пикник на обочине',
    author: 'Аркадий и Борис Стругацкие',
    rating: 4.8,
    description:
      'Сталкер Рэдрик Шухарт возвращается в Зону, где любой предмет может оказаться ценностью или ловушкой.',
    price: 650,
    cover: picnicCover,
  },
  {
    id: 'waves',
    title: 'Волны',
    author: 'Вирджиния Вулф',
    rating: 4.6,
    description:
      'Шесть друзей рассказывают о своей жизни. Их голоса переплетаются от детства до старости.',
    price: 890,
    cover: wavesCover,
  },
  {
    id: 'jane',
    title: 'Джейн Эйр',
    author: 'Шарлотта Бронте',
    rating: 4.8,
    description:
      'Молодая гувернантка приезжает в Торнфилд, где ей предстоит узнать тайну хозяина дома.',
    price: 740,
    cover: janeCover,
  },
];
