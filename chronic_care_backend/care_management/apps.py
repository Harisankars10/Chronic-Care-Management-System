from django.apps import AppConfig

class CareManagementConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'care_management'
    verbose_name = 'Care Management'  # 👈 This is the title that will appear in admin
