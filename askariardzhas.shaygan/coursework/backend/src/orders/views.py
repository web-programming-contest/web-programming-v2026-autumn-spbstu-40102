from accounts.utils import api_error, parse_json, require_auth
from catalog.models import Product
from django.db import transaction
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Order, OrderItem


def order_summary(order):
    item_count = sum(item.quantity for item in order.items.all())
    return {
        "id": order.id,
        "createdAt": order.created_at.isoformat(),
        "totalKopecks": order.total_kopecks,
        "itemCount": item_count,
    }


@require_http_methods(["GET"])
@require_auth
def list_orders(request):
    orders = (
        Order.objects.filter(user=request.user)
        .prefetch_related("items")
        .order_by("-created_at")
    )
    return JsonResponse({"orders": [order_summary(o) for o in orders]})


@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def create_order(request):
    data = parse_json(request)
    if data is None:
        return api_error(400, "INVALID_JSON", "Invalid JSON body")

    items = data.get("items")
    phone = (data.get("phone") or "").strip()
    email = (data.get("email") or "").strip()
    delivery_type = data.get("deliveryType")
    address = (data.get("address") or "").strip()
    payment_method = data.get("paymentMethod")
    packaging = bool(data.get("packaging", False))

    if not isinstance(items, list) or not items:
        return api_error(400, "VALIDATION_ERROR", "At least one item is required")

    if len(items) > 100:
        return api_error(400, "VALIDATION_ERROR", "Too many items")

    if not phone or len(phone) < 5 or len(phone) > 32:
        return api_error(400, "VALIDATION_ERROR", "Invalid phone")

    if delivery_type not in ("pickup", "delivery"):
        return api_error(400, "VALIDATION_ERROR", "Invalid deliveryType")

    if payment_method not in ("card", "cash"):
        return api_error(400, "VALIDATION_ERROR", "Invalid paymentMethod")

    if delivery_type == "delivery" and not address:
        return api_error(400, "VALIDATION_ERROR", "Address is required for delivery")

    quantities = {}
    for raw in items:
        try:
            product_id = int(raw.get("productId"))
            quantity = int(raw.get("quantity"))
        except (TypeError, ValueError, AttributeError):
            return api_error(400, "VALIDATION_ERROR", "Invalid item format")

        if quantity < 1 or quantity > 99:
            return api_error(
                400, "VALIDATION_ERROR", "Quantity must be between 1 and 99"
            )

        quantities[product_id] = quantities.get(product_id, 0) + quantity
        if quantities[product_id] > 99:
            return api_error(
                400, "QUANTITY_TOO_LARGE", "Quantity per product must not exceed 99"
            )

    product_ids = list(quantities.keys())
    products = Product.objects.filter(id__in=product_ids)
    product_map = {p.id: p for p in products}

    missing = [pid for pid in product_ids if pid not in product_map]
    if missing:
        return api_error(
            400,
            "PRODUCT_NOT_FOUND",
            f"Products not found: {', '.join(map(str, missing))}",
        )

    total = sum(product_map[pid].price_kopecks * qty for pid, qty in quantities.items())
    if total > 2_147_483_647:
        return api_error(
            400, "ORDER_TOTAL_TOO_LARGE", "Order total exceeds the allowed limit"
        )

    with transaction.atomic():
        order = Order.objects.create(
            user=request.user,
            phone=phone,
            email=email or None,
            delivery_type=delivery_type,
            address=address if delivery_type == "delivery" else "",
            payment_method=payment_method,
            packaging=packaging,
            total_kopecks=total,
        )
        OrderItem.objects.bulk_create(
            [
                OrderItem(
                    order=order,
                    product=product_map[pid],
                    quantity=qty,
                    unit_price_kopecks=product_map[pid].price_kopecks,
                )
                for pid, qty in quantities.items()
            ]
        )

    order = Order.objects.prefetch_related("items").get(pk=order.pk)
    return JsonResponse({"order": order_summary(order)}, status=201)


@csrf_exempt
def orders_entry(request):
    if request.method == "GET":
        return list_orders(request)
    if request.method == "POST":
        return create_order(request)
    return api_error(405, "METHOD_NOT_ALLOWED", "Method not allowed")
