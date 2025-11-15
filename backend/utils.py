"""
Utility functions for bowling phase segmentation analysis.
"""

import math


def compute_angle(a, b, c):
    """
    Compute the angle at point b formed by points a, b, and c.
    
    Args:
        a: Point coordinates (x, y) or (x, y, z)
        b: Point coordinates (x, y) or (x, y, z) - vertex of the angle
        c: Point coordinates (x, y) or (x, y, z)
    
    Returns:
        float: Angle in degrees
    """
    # Convert to numpy arrays or handle as tuples/lists
    # For 2D points, use (x, y); for 3D, use (x, y, z)
    
    # Calculate vectors
    ba = (a[0] - b[0], a[1] - b[1])
    bc = (c[0] - b[0], c[1] - b[1])
    
    # If 3D points, include z component
    if len(a) == 3:
        ba = (a[0] - b[0], a[1] - b[1], a[2] - b[2])
        bc = (c[0] - b[0], c[1] - b[1], c[2] - b[2])
    
    # Calculate dot product
    dot_product = sum(ba[i] * bc[i] for i in range(len(ba)))
    
    # Calculate magnitudes
    magnitude_ba = math.sqrt(sum(ba[i] ** 2 for i in range(len(ba))))
    magnitude_bc = math.sqrt(sum(bc[i] ** 2 for i in range(len(bc))))
    
    # Avoid division by zero
    if magnitude_ba == 0 or magnitude_bc == 0:
        return 0.0
    
    # Calculate angle in radians, then convert to degrees
    cos_angle = dot_product / (magnitude_ba * magnitude_bc)
    # Clamp cos_angle to [-1, 1] to avoid numerical errors
    cos_angle = max(-1.0, min(1.0, cos_angle))
    angle_rad = math.acos(cos_angle)
    angle_deg = math.degrees(angle_rad)
    
    return angle_deg


def compute_wrist_speed(keypoints_list, fps=30):
    """
    Compute wrist speed over time from keypoints data.
    
    Args:
        keypoints_list: List of keypoint dictionaries or arrays for each frame.
                       Each element should contain wrist position (x, y) or (x, y, z).
                       Format: [{"wrist": (x, y)}, ...] or [[x, y], ...]
        fps: Frames per second (default: 30)
    
    Returns:
        dict: Dictionary with 'frames' and 'values' keys
              - frames: List of frame indices
              - values: List of speed values (units depend on coordinate system)
    """
    if not keypoints_list or len(keypoints_list) < 2:
        return {"frames": [], "values": []}
    
    frames = []
    values = []
    
    # Calculate speed between consecutive frames
    for i in range(1, len(keypoints_list)):
        # Extract wrist position from current and previous frame
        # Handle different input formats
        if isinstance(keypoints_list[i], dict):
            wrist_curr = keypoints_list[i].get("wrist", keypoints_list[i].get("wrist_pos", (0, 0)))
            wrist_prev = keypoints_list[i-1].get("wrist", keypoints_list[i-1].get("wrist_pos", (0, 0)))
        else:
            # Assume it's a list/array with wrist position
            wrist_curr = keypoints_list[i]
            wrist_prev = keypoints_list[i-1]
        
        # Calculate displacement
        dx = wrist_curr[0] - wrist_prev[0]
        dy = wrist_curr[1] - wrist_prev[1]
        
        # If 3D, include z component
        if len(wrist_curr) == 3:
            dz = wrist_curr[2] - wrist_prev[2]
            distance = math.sqrt(dx**2 + dy**2 + dz**2)
        else:
            distance = math.sqrt(dx**2 + dy**2)
        
        # Calculate speed: distance per frame * fps = distance per second
        speed = distance * fps
        
        frames.append(i)
        values.append(speed)
    
    return {
        "frames": frames,
        "values": values
    }


