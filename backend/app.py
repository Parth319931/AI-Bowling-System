"""
Flask backend for AI bowling phase segmentation project.
"""

import os
import uuid
import json
from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename
from werkzeug.exceptions import RequestEntityTooLarge


# Import utility functions
from utils import compute_angle, compute_wrist_speed

app = Flask(__name__)
from flask_cors import CORS
CORS(app)

# Limit upload size to 200 MB
app.config['MAX_CONTENT_LENGTH'] = 200 * 1024 * 1024  # 200 MB in bytes

# Ensure tmp directory exists
TMP_DIR = './tmp'
os.makedirs(TMP_DIR, exist_ok=True)


@app.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint.
    Returns a simple status response.
    """
    return jsonify({"status": "ok"})


@app.route('/analyze', methods=['POST'])
def analyze():
    """
    Analyze endpoint for bowling phase segmentation.
    
    Accepts:
    - File upload via multipart/form-data (field name: 'file')
    - OR JSON payload for quick development/testing
    
    Returns:
    - JSON response with phases, events, angles, metrics, and suggestions
    """
    file_path = None
    
    try:
        # Check if request contains file upload
        if 'file' in request.files:
            file = request.files['file']
            
            if file.filename == '':
                return jsonify({"error": "No file selected"}), 400
            
            if file:
                # Generate unique filename with UUID prefix
                file_extension = os.path.splitext(file.filename)[1]
                unique_filename = f"{uuid.uuid4()}_{secure_filename(file.filename)}"
                file_path = os.path.join(TMP_DIR, unique_filename)
                
                # Save uploaded file
                file.save(file_path)
        
        # Alternative: Accept JSON for quick dev/testing
        elif request.is_json:
            data = request.get_json()
            # For JSON mode, you might pass a file path or other data
            # This is a placeholder for development
            pass
        
        else:
            return jsonify({"error": "No file or JSON data provided"}), 400
        
        # TODO: Call the actual phase segmentation function here
        # result = phase_segmentation.segment(file_path)
        # For now, return stubbed data matching the expected schema
        
        # Stubbed response matching the required schema
        response_data = {
            "phases": [
                {"name": "runup", "start_frame": 0, "end_frame": 120},
                {"name": "approach", "start_frame": 120, "end_frame": 200},
                {"name": "delivery", "start_frame": 200, "end_frame": 250},
                {"name": "follow_through", "start_frame": 250, "end_frame": 300}
            ],
            "events": {
                "back_foot": 118,
                "front_foot": 121,
                "release": 141
            },
            "angles": {
                "elbow_at_release": 42.5,
                "front_knee_at_release": 32.1
            },
            "wrist_speed": {
                "frames": [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150],
                "values": [0.0, 2.5, 5.1, 7.8, 10.2, 12.5, 14.8, 17.2, 19.5, 21.8, 24.1, 26.4, 28.7, 31.0, 33.3, 35.6]
            },
            "hip_y": {
                "frames": [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150],
                "values": [100.0, 98.5, 97.0, 95.5, 94.0, 92.5, 91.0, 89.5, 88.0, 86.5, 85.0, 83.5, 82.0, 80.5, 79.0, 77.5]
            },
            "suggestions": [
                "Consider maintaining a straighter front leg during delivery",
                "Elbow angle at release is within acceptable range",
                "Work on improving hip position for better power transfer"
            ]
        }
        
        return jsonify(response_data), 200
    
    except RequestEntityTooLarge:
        return jsonify({"error": "File size exceeds 200 MB limit"}), 413
    
    except Exception as e:
        return jsonify({"error": f"An error occurred: {str(e)}"}), 500
    
    finally:
        # Clean up: Delete the uploaded file after processing
        if file_path and os.path.exists(file_path):
            try:
                os.remove(file_path)
            except Exception as e:
                # Log error but don't fail the request
                print(f"Warning: Could not delete temporary file {file_path}: {e}")


if __name__ == '__main__':
    # Run the Flask app
    app.run(debug=True, host='0.0.0.0', port=9000)


