from django.apps import AppConfig

class AnalyticsConfig(AppConfig):
    """
    AppConfig for the analytics app.
    """
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.analytics'