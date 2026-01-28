#!/bin/bash

echo "Chronic Care Management System - Setup Script"
echo "============================================="
echo

echo "Setting up Django Backend..."
cd chronic_care_backend

echo "Creating virtual environment..."
python3 -m venv venv

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing Python dependencies..."
pip install -r requirements.txt

echo "Running database migrations..."
python manage.py makemigrations
python manage.py migrate

echo "Creating superuser (optional)..."
echo "You can skip this step by pressing Ctrl+C"
python manage.py createsuperuser

echo
echo "Backend setup complete!"
echo "To start the backend server, run:"
echo "  cd chronic_care_backend"
echo "  source venv/bin/activate"
echo "  python manage.py runserver"
echo

cd ..

echo "Frontend setup complete!"
echo "To view the frontend, open chronic_care_frontend/index.html in your browser"
echo "Or use a local server:"
echo "  cd chronic_care_frontend"
echo "  python3 -m http.server 3000"
echo

echo "Setup complete! Both frontend and backend are ready to use."



