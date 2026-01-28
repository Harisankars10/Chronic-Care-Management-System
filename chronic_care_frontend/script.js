// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

// Global state
let currentSection = 'dashboard';
let currentPatientId = null;
let currentProviderId = null;
let authToken = localStorage.getItem('authToken') || null;

// DOM Elements
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const mainContent = document.querySelector('.main-content');
const menuItems = document.querySelectorAll('.menu-item');
const contentSections = document.querySelectorAll('.content-section');
const pageTitle = document.getElementById('pageTitle');
const loadingSpinner = document.getElementById('loadingSpinner');
const toastContainer = document.getElementById('toastContainer');
const appContainer = document.getElementById('appContainer');
const authLanding = document.getElementById('authLanding');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    if (authToken) {
        showApp();
        // Preload role info then load dashboard
        apiRequest('/me/').then(info => {
            window.currentUser = info;
            loadDashboardData();
        }).catch(() => {
            loadDashboardData();
        });
    } else {
        // Show landing and hide app; don't load dashboard yet
        showLanding();
    }
});

// Initialize application
function initializeApp() {
    // Set up sidebar toggle
    sidebarToggle.addEventListener('click', toggleSidebar);
    
    // Set up menu navigation
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const section = item.dataset.section;
            navigateToSection(section);
        });
    });
    
    // Set up global search
    const globalSearch = document.getElementById('globalSearch');
    globalSearch.addEventListener('input', handleGlobalSearch);
    
    // Set up form submissions
    setupFormSubmissions();

    // Auth UI
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    if (loginBtn) loginBtn.addEventListener('click', () => openModal('loginModal'));
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) registerBtn.addEventListener('click', () => openModal('registerModal'));
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    refreshAuthUI();
}

// Setup event listeners
function setupEventListeners() {
    // Close modals when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target.id);
        }
    });
    
    // Handle escape key for modals
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            const openModal = document.querySelector('.modal[style*="block"]');
            if (openModal) {
                closeModal(openModal.id);
            }
        }
    });
}

// Navigation functions
function navigateToSection(section) {
    // Update active menu item
    menuItems.forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === section) {
            item.classList.add('active');
        }
    });
    
    // Update active content section
    contentSections.forEach(contentSection => {
        contentSection.classList.remove('active');
        if (contentSection.id === section) {
            contentSection.classList.add('active');
        }
    });
    
    // Update page title
    const sectionTitles = {
        'dashboard': 'Dashboard',
        'patients': 'Patients',
        'providers': 'Care Providers',
        'appointments': 'Appointments',
        'medications': 'Medications',
        'care-plans': 'Care Plans',
        'vitals': 'Vital Signs',
        'notes': 'Care Notes'
    };
    
    pageTitle.textContent = sectionTitles[section];
    currentSection = section;
    
    // Load section data
    loadSectionData(section);
}

// Load data for specific sections
function loadSectionData(section) {
    switch (section) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'patients':
            loadPatients();
            break;
        case 'providers':
            loadProviders();
            break;
        case 'appointments':
            loadAppointments();
            break;
        case 'medications':
            loadMedications();
            break;
        case 'care-plans':
            loadCarePlans();
            break;
        case 'vitals':
            loadVitalSigns();
            break;
        case 'notes':
            loadCareNotes();
            break;
        case 'reports':
            loadMedicalReports();
            break;
    }
}

// Sidebar functions
function toggleSidebar() {
    sidebar.classList.toggle('collapsed');
    mainContent.classList.toggle('expanded');
}

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Reset form if it exists
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }
    }
}

// API Functions
async function apiRequest(endpoint, method = 'GET', data = null) {
    const url = `${API_BASE_URL}${endpoint}`;
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (authToken) {
        options.headers['Authorization'] = `Token ${authToken}`;
    }
    
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    try {
        showLoading();
        const response = await fetch(url, options);
        if (!response.ok) {
            let detail = `HTTP ${response.status}`;
            try {
                const errJson = await response.json();
                if (errJson && typeof errJson === 'object') {
                    detail = Object.entries(errJson)
                        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
                        .join(' | ');
                }
            } catch (_) {
                try {
                    const text = await response.text();
                    if (text) detail = text;
                } catch (_) {}
            }
            if (response.status === 401) {
                showToast('Unauthorized. Please log in.', 'error');
            } else {
                showToast('Request failed: ' + detail, 'error');
            }
            throw new Error(detail);
        }
        const result = await response.json();
        hideLoading();
        return result;
    } catch (error) {
        hideLoading();
        // More descriptive errors for common cases
        if (error.message.includes('Failed to fetch')) {
            showToast('Cannot reach backend. Ensure Django is running at ' + API_BASE_URL, 'error');
        } else {
            showToast('Error: ' + error.message, 'error');
        }
        throw error;
    }
}

// Auth helpers
function refreshAuthUI() {
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    if (!loginBtn || !logoutBtn) return;
    if (authToken) {
        loginBtn.classList.add('hidden');
        logoutBtn.classList.remove('hidden');
        showApp();
    } else {
        loginBtn.classList.remove('hidden');
        logoutBtn.classList.add('hidden');
        showLanding();
    }
}

function showLanding() {
    if (authLanding) authLanding.classList.remove('hidden');
    if (appContainer) appContainer.classList.add('hidden');
}

function showApp() {
    if (authLanding) authLanding.classList.add('hidden');
    if (appContainer) appContainer.classList.remove('hidden');
}

async function handleLoginSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const creds = Object.fromEntries(formData.entries());
    try {
        const result = await apiRequest('/auth/login/', 'POST', creds);
        if (result && result.token) {
            authToken = result.token;
            localStorage.setItem('authToken', authToken);
            refreshAuthUI();
            closeModal('loginModal');
            showToast('Logged in successfully', 'success');
            // Fetch initial data
            apiRequest('/me/').then(info => { window.currentUser = info; }).catch(()=>{});
            loadSectionData(currentSection);
        } else {
            showToast('Login failed. Invalid response.', 'error');
        }
    } catch (e) {
        showToast('Login failed. Check credentials.', 'error');
    }
}

async function handleLogout() {
    try {
        await apiRequest('/auth/logout/', 'POST');
    } catch (e) {
        // ignore errors on logout
    }
    authToken = null;
    localStorage.removeItem('authToken');
    refreshAuthUI();
    showToast('Logged out', 'success');
}

// Dashboard functions
async function loadDashboardData() {
    try {
        const [patients, appointments, carePlans, medications] = await Promise.all([
            apiRequest('/patients/?page_size=1000'),
            apiRequest('/appointments/?page_size=1000'),
            apiRequest('/care-plans/?page_size=1000'),
            apiRequest('/medications/?page_size=1000')
        ]);
        
        // Update dashboard stats
        const p = Array.isArray(patients) ? patients : (patients.results || []);
        const a = Array.isArray(appointments) ? appointments : (appointments.results || []);
        const c = Array.isArray(carePlans) ? carePlans : (carePlans.results || []);
        const m = Array.isArray(medications) ? medications : (medications.results || []);

        document.getElementById('totalPatients').textContent = patients.count || p.length;
        document.getElementById('todayAppointments').textContent = getTodayAppointmentsCount(a);
        document.getElementById('criticalPatients').textContent = getCriticalCarePlansCount(c);
        document.getElementById('activeMedications').textContent = getActiveMedicationsCount(m);
        
        // Load recent appointments
        loadRecentAppointments(a);
        
        // Load critical care plans
        loadCriticalCarePlans(c);
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

function getTodayAppointmentsCount(appointments) {
    const today = new Date().toDateString();
    return appointments.filter(apt => 
        new Date(apt.scheduled_date).toDateString() === today
    ).length;
}

function getCriticalCarePlansCount(carePlans) {
    return carePlans.filter(plan => plan.priority === 'Critical').length;
}

function getActiveMedicationsCount(medications) {
    return medications.filter(med => med.is_active).length;
}

function loadRecentAppointments(appointments) {
    const container = document.getElementById('recentAppointments');
    const recentAppointments = appointments
        .sort((a, b) => new Date(b.scheduled_date) - new Date(a.scheduled_date))
        .slice(0, 5);
    
    if (recentAppointments.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-calendar-alt"></i><h3>No Recent Appointments</h3><p>No appointments have been scheduled yet.</p></div>';
        return;
    }
    
    container.innerHTML = recentAppointments.map(apt => `
        <div class="widget-item">
            <h4>${apt.patient_name}</h4>
            <p>${apt.appointment_type} with ${apt.provider_name}</p>
            <div class="widget-meta">${formatDateTime(apt.scheduled_date)} - ${apt.status}</div>
        </div>
    `).join('');
}

function loadCriticalCarePlans(carePlans) {
    const container = document.getElementById('criticalCarePlans');
    const criticalPlans = carePlans.filter(plan => plan.priority === 'Critical');
    
    if (criticalPlans.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-check-circle"></i><h3>No Critical Care Plans</h3><p>All care plans are under control.</p></div>';
        return;
    }
    
    container.innerHTML = criticalPlans.map(plan => `
        <div class="widget-item">
            <h4>${plan.title}</h4>
            <p>${plan.patient_name} - ${plan.provider_name}</p>
            <div class="widget-meta">Started: ${formatDate(plan.start_date)}</div>
        </div>
    `).join('');
}

// Patient functions
async function loadPatients() {
    try {
        const patients = await apiRequest('/patients/?page_size=1000');
        const list = Array.isArray(patients) ? patients : (patients.results || []);
        displayPatients(list);
    } catch (error) {
        console.error('Error loading patients:', error);
    }
}

function displayPatients(patients) {
    const tbody = document.getElementById('patientsTableBody');
    
    if (patients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No patients found</td></tr>';
        return;
    }
    
    tbody.innerHTML = patients.map(patient => `
        <tr>
            <td>${patient.patient_id}</td>
            <td>${patient.first_name} ${patient.last_name}</td>
            <td>${patient.age}</td>
            <td>${patient.gender}</td>
            <td>${patient.phone}</td>
            <td>${patient.email}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editPatient(${patient.id})" ${!authToken ? 'disabled' : ''}>
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deletePatient(${patient.id})" ${!authToken ? 'disabled' : ''}>
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Provider functions
async function loadProviders() {
    try {
        const providers = await apiRequest('/providers/?page_size=1000');
        const list = Array.isArray(providers) ? providers : (providers.results || []);
        displayProviders(list);
    } catch (error) {
        console.error('Error loading providers:', error);
    }
}

function displayProviders(providers) {
    const tbody = document.getElementById('providersTableBody');
    
    if (providers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No providers found</td></tr>';
        return;
    }
    
    tbody.innerHTML = providers.map(provider => `
        <tr>
            <td>${provider.provider_id}</td>
            <td>Dr. ${provider.first_name} ${provider.last_name}</td>
            <td>${provider.specialty}</td>
            <td>${provider.license_number}</td>
            <td>${provider.phone}</td>
            <td>${provider.email}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editProvider(${provider.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProvider(${provider.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Appointment functions
async function loadAppointments() {
    try {
        const appointments = await apiRequest('/appointments/?page_size=1000');
        const list = Array.isArray(appointments) ? appointments : (appointments.results || []);
        displayAppointments(list);
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

function displayAppointments(appointments) {
    const tbody = document.getElementById('appointmentsTableBody');
    
    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No appointments found</td></tr>';
        return;
    }
    
    tbody.innerHTML = appointments.map(appointment => `
        <tr>
            <td>${appointment.patient_name}</td>
            <td>${appointment.provider_name}</td>
            <td>${appointment.appointment_type}</td>
            <td>${formatDateTime(appointment.scheduled_date)}</td>
            <td><span class="status-badge status-${appointment.status.toLowerCase().replace(' ', '-')}">${appointment.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editAppointment(${appointment.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteAppointment(${appointment.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Medication functions
async function loadMedications() {
    try {
        const medications = await apiRequest('/medications/?page_size=1000');
        const list = Array.isArray(medications) ? medications : (medications.results || []);
        displayMedications(list);
    } catch (error) {
        console.error('Error loading medications:', error);
    }
}

function displayMedications(medications) {
    const tbody = document.getElementById('medicationsTableBody');
    
    if (medications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No medications found</td></tr>';
        return;
    }
    
    tbody.innerHTML = medications.map(medication => `
        <tr>
            <td>${medication.patient_name}</td>
            <td>${medication.name}</td>
            <td>${medication.dosage}</td>
            <td>${medication.frequency}</td>
            <td>${formatDate(medication.start_date)}</td>
            <td><span class="status-badge ${medication.is_active ? 'status-active' : 'status-inactive'}">${medication.is_active ? 'Active' : 'Inactive'}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editMedication(${medication.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteMedication(${medication.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Care Plan functions
async function loadCarePlans() {
    try {
        const carePlans = await apiRequest('/care-plans/?page_size=1000');
        const list = Array.isArray(carePlans) ? carePlans : (carePlans.results || []);
        displayCarePlans(list);
    } catch (error) {
        console.error('Error loading care plans:', error);
    }
}

function displayCarePlans(carePlans) {
    const tbody = document.getElementById('carePlansTableBody');
    
    if (carePlans.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No care plans found</td></tr>';
        return;
    }
    
    tbody.innerHTML = carePlans.map(plan => `
        <tr>
            <td>${plan.patient_name}</td>
            <td>${plan.provider_name}</td>
            <td>${plan.title}</td>
            <td><span class="status-badge priority-${plan.priority.toLowerCase()}">${plan.priority}</span></td>
            <td><span class="status-badge status-${plan.status.toLowerCase()}">${plan.status}</span></td>
            <td>${formatDate(plan.start_date)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editCarePlan(${plan.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCarePlan(${plan.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Vital Signs functions
async function loadVitalSigns() {
    try {
        const vitalSigns = await apiRequest('/vital-signs/?page_size=1000');
        const list = Array.isArray(vitalSigns) ? vitalSigns : (vitalSigns.results || []);
        displayVitalSigns(list);
    } catch (error) {
        console.error('Error loading vital signs:', error);
    }
}

function displayVitalSigns(vitalSigns) {
    const tbody = document.getElementById('vitalSignsTableBody');
    
    if (vitalSigns.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No vital signs found</td></tr>';
        return;
    }
    
    tbody.innerHTML = vitalSigns.map(vitals => `
        <tr>
            <td>${vitals.patient_name}</td>
            <td>${vitals.systolic_bp}/${vitals.diastolic_bp}</td>
            <td>${vitals.heart_rate} bpm</td>
            <td>${vitals.temperature}°F</td>
            <td>${vitals.weight} lbs</td>
            <td>${vitals.bmi || 'N/A'}</td>
            <td>${formatDateTime(vitals.recorded_at)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editVitalSigns(${vitals.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteVitalSigns(${vitals.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Care Notes functions
async function loadCareNotes() {
    try {
        const careNotes = await apiRequest('/care-notes/?page_size=1000');
        const list = Array.isArray(careNotes) ? careNotes : (careNotes.results || []);
        displayCareNotes(list);
    } catch (error) {
        console.error('Error loading care notes:', error);
    }
}

// Medical Reports
async function loadMedicalReports() {
    try {
        const reports = await apiRequest('/medical-reports/?page_size=1000');
        const list = Array.isArray(reports) ? reports : (reports.results || []);
        const tbody = document.getElementById('reportsTableBody');
        if (!tbody) return;
        if (list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No reports found</td></tr>';
            return;
        }
        tbody.innerHTML = list.map(r => `
            <tr>
                <td>${r.patient_name || r.patient}</td>
                <td>${r.provider_name || r.provider || '-'}</td>
                <td>${r.report_type}</td>
                <td>${r.title}</td>
                <td>${formatDateTime(r.created_at)}</td>
            </tr>
        `).join('');
    } catch (e) {
        console.error('Error loading reports:', e);
    }
}

function displayCareNotes(careNotes) {
    const tbody = document.getElementById('careNotesTableBody');
    
    if (careNotes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No care notes found</td></tr>';
        return;
    }
    
    tbody.innerHTML = careNotes.map(note => `
        <tr>
            <td>${note.patient_name}</td>
            <td>${note.provider_name}</td>
            <td>${note.note_type}</td>
            <td>${note.title}</td>
            <td>${formatDateTime(note.created_at)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editCareNote(${note.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCareNote(${note.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Form submission functions
function setupFormSubmissions() {
    // Patient form
    const patientForm = document.getElementById('patientForm');
    if (patientForm) {
        patientForm.addEventListener('submit', handlePatientSubmit);
    }
    
    // Provider form
    const providerForm = document.getElementById('providerForm');
    if (providerForm) {
        providerForm.addEventListener('submit', handleProviderSubmit);
    }
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }
    const registerFormLanding = document.getElementById('registerFormLanding');
    if (registerFormLanding) {
        registerFormLanding.addEventListener('submit', handleRegisterLandingSubmit);
    }
    const landingOpenLogin = document.getElementById('landingOpenLogin');
    if (landingOpenLogin) {
        landingOpenLogin.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('loginModal');
        });
    }
    const openRegisterLink = document.getElementById('openRegisterLink');
    if (openRegisterLink) {
        openRegisterLink.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal('loginModal');
            openModal('registerModal');
        });
    }
    const openLoginLink = document.getElementById('openLoginLink');
    if (openLoginLink) {
        openLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal('registerModal');
            openModal('loginModal');
        });
    }
    const reportForm = document.getElementById('reportForm');
    if (reportForm) {
        reportForm.addEventListener('submit', handleReportSubmit);
    }
    const appointmentForm = document.getElementById('appointmentForm');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', handleAppointmentSubmit);
    }
}

async function handleRegisterSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const payload = Object.fromEntries(formData.entries());
    try {
        const res = await apiRequest('/auth/register/', 'POST', payload);
        if (res && res.token) {
            authToken = res.token;
            localStorage.setItem('authToken', authToken);
            refreshAuthUI();
            closeModal('registerModal');
            showToast('Registration successful. You are now logged in.', 'success');
            loadSectionData('patients');
        } else {
            showToast('Registration failed.', 'error');
        }
    } catch (e) {
        showToast('Registration failed. Check inputs.', 'error');
    }
}

async function handleRegisterLandingSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const payload = Object.fromEntries(formData.entries());
    try {
        const res = await apiRequest('/auth/register/', 'POST', payload);
        if (res && res.token) {
            authToken = res.token;
            localStorage.setItem('authToken', authToken);
            refreshAuthUI();
            showToast('Welcome! Your account is ready.', 'success');
            // Load initial app data
            loadDashboardData();
        } else {
            showToast('Registration failed.', 'error');
        }
    } catch (e) {
        showToast('Registration failed. Check inputs.', 'error');
    }
}

async function handleReportSubmit(event) {
    event.preventDefault();
    if (!authToken) {
        showToast('Please login to create reports', 'error');
        return;
    }
    const formEl = event.target;
    const formData = new FormData(formEl);
    try {
        const res = await fetch(`${API_BASE_URL}/medical-reports/`, {
            method: 'POST',
            headers: authToken ? { 'Authorization': `Token ${authToken}` } : {},
            body: formData,
        });
        if (!res.ok) throw new Error('Upload failed');
        showToast('Report created', 'success');
        closeModal('reportModal');
        formEl.reset();
        loadMedicalReports();
    } catch (e) {
        showToast('Failed to create report', 'error');
    }
}

async function handleAppointmentSubmit(event) {
    event.preventDefault();
    if (!authToken) {
        showToast('Please login to book appointments', 'error');
        return;
    }
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());
    try {
        await apiRequest('/appointments/', 'POST', data);
        showToast('Appointment created', 'success');
        closeModal('appointmentModal');
        loadAppointments();
    } catch (e) {
        showToast('Failed to create appointment', 'error');
    }
}

async function handlePatientSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const patientData = Object.fromEntries(formData.entries());
    
    try {
        await apiRequest('/patients/', 'POST', patientData);
        showToast('Patient added successfully!', 'success');
        closeModal('patientModal');
        loadPatients();
    } catch (error) {
        console.error('Error adding patient:', error);
    }
}

async function handleProviderSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const providerData = Object.fromEntries(formData.entries());
    
    try {
        await apiRequest('/providers/', 'POST', providerData);
        showToast('Provider added successfully!', 'success');
        closeModal('providerModal');
        loadProviders();
    } catch (error) {
        console.error('Error adding provider:', error);
    }
}

// Global search function
function handleGlobalSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    
    if (searchTerm.length < 2) return;
    
    // Implement global search logic here
    console.log('Searching for:', searchTerm);
}

// Utility functions
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}

function formatDateTime(dateString) {
    return new Date(dateString).toLocaleString();
}

function showLoading() {
    loadingSpinner.style.display = 'flex';
}

function hideLoading() {
    loadingSpinner.style.display = 'none';
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// CRUD operation functions (placeholder implementations)
function editPatient(id) {
    console.log('Edit patient:', id);
    showToast('Edit functionality coming soon!', 'warning');
}

function deletePatient(id) {
    if (confirm('Are you sure you want to delete this patient?')) {
        console.log('Delete patient:', id);
        showToast('Delete functionality coming soon!', 'warning');
    }
}

function editProvider(id) {
    console.log('Edit provider:', id);
    showToast('Edit functionality coming soon!', 'warning');
}

function deleteProvider(id) {
    if (confirm('Are you sure you want to delete this provider?')) {
        console.log('Delete provider:', id);
        showToast('Delete functionality coming soon!', 'warning');
    }
}

function editAppointment(id) {
    console.log('Edit appointment:', id);
    showToast('Edit functionality coming soon!', 'warning');
}

function deleteAppointment(id) {
    if (confirm('Are you sure you want to delete this appointment?')) {
        console.log('Delete appointment:', id);
        showToast('Delete functionality coming soon!', 'warning');
    }
}

function editMedication(id) {
    console.log('Edit medication:', id);
    showToast('Edit functionality coming soon!', 'warning');
}

function deleteMedication(id) {
    if (confirm('Are you sure you want to delete this medication?')) {
        console.log('Delete medication:', id);
        showToast('Delete functionality coming soon!', 'warning');
    }
}

function editCarePlan(id) {
    console.log('Edit care plan:', id);
    showToast('Edit functionality coming soon!', 'warning');
}

function deleteCarePlan(id) {
    if (confirm('Are you sure you want to delete this care plan?')) {
        console.log('Delete care plan:', id);
        showToast('Delete functionality coming soon!', 'warning');
    }
}

function editVitalSigns(id) {
    console.log('Edit vital signs:', id);
    showToast('Edit functionality coming soon!', 'warning');
}

function deleteVitalSigns(id) {
    if (confirm('Are you sure you want to delete these vital signs?')) {
        console.log('Delete vital signs:', id);
        showToast('Delete functionality coming soon!', 'warning');
    }
}

function editCareNote(id) {
    console.log('Edit care note:', id);
    showToast('Edit functionality coming soon!', 'warning');
}

function deleteCareNote(id) {
    if (confirm('Are you sure you want to delete this care note?')) {
        console.log('Delete care note:', id);
        showToast('Delete functionality coming soon!', 'warning');
    }
}
