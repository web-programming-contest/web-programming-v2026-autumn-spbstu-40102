from django.contrib import admin

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "category",
        "color",
        "price_kopecks",
        "is_new",
        "is_hit",
        "popularity",
    )
    list_filter = ("category", "color", "is_new", "is_hit")
    search_fields = ("name", "category", "color")
