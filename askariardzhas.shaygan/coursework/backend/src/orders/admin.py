from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product", "quantity", "unit_price_kopecks")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "phone",
        "delivery_type",
        "payment_method",
        "total_kopecks",
        "created_at",
    )
    list_filter = ("delivery_type", "payment_method", "packaging")
    search_fields = ("phone", "email", "user__username")
    readonly_fields = ("total_kopecks", "created_at")
    inlines = [OrderItemInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ("id", "order", "product", "quantity", "unit_price_kopecks")
    list_filter = ("product",)
