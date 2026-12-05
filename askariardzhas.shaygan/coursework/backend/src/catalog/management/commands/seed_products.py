from decimal import Decimal

from catalog.models import Product
from django.core.management.base import BaseCommand


def make_product(
    id_,
    name,
    price,
    category,
    color,
    rating,
    popularity,
    is_new=False,
    is_hit=False,
):
    return {
        "id": id_,
        "name": name,
        "image_path": f"/assets/images/goods/image_{id_}.png",
        "price_kopecks": price * 100,
        "category": category,
        "color": color,
        "rating": Decimal(str(rating)),
        "popularity": popularity,
        "is_new": is_new,
        "is_hit": is_hit,
        "description": (
            f"{name}. Надёжный гаджет для дома, работы и повседневных задач."
        ),
        "specifications": {
            "Категория": category,
            "Цвет": color,
            "Гарантия": "1 год",
        },
    }


PRODUCTS = [
    make_product(
        1, "Внешний аккумулятор 10000mAh, белый", 2590, "Аксессуары", "Белый", 4.6, 64
    ),
    make_product(
        2, "Внешний аккумулятор 10000mAh, черный", 2490, "Аксессуары", "Черный", 4.7, 70
    ),
    make_product(3, "Bluetooth гарнитура, черный", 1990, "Наушники", "Черный", 4.4, 51),
    make_product(4, "Bluetooth гарнитура, серый", 1990, "Наушники", "Серый", 4.3, 45),
    make_product(
        5, "Беспроводная акустика", 4990, "Аудио", "Розовый", 3.6, 88, False, True
    ),
    make_product(
        6, "Смартфон 256 ГБ фиолетовый", 43990, "Смартфоны", "Фиолетовый", 4.2, 78
    ),
    make_product(7, "Смартфон 256 ГБ черный", 42990, "Смартфоны", "Черный", 4.4, 81),
    make_product(8, "Смартфон 256 ГБ белый", 41990, "Смартфоны", "Белый", 4.5, 76),
    make_product(
        9, "Часы с GPS трекером черные", 6990, "Часы", "Черный", 4.1, 82, False, True
    ),
    make_product(10, "Часы с GPS трекером синие", 6990, "Часы", "Синий", 4.2, 69),
    make_product(
        11, "Фитнес-браслет ASK-B19 зеленый", 2299, "Часы", "Зеленый", 4.0, 55
    ),
    make_product(12, "Фитнес-браслет ASK-B19 черный", 2299, "Часы", "Черный", 4.0, 57),
    make_product(13, "Наушники белые", 8990, "Наушники", "Белый", 4.6, 74),
    make_product(14, "Наушники синие", 8990, "Наушники", "Синий", 4.5, 62),
    make_product(
        15, "Наушники черные", 8990, "Наушники", "Черный", 4.8, 91, False, True
    ),
    make_product(16, "Видеокамера для блогера", 15990, "Камеры", "Черный", 4.5, 44),
    make_product(17, "Микрофон с разъемом Type-C", 4990, "Камеры", "Черный", 4.4, 48),
    make_product(
        18, "Чехол-подвеска с карабином, красный", 990, "Аксессуары", "Красный", 4.2, 34
    ),
    make_product(
        19, "Чехол-подвеска с карабином, белый", 990, "Аксессуары", "Белый", 4.2, 30
    ),
    make_product(
        20, "Чехол-подвеска с карабином, серый", 990, "Аксессуары", "Серый", 4.2, 29
    ),
    make_product(
        21, "Чехол-подвеска с карабином, желтый", 990, "Аксессуары", "Желтый", 4.3, 31
    ),
    make_product(22, "Беспроводная акустика, серый", 4990, "Аудио", "Серый", 3.9, 49),
    make_product(
        23, "Беспроводная акустика, голубой", 4990, "Аудио", "Голубой", 4.0, 53
    ),
    make_product(
        24, "Беспроводная акустика, бежевый", 4990, "Аудио", "Бежевый", 3.8, 38
    ),
    make_product(25, "Умная лампа", 3490, "Умный дом", "Белый", 4.1, 47, True),
    make_product(
        26,
        "Аппаратный ключ аутентификации NFC",
        10590,
        "Безопасность",
        "Синий",
        5.0,
        28,
        False,
        True,
    ),
    make_product(
        27, "Аппаратный криптокошелек", 15990, "Безопасность", "Черный", 4.8, 36
    ),
    make_product(
        28,
        'Очки виртуальной реальности, смартфоны до 6,5"',
        9990,
        "VR",
        "Черный",
        4.0,
        39,
    ),
    make_product(
        29,
        "Шлем виртуальной реальности 128GB",
        49990,
        "VR",
        "Белый",
        4.8,
        65,
        False,
        True,
    ),
    make_product(
        30,
        "Умный чемодан-скутер серый",
        89990,
        "Электротранспорт",
        "Серый",
        4.4,
        21,
        True,
    ),
    make_product(
        31,
        "Умный чемодан-скутер черный",
        89990,
        "Электротранспорт",
        "Черный",
        4.4,
        24,
        True,
    ),
    make_product(
        32, "Дыхательный тренажер", 2990, "Здоровье", "Розовый", 4.0, 33, True
    ),
]


class Command(BaseCommand):
    help = "Seed catalog products (ids match frontend /assets/images/goods/image_N.png)"

    def handle(self, *args, **options):
        created = 0
        updated = 0

        for data in PRODUCTS:
            _, was_created = Product.objects.update_or_create(
                id=data["id"],
                defaults={k: v for k, v in data.items() if k != "id"},
            )
            if was_created:
                created += 1
            else:
                updated += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Products seeded: {created} created, {updated} updated, total {len(PRODUCTS)}"
            )
        )
