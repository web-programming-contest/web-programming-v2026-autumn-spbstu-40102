from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

from .models import Product


def product_payload(p):
    return {
        "id": p.id,
        "name": p.name,
        "imagePath": p.image_path,
        "priceKopecks": p.price_kopecks,
        "rating": float(p.rating),
        "category": p.category,
        "color": p.color,
        "description": p.description,
        "specifications": p.specifications,
        "isNew": p.is_new,
        "isHit": p.is_hit,
        "popularity": p.popularity,
    }


@require_http_methods(["GET"])
def goods_view(request):
    products = Product.objects.all()
    return JsonResponse({"goods": [product_payload(p) for p in products]})
