from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProductViewSet, health

router = DefaultRouter()
router.register('products', ProductViewSet, basename='product')

urlpatterns = [
    path('', include(router.urls)),
    path('health/', health),
]
