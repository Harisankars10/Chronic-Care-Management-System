from rest_framework import serializers
from .models import Patient, CareProvider, CarePlan, Medication, Appointment, VitalSigns, CareNote, MedicalReport
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token


class PatientSerializer(serializers.ModelSerializer):
    age = serializers.ReadOnlyField()
    
    class Meta:
        model = Patient
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')


class CareProviderSerializer(serializers.ModelSerializer):
    class Meta:
        model = CareProvider
        fields = '__all__'
        read_only_fields = ('created_at',)


class CarePlanSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)
    provider_name = serializers.CharField(source='provider.__str__', read_only=True)
    
    class Meta:
        model = CarePlan
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')


class MedicationSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)
    provider_name = serializers.CharField(source='provider.__str__', read_only=True)
    
    class Meta:
        model = Medication
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')


class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)
    provider_name = serializers.CharField(source='provider.__str__', read_only=True)
    
    class Meta:
        model = Appointment
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')


class VitalSignsSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)
    provider_name = serializers.CharField(source='provider.__str__', read_only=True)
    bmi = serializers.ReadOnlyField()
    
    class Meta:
        model = VitalSigns
        fields = '__all__'
        read_only_fields = ('recorded_at',)


class CareNoteSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)
    provider_name = serializers.CharField(source='provider.__str__', read_only=True)
    
    class Meta:
        model = CareNote
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')


class MedicalReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)
    provider_name = serializers.CharField(source='provider.__str__', read_only=True)

    class Meta:
        model = MedicalReport
        fields = '__all__'
        read_only_fields = ('created_at',)


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)
    date_of_birth = serializers.DateField()
    gender = serializers.ChoiceField(choices=Patient.GENDER_CHOICES)
    phone = serializers.CharField(max_length=15)
    email = serializers.EmailField()
    address = serializers.CharField()
    emergency_contact = serializers.CharField(max_length=100)
    emergency_phone = serializers.CharField(max_length=15)

    def create(self, validated_data):
        username = validated_data.pop('username')
        password = validated_data.pop('password')
        email = validated_data.get('email')
        user = User.objects.create_user(username=username, password=password, email=email)
        patient = Patient.objects.create(user=user, patient_id=f"P{user.id:05d}", **validated_data)
        token, _ = Token.objects.get_or_create(user=user)
        return user, patient, token
