from django.db import models


class Product(models.Model):
    id = models.CharField(max_length=36, primary_key=True)
    title = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=8, decimal_places=2)
    category = models.CharField(max_length=50)
    emoji = models.CharField(max_length=10)
    color = models.CharField(max_length=120)
    seller = models.CharField(max_length=100)
    rating = models.FloatField()
    sales = models.IntegerField()
    badge = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
