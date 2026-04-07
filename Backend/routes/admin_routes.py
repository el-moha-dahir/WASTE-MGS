from flask import Blueprint, request, session, jsonify
from models import db
from models.user import User
from models.report import WasteReport

admin_bp = Blueprint('admin', __name__)


@admin_bp.route('/admin/login', methods=['POST'])
def admin_login():
    """Log in an admin user."""
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    admin = User.query.filter_by(username=username, password=password, role='admin').first()
    if not admin:
        return jsonify({'error': 'Invalid admin credentials.'}), 401

    session['user_id'] = admin.id
    session['username'] = admin.username
    session['role'] = 'admin'

    return jsonify({'message': 'Admin login successful!', 'username': admin.username}), 200


@admin_bp.route('/admin/logout', methods=['POST'])
def admin_logout():
    """Log out the admin."""
    session.clear()
    return jsonify({'message': 'Logged out successfully.'}), 200


@admin_bp.route('/admin/dashboard', methods=['GET'])
def admin_dashboard():
    """Get all reports from all users."""
    if session.get('role') != 'admin':
        return jsonify({'error': 'Unauthorized. Admin access required.'}), 401

    reports = WasteReport.query.order_by(WasteReport.timestamp.desc()).all()

    report_list = [
        {
            'id': r.id,
            'username': r.author.username,
            'description': r.description,
            'status': r.status,
            'timestamp': r.timestamp.strftime('%Y-%m-%d %H:%M')
        }
        for r in reports
    ]

    return jsonify({
        'admin': session['username'],
        'reports': report_list
    }), 200


@admin_bp.route('/admin/update/<int:report_id>', methods=['POST'])
def update_report(report_id):
    """Update the status of a specific report."""
    if session.get('role') != 'admin':
        return jsonify({'error': 'Unauthorized. Admin access required.'}), 401

    data = request.get_json()
    new_status = data.get('status', '').strip()

    if new_status not in ('Pending', 'Resolved'):
        return jsonify({'error': 'Invalid status. Must be Pending or Resolved.'}), 400

    report = WasteReport.query.get(report_id)
    if not report:
        return jsonify({'error': 'Report not found.'}), 404

    report.status = new_status
    db.session.commit()

    return jsonify({'message': f'Report #{report_id} updated to {new_status}.'}), 200
