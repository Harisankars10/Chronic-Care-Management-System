from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from rest_framework.authtoken.models import Token
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

router = DefaultRouter()
router.register(r'patients', views.PatientViewSet)
router.register(r'providers', views.CareProviderViewSet)
router.register(r'care-plans', views.CarePlanViewSet)
router.register(r'medications', views.MedicationViewSet)
router.register(r'appointments', views.AppointmentViewSet)
router.register(r'vital-signs', views.VitalSignsViewSet)
router.register(r'care-notes', views.CareNoteViewSet)
router.register(r'medical-reports', views.MedicalReportViewSet)

urlpatterns = [
    path('', include(router.urls)),
    # Simple logout endpoint that deletes the token (client should drop it too)
    path('auth/logout/', views.logout_view, name='api_logout'),
    path('auth/register/', views.register_view, name='api_register'),
    path('me/', views.me_view, name='api_me'),
    path('stats/', views.stats_view, name='api_stats'),
]
