from django.contrib import admin
from .models import Patient, CareProvider, CarePlan, Medication, Appointment, VitalSigns, CareNote, MedicalReport


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ['patient_id', 'first_name', 'last_name', 'date_of_birth', 'gender', 'phone', 'email']
    list_filter = ['gender', 'created_at']
    search_fields = ['first_name', 'last_name', 'patient_id', 'email']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(CareProvider)
class CareProviderAdmin(admin.ModelAdmin):
    list_display = ['provider_id', 'first_name', 'last_name', 'specialty', 'license_number', 'phone']
    list_filter = ['specialty']
    search_fields = ['first_name', 'last_name', 'provider_id', 'email']
    readonly_fields = ['created_at']


@admin.register(CarePlan)
class CarePlanAdmin(admin.ModelAdmin):
    list_display = ['title', 'patient', 'provider', 'priority', 'status', 'start_date']
    list_filter = ['priority', 'status', 'start_date']
    search_fields = ['title', 'description', 'goals']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Medication)
class MedicationAdmin(admin.ModelAdmin):
    list_display = ['name', 'patient', 'provider', 'dosage', 'frequency', 'is_active', 'start_date']
    list_filter = ['frequency', 'is_active', 'start_date']
    search_fields = ['name', 'dosage', 'instructions']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ['appointment_type', 'patient', 'provider', 'scheduled_date', 'status']
    list_filter = ['appointment_type', 'status', 'scheduled_date']
    search_fields = ['notes', 'diagnosis']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(VitalSigns)
class VitalSignsAdmin(admin.ModelAdmin):
    list_display = ['patient', 'systolic_bp', 'diastolic_bp', 'heart_rate', 'temperature', 'recorded_at']
    list_filter = ['recorded_at']
    search_fields = ['patient__first_name', 'patient__last_name']
    readonly_fields = ['recorded_at']


@admin.register(CareNote)
class CareNoteAdmin(admin.ModelAdmin):
    list_display = ['title', 'patient', 'provider', 'note_type', 'is_private', 'created_at']
    list_filter = ['note_type', 'is_private', 'created_at']
    search_fields = ['title', 'content']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(MedicalReport)
class MedicalReportAdmin(admin.ModelAdmin):
    list_display = ['title', 'patient', 'provider', 'report_type', 'created_at']
    list_filter = ['report_type', 'created_at']
    search_fields = ['title', 'description', 'patient__first_name', 'patient__last_name']
    readonly_fields = ['created_at']
