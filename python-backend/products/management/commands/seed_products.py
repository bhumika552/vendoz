from django.core.management.base import BaseCommand
from products.models import Product

PRODUCTS = [
    {
        'id': '1',
        'title': 'Complete Web Development Course',
        'description': 'Learn HTML, CSS, JavaScript, React, and Node.js from scratch',
        'price': '49.99',
        'category': 'Course',
        'emoji': '📚',
        'color': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'seller': 'John Dev',
        'rating': 4.8,
        'sales': 1240,
        'badge': '⭐ TRENDING',
    },
    {
        'id': '2',
        'title': 'E-commerce Website Template',
        'description': 'Beautiful and responsive e-commerce template with Next.js',
        'price': '29.99',
        'category': 'Template',
        'emoji': '🛍️',
        'color': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'seller': 'Design Co',
        'rating': 4.9,
        'sales': 856,
        'badge': '🔥 HOT',
    },
    {
        'id': '3',
        'title': 'UI Design System',
        'description': 'Complete design system with 500+ components',
        'price': '79.99',
        'category': 'Design',
        'emoji': '🎨',
        'color': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'seller': 'Design Studio',
        'rating': 4.7,
        'sales': 432,
        'badge': '💎 PREMIUM',
    },
    {
        'id': '4',
        'title': 'Social Media Marketing Guide',
        'description': 'Complete guide to boost your social media presence',
        'price': '19.99',
        'category': 'eBook',
        'emoji': '📖',
        'color': 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'seller': 'Marketing Expert',
        'rating': 4.6,
        'sales': 2100,
    },
    {
        'id': '5',
        'title': 'Mobile App Development Kit',
        'description': 'React Native starter kit with 50+ screens',
        'price': '59.99',
        'category': 'Template',
        'emoji': '📱',
        'color': 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
        'seller': 'App Builders',
        'rating': 4.8,
        'sales': 654,
    },
    {
        'id': '6',
        'title': 'AI Prompt Engineering Masterclass',
        'description': 'Master ChatGPT and AI tools for productivity',
        'price': '39.99',
        'category': 'Course',
        'emoji': '🤖',
        'color': 'linear-gradient(135deg, #ff6e7f 0%, #bfe9ff 100%)',
        'seller': 'Tech Educator',
        'rating': 4.9,
        'sales': 3500,
        'badge': '🚀 NEW',
    },
    {
        'id': '7',
        'title': 'Video Editing Masterclass',
        'description': 'Professional video editing with Adobe Premiere Pro',
        'price': '69.99',
        'category': 'Course',
        'emoji': '🎬',
        'color': 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
        'seller': 'Video Pro',
        'rating': 4.9,
        'sales': 2300,
    },
    {
        'id': '8',
        'title': '3D Animation Bundle',
        'description': 'Complete 3D animation assets and tutorials',
        'price': '89.99',
        'category': 'Design',
        'emoji': '🎥',
        'color': 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)',
        'seller': '3D Masters',
        'rating': 4.8,
        'sales': 890,
    },
]


class Command(BaseCommand):
    help = 'Seeds the database with sample product data'

    def handle(self, *args, **options):
        for product_data in PRODUCTS:
            Product.objects.update_or_create(
                id=product_data['id'],
                defaults=product_data,
            )
        self.stdout.write(self.style.SUCCESS('Seeded sample products.'))
