from catalog.models import Product
from django.conf import settings
from django.db import models


class Order(models.Model):
    class DeliveryType(models.TextChoices):
        PICKUP = "pickup", "Pickup"
        DELIVERY = "delivery", "Delivery"

    class PaymentMethod(models.TextChoices):
        CARD = "card", "Card"
        CASH = "cash", "Cash"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="orders",
    )
    phone = models.CharField(max_length=32)
    email = models.EmailField(blank=True, null=True)
    delivery_type = models.CharField(max_length=20, choices=DeliveryType.choices)
    address = models.CharField(max_length=250, blank=True, default="")
    payment_method = models.CharField(max_length=20, choices=PaymentMethod.choices)
    packaging = models.BooleanField(default=False)
    total_kopecks = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Order #{self.pk} by {self.user}"


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="items",
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name="order_items",
    )
    quantity = models.PositiveIntegerField()
    unit_price_kopecks = models.PositiveIntegerField()

    class Meta:
        unique_together = ("order", "product")

    def __str__(self):
        return f"{self.product_id} x{self.quantity}"
