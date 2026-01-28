from rest_framework import viewsets, filters, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authtoken.models import Token
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from .models import Patient, CareProvider, CarePlan, Medication, Appointment, VitalSigns, CareNote, MedicalReport
from .serializers import (
    PatientSerializer, CareProviderSerializer, CarePlanSerializer,
    MedicationSerializer, AppointmentSerializer, VitalSignsSerializer, CareNoteSerializer, MedicalReportSerializer, RegisterSerializer
)


class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['gender', 'created_at']
    search_fields = ['first_name', 'last_name', 'patient_id', 'email', 'phone']
    ordering_fields = ['first_name', 'last_name', 'created_at']
    ordering = ['last_name', 'first_name']
    
    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated:
            return Patient.objects.none()
        if hasattr(user, 'patient'):
            return qs.filter(id=user.patient.id)
        return qs
    
    @action(detail=True, methods=['get'])
    def care_plans(self, request, pk=None):
        patient = self.get_object()
        care_plans = CarePlan.objects.filter(patient=patient)
        serializer = CarePlanSerializer(care_plans, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def medications(self, request, pk=None):
        patient = self.get_object()
        medications = Medication.objects.filter(patient=patient, is_active=True)
        serializer = MedicationSerializer(medications, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def appointments(self, request, pk=None):
        patient = self.get_object()
        appointments = Appointment.objects.filter(patient=patient)
        serializer = AppointmentSerializer(appointments, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def vital_signs(self, request, pk=None):
        patient = self.get_object()
        vital_signs = VitalSigns.objects.filter(patient=patient)
        serializer = VitalSignsSerializer(vital_signs, many=True)
        return Response(serializer.data)


class CareProviderViewSet(viewsets.ModelViewSet):
    queryset = CareProvider.objects.all()
    serializer_class = CareProviderSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['specialty']
    search_fields = ['first_name', 'last_name', 'provider_id', 'email']
    ordering_fields = ['first_name', 'last_name']
    ordering = ['last_name', 'first_name']


class CarePlanViewSet(viewsets.ModelViewSet):
    queryset = CarePlan.objects.all()
    serializer_class = CarePlanSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['patient', 'provider', 'priority', 'status']
    search_fields = ['title', 'description', 'goals']
    ordering_fields = ['created_at', 'priority', 'start_date']
    ordering = ['-created_at']
    
    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated:
            return CarePlan.objects.none()
        if hasattr(user, 'patient'):
            return qs.filter(patient=user.patient)
        return qs


class MedicationViewSet(viewsets.ModelViewSet):
    queryset = Medication.objects.all()
    serializer_class = MedicationSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['patient', 'provider', 'is_active']
    search_fields = ['name', 'dosage', 'instructions']
    ordering_fields = ['created_at', 'start_date']
    ordering = ['-created_at']
    
    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated:
            return Medication.objects.none()
        if hasattr(user, 'patient'):
            return qs.filter(patient=user.patient)
        return qs


class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['patient', 'provider', 'status', 'appointment_type']
    search_fields = ['notes', 'diagnosis']
    ordering_fields = ['scheduled_date', 'created_at']
    ordering = ['-scheduled_date']
    
    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated:
            return Appointment.objects.none()
        if hasattr(user, 'patient'):
            return qs.filter(patient=user.patient)
        return qs
    
    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        from django.utils import timezone
        upcoming_appointments = Appointment.objects.filter(
            scheduled_date__gte=timezone.now(),
            status__in=['Scheduled', 'Confirmed']
        ).order_by('scheduled_date')
        serializer = self.get_serializer(upcoming_appointments, many=True)
        return Response(serializer.data)


class VitalSignsViewSet(viewsets.ModelViewSet):
    queryset = VitalSigns.objects.all()
    serializer_class = VitalSignsSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['patient', 'provider']
    ordering_fields = ['recorded_at']
    ordering = ['-recorded_at']
    
    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated:
            return VitalSigns.objects.none()
        if hasattr(user, 'patient'):
            return qs.filter(patient=user.patient)
        return qs


class CareNoteViewSet(viewsets.ModelViewSet):
    queryset = CareNote.objects.all()
    serializer_class = CareNoteSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['patient', 'provider', 'note_type', 'is_private']
    search_fields = ['title', 'content']
    ordering_fields = ['created_at']
    ordering = ['-created_at']
    
    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated:
            return CareNote.objects.none()
        if hasattr(user, 'patient'):
            return qs.filter(patient=user.patient)
        return qs


class MedicalReportViewSet(viewsets.ModelViewSet):
    queryset = MedicalReport.objects.all()
    serializer_class = MedicalReportSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['patient', 'provider', 'report_type']
    search_fields = ['title', 'description']
    ordering_fields = ['created_at']
    ordering = ['-created_at']
    
    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated:
            return MedicalReport.objects.none()
        if hasattr(user, 'patient'):
            return qs.filter(patient=user.patient)
        return qs


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    user = request.user
    role = 'Doctor' if hasattr(user, 'careprovider') else ('Patient' if hasattr(user, 'patient') else 'Unknown')
    return Response({'username': user.username, 'role': role})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def stats_view(request):
    return Response({
        'patients': Patient.objects.count(),
        'providers': CareProvider.objects.count(),
        'appointments': Appointment.objects.count(),
        'care_plans': CarePlan.objects.count(),
        'medications': Medication.objects.filter(is_active=True).count(),
        'critical_plans': CarePlan.objects.filter(priority='Critical').count(),
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    try:
        token_key = request.auth.key if request.auth else None
        if token_key:
            Token.objects.filter(key=token_key).delete()
        return Response({'detail': 'Logged out'}, status=status.HTTP_200_OK)
    except Exception:
        return Response({'detail': 'Logout failed'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user, patient, token = serializer.create(serializer.validated_data)
        return Response({'token': token.key, 'user': user.username, 'patient_id': patient.patient_id}, status=201)
    return Response(serializer.errors, status=400)
