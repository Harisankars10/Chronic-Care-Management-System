# Chronic Care Management System

A comprehensive web-based chronic care management system built with Django REST Framework backend and modern HTML/CSS/JavaScript frontend.

## Features

### Core Functionality
- **Patient Management**: Complete patient profiles with medical history, allergies, and emergency contacts
- **Care Provider Management**: Healthcare provider profiles with specialties and licensing information
- **Appointment Scheduling**: Comprehensive appointment management with different types and statuses
- **Medication Management**: Prescription tracking with dosages, frequencies, and active status
- **Care Plan Management**: Structured care plans with priorities, goals, and interventions
- **Vital Signs Recording**: Track patient vital signs including BP, heart rate, temperature, weight, and BMI
- **Care Notes**: Clinical notes with different types (assessment, progress, plan, education)

### Dashboard Features
- Real-time statistics and metrics
- Recent appointments overview
- Critical care plans monitoring
- Quick access to all system modules

### User Interface
- Modern, responsive design
- Mobile-friendly interface
- Intuitive navigation with sidebar menu
- Modal-based forms for data entry
- Real-time notifications and feedback
- Search functionality across all modules

## Project Structure

```
chronic_care_system/
├── chronic_care_backend/          # Django Backend
│   ├── chronic_care_backend/     # Django project settings
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── care_management/         # Django app
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   ├── manage.py
│   └── requirements.txt
└── chronic_care_frontend/        # Frontend
    ├── index.html
    ├── styles.css
    └── script.js
```

## Installation & Setup

### Prerequisites
- Python 3.8 or higher
- pip (Python package installer)
- Modern web browser

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd chronic_care_backend
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   python -m venv venv
   
   # On Windows:
   venv\Scripts\activate
   
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run database migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create a superuser (optional, for admin access):**
   ```bash
   python manage.py createsuperuser
   ```

6. **Start the Django development server:**
   ```bash
   python manage.py runserver
   ```

The backend API will be available at `



http://localhost:8000`

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd chronic_care_frontend
   ```

2. **Open the application:**
   - Simply open `index.html` in your web browser
   - Or use a local web server:
     ```bash
     # Using Python's built-in server:
     python -m http.server 3000
     
     # Using Node.js http-server (if installed):
     npx http-server -p 3000
     ```

The frontend will be available at `http://localhost:3000`

## API Endpoints

### Patients
- `GET /api/patients/` - List all patients
- `POST /api/patients/` - Create a new patient
- `GET /api/patients/{id}/` - Get patient details
- `PUT /api/patients/{id}/` - Update patient
- `DELETE /api/patients/{id}/` - Delete patient
- `GET /api/patients/{id}/care-plans/` - Get patient's care plans
- `GET /api/patients/{id}/medications/` - Get patient's medications
- `GET /api/patients/{id}/appointments/` - Get patient's appointments
- `GET /api/patients/{id}/vital-signs/` - Get patient's vital signs

### Care Providers
- `GET /api/providers/` - List all providers
- `POST /api/providers/` - Create a new provider
- `GET /api/providers/{id}/` - Get provider details
- `PUT /api/providers/{id}/` - Update provider
- `DELETE /api/providers/{id}/` - Delete provider

### Appointments
- `GET /api/appointments/` - List all appointments
- `POST /api/appointments/` - Create a new appointment
- `GET /api/appointments/{id}/` - Get appointment details
- `PUT /api/appointments/{id}/` - Update appointment
- `DELETE /api/appointments/{id}/` - Delete appointment
- `GET /api/appointments/upcoming/` - Get upcoming appointments

### Medications
- `GET /api/medications/` - List all medications
- `POST /api/medications/` - Create a new medication
- `GET /api/medications/{id}/` - Get medication details
- `PUT /api/medications/{id}/` - Update medication
- `DELETE /api/medications/{id}/` - Delete medication

### Care Plans
- `GET /api/care-plans/` - List all care plans
- `POST /api/care-plans/` - Create a new care plan
- `GET /api/care-plans/{id}/` - Get care plan details
- `PUT /api/care-plans/{id}/` - Update care plan
- `DELETE /api/care-plans/{id}/` - Delete care plan

### Vital Signs
- `GET /api/vital-signs/` - List all vital signs records
- `POST /api/vital-signs/` - Create a new vital signs record
- `GET /api/vital-signs/{id}/` - Get vital signs details
- `PUT /api/vital-signs/{id}/` - Update vital signs
- `DELETE /api/vital-signs/{id}/` - Delete vital signs

### Care Notes
- `GET /api/care-notes/` - List all care notes
- `POST /api/care-notes/` - Create a new care note
- `GET /api/care-notes/{id}/` - Get care note details
- `PUT /api/care-notes/{id}/` - Update care note
- `DELETE /api/care-notes/{id}/` - Delete care note

## Usage Guide

### Getting Started

1. **Access the Application:**
   - Open your web browser and navigate to the frontend URL
   - The dashboard will display system statistics and recent activities

2. **Adding Patients:**
   - Click on "Patients" in the sidebar
   - Click "Add Patient" button
   - Fill in the patient information form
   - Click "Save Patient"

3. **Adding Care Providers:**
   - Click on "Care Providers" in the sidebar
   - Click "Add Provider" button
   - Fill in the provider information form
   - Click "Save Provider"

4. **Scheduling Appointments:**
   - Click on "Appointments" in the sidebar
   - Click "Schedule Appointment" button
   - Select patient and provider
   - Choose appointment type and date/time
   - Click "Save Appointment"

5. **Managing Medications:**
   - Click on "Medications" in the sidebar
   - Click "Add Medication" button
   - Select patient and prescribing provider
   - Enter medication details
   - Click "Save Medication"

6. **Creating Care Plans:**
   - Click on "Care Plans" in the sidebar
   - Click "Create Care Plan" button
   - Select patient and provider
   - Define goals and interventions
   - Set priority and status
   - Click "Save Care Plan"

7. **Recording Vital Signs:**
   - Click on "Vital Signs" in the sidebar
   - Click "Record Vitals" button
   - Select patient
   - Enter vital signs measurements
   - Click "Save Vitals"

8. **Adding Care Notes:**
   - Click on "Care Notes" in the sidebar
   - Click "Add Note" button
   - Select patient and provider
   - Choose note type
   - Enter note content
   - Click "Save Note"

### Navigation

- Use the sidebar menu to navigate between different sections
- The dashboard provides an overview of system statistics
- Each section displays data in a table format with action buttons
- Use the search box in the header for global search functionality
- Click on action buttons (edit/delete) to manage individual records

### Data Management

- All forms include validation to ensure data integrity
- Required fields are marked and must be completed
- Date fields use appropriate date pickers
- Dropdown menus provide predefined options
- Success/error notifications provide feedback on operations

## Configuration

### Backend Configuration

The Django settings can be customized in `chronic_care_backend/settings.py`:

- Database configuration
- CORS settings for frontend integration
- Static file settings
- API pagination settings

### Frontend Configuration

The frontend API endpoint can be configured in `script.js`:

```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

Change this URL to match your backend server address.

## Security Considerations

- The system uses Django's built-in security features
- CORS is configured to allow frontend-backend communication
- Input validation is implemented on both frontend and backend
- Consider implementing authentication for production use
- Use HTTPS in production environments
- Regularly update dependencies for security patches

## Troubleshooting

### Common Issues

1. **CORS Errors:**
   - Ensure the backend CORS settings include your frontend URL
   - Check that both servers are running on the correct ports

2. **Database Errors:**
   - Run migrations: `python manage.py migrate`
   - Check database permissions and connection

3. **Frontend Not Loading:**
   - Ensure the backend server is running
   - Check browser console for JavaScript errors
   - Verify API endpoint configuration

4. **Form Submission Issues:**
   - Check that all required fields are filled
   - Verify data format matches expected types
   - Check browser network tab for API errors

### Getting Help

- Check the browser console for JavaScript errors
- Check the Django server logs for backend errors
- Verify that all dependencies are installed correctly
- Ensure both frontend and backend servers are running

## Future Enhancements

- User authentication and authorization
- Role-based access control
- Email notifications
- Data export functionality
- Advanced reporting and analytics
- Mobile app development
- Integration with external medical systems
- Automated appointment reminders
- Medication interaction checking
- Patient portal for self-service

## License

This project is created for educational and demonstration purposes. Please ensure compliance with healthcare data regulations (HIPAA, etc.) when using in production environments.
