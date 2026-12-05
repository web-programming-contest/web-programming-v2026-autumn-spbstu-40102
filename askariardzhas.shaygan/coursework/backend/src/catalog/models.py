from django.db import models


class Product(models.Model):
    id = models.IntegerField(primary_key=True)
    name = models.CharField(max_length=255)
    image_path = models.CharField(max_length=255)
    price_kopecks = models.PositiveIntegerField()
    rating = models.DecimalField(max_digits=2, decimal_places=1)
    category = models.CharField(max_length=100)
    color = models.CharField(max_length=50)
    description = models.TextField()
    specifications = models.JSONField(default=dict)
    is_new = models.BooleanField(default=False)
    is_hit = models.BooleanField(default=False)
    popularity = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.name
