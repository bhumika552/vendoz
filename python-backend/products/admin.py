from django.contrib import admin
from .models import Product

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'category', 'price', 'seller', 'rating', 'sales')
    search_fields = ('title', 'description', 'seller', 'category')
    list_filter = ('category',)
