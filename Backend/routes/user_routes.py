from flask import Blueprint, request, session, redirect, url_for, jsonify
from models import db
from models.user import User
from models.report import WasteReport

user_bp = Blueprint('user', __name__)


@user_bp.route('/signup', methods=['POST'])
def signup():
    """Register a new user account."""
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'error': 'Username and password are required.'}), 400

    # Check if username already taken
    existing = User.query.filter_by(username=username).first()
    if existing:
        return jsonify({'error': 'Username already taken. Please choose another.'}), 409

    new_user = User(username=username, password=password, role='user')
    db.session.add(new_user)
    db.session.commit()

    return jsonify({'message': 'Account created successfully! Please log in.'}), 201


@user_bp.route('/login', methods=['POST'])
def login():
    """Log in an existing user."""
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    user = User.query.filter_by(username=username, password=password, role='user').first()
    if not user:
        return jsonify({'error': 'Invalid username or password.'}), 401

    session['user_id'] = user.id
    session['username'] = user.username
    session['role'] = 'user'

    return jsonify({'message': 'Login successful!', 'username': user.username}), 200


@user_bp.route('/logout', methods=['POST'])
def logout():
    """Log out the current user."""
    session.clear()
    return jsonify({'message': 'Logged out successfully.'}), 200


@user_bp.route('/user/dashboard', methods=['GET'])
def dashboard():
    """Get all reports submitted by the logged-in user."""
    if session.get('role') != 'user':
        return jsonify({'error': 'Unauthorized. Please log in.'}), 401

    reports = WasteReport.query.filter_by(user_id=session['user_id']).order_by(
        WasteReport.timestamp.desc()
    ).all()

    report_list = [
        {
            'id': r.id,
            'description': r.description,
            'status': r.status,
            'timestamp': r.timestamp.strftime('%Y-%m-%d %H:%M')
        }
        for r in reports
    ]

    return jsonify({
        'username': session['username'],
        'reports': report_list
    }), 200


@user_bp.route('/user/submit', methods=['POST'])
def submit_report():
    """Submit a new waste report."""
    if session.get('role') != 'user':
        return jsonify({'error': 'Unauthorized. Please log in.'}), 401

    data = request.get_json()
    description = data.get('description', '').strip()

    if not description:
        return jsonify({'error': 'Report description cannot be empty.'}), 400

    new_report = WasteReport(
        user_id=session['user_id'],
        description=description,
        status='Pending'
    )
    db.session.add(new_report)
    db.session.commit()

    return jsonify({'message': 'Report submitted successfully!'}), 201
