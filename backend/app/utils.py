# VISIONA — Image Preprocessing + Floor Plan Extraction
# OpenCV-based room analysis: edge detection, line extraction, wall identification.

import cv2
import numpy as np
from PIL import Image
import io
import math


def preprocess_image(file_bytes: bytes, target_size=(512, 512)):
    """Decode, resize, normalize image for model input."""
    np_arr = np.frombuffer(file_bytes, np.uint8)
    image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("Could not decode image")

    original_h, original_w = image.shape[:2]
    resized = cv2.resize(image, target_size)
    return resized, image, (original_w, original_h)


def extract_room_layout(image_bgr: np.ndarray):
    """
    Extract 2D floor plan from a room photo using computer vision.
    Returns walls, corners, doors/windows detected via edge + line detection.
    """
    h, w = image_bgr.shape[:2]

    # Convert to grayscale
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)

    # Bilateral filter to preserve edges while smoothing
    filtered = cv2.bilateralFilter(gray, 9, 75, 75)

    # Canny edge detection
    edges = cv2.Canny(filtered, 50, 150, apertureSize=3)

    # Dilate edges to connect broken lines
    kernel = np.ones((3, 3), np.uint8)
    dilated = cv2.dilate(edges, kernel, iterations=1)

    # Hough Line Transform — detect room boundaries
    lines = cv2.HoughLinesP(
        dilated, rho=1, theta=np.pi / 180,
        threshold=80, minLineLength=w * 0.15, maxLineGap=20
    )

    walls = []
    horizontal_lines = []
    vertical_lines = []

    if lines is not None:
        for line in lines:
            x1, y1, x2, y2 = line[0]
            angle = math.degrees(math.atan2(y2 - y1, x2 - x1))
            length = math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)

            # Filter: only keep strong horizontal/vertical lines (walls)
            if abs(angle) < 15 or abs(angle) > 165:
                horizontal_lines.append((x1, y1, x2, y2, length))
            elif 75 < abs(angle) < 105:
                vertical_lines.append((x1, y1, x2, y2, length))

    # Merge nearby lines (same wall detected multiple times)
    h_walls = _merge_lines(horizontal_lines, axis='h', threshold=20)
    v_walls = _merge_lines(vertical_lines, axis='v', threshold=20)

    # Convert to wall segments
    for x1, y1, x2, y2 in h_walls:
        walls.append({
            "x1": int(x1), "y1": int(y1),
            "x2": int(x2), "y2": int(y2),
            "type": "wall", "orientation": "horizontal"
        })
    for x1, y1, x2, y2 in v_walls:
        walls.append({
            "x1": int(x1), "y1": int(y1),
            "x2": int(x2), "y2": int(y2),
            "type": "wall", "orientation": "vertical"
        })

    # Extract corners from wall intersections
    corners = _find_corners(h_walls, v_walls)

    # Detect door/window gaps (gaps in wall lines)
    openings = _detect_openings(h_walls + v_walls, w, h)

    # Estimate room dimensions (rough, from line positions)
    room_dims = _estimate_dimensions(h_walls, v_walls, w, h)

    return {
        "walls": walls,
        "corners": [{"x": int(c[0]), "y": int(c[1])} for c in corners],
        "openings": openings,
        "dimensions": room_dims,
        "image_size": {"width": w, "height": h},
    }


def _merge_lines(lines, axis='h', threshold=20):
    """Merge lines that are close together (same wall detected twice)."""
    if not lines:
        return []

    # Sort by position
    if axis == 'h':
        lines.sort(key=lambda l: l[1])  # sort by y
    else:
        lines.sort(key=lambda l: l[0])  # sort by x

    merged = []
    current = list(lines[0][:4])

    for x1, y1, x2, y2, length in lines[1:]:
        if axis == 'h':
            if abs(y1 - current[1]) < threshold:
                # Extend current line
                current[0] = min(current[0], x1)
                current[2] = max(current[2], x2)
            else:
                merged.append(tuple(current))
                current = [x1, y1, x2, y2]
        else:
            if abs(x1 - current[0]) < threshold:
                current[1] = min(current[1], y1)
                current[3] = max(current[3], y2)
            else:
                merged.append(tuple(current))
                current = [x1, y1, x2, y2]

    merged.append(tuple(current))
    return merged


def _find_corners(h_walls, v_walls):
    """Find intersection points of horizontal and vertical walls."""
    corners = []
    for hx1, hy1, hx2, hy2 in h_walls:
        for vx1, vy1, vx2, vy2 in v_walls:
            # Check if they actually intersect
            if min(hx1, hx2) <= vx1 <= max(hx1, hx2):
                if min(vy1, vy2) <= hy1 <= max(vy1, vy2):
                    corners.append((vx1, hy1))
    return corners


def _detect_openings(walls, img_w, img_h):
    """Detect door/window openings as gaps in wall lines."""
    openings = []

    # Check for significant gaps in horizontal walls
    h_walls = sorted([w for w in walls if abs(w[1] - w[3]) < abs(w[0] - w[2])], key=lambda w: w[0])

    for i in range(len(h_walls) - 1):
        gap = h_walls[i + 1][0] - h_walls[i][2]
        if 30 < gap < img_w * 0.3:  # gap between 30px and 30% of image width
            openings.append({
                "x1": int(h_walls[i][2]),
                "y1": int(h_walls[i][1]),
                "x2": int(h_walls[i + 1][0]),
                "y2": int(h_walls[i + 1][1]),
                "type": "door" if h_walls[i][1] > img_h * 0.6 else "window"
            })

    return openings


def _estimate_dimensions(h_walls, v_walls, img_w, img_h):
    """Rough room dimension estimation from wall positions."""
    if not h_walls and not v_walls:
        return {"width_ft": 12.0, "depth_ft": 10.0, "height_ft": 9.0}

    # Use furthest apart horizontal lines for depth
    if h_walls:
        y_positions = [w[1] for w in h_walls] + [w[3] for w in h_walls]
        y_span = max(y_positions) - min(y_positions)
    else:
        y_span = img_h * 0.6

    # Use furthest apart vertical lines for width
    if v_walls:
        x_positions = [w[0] for w in v_walls] + [w[2] for w in v_walls]
        x_span = max(x_positions) - min(x_positions)
    else:
        x_span = img_w * 0.7

    # Rough scale: assume typical room is 12-18 ft wide
    scale = 16.0 / max(x_span, 1)

    return {
        "width_ft": round(x_span * scale, 1),
        "depth_ft": round(y_span * scale, 1),
        "height_ft": 9.0,
    }


def generate_svg_floorplan(layout: dict) -> str:
    """Generate an SVG floor plan from the layout JSON."""
    walls = layout.get("walls", [])
    corners = layout.get("corners", [])
    openings = layout.get("openings", [])
    size = layout.get("image_size", {"width": 512, "height": 512})

    svg_lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size["width"]} {size["height"]}" '
        f'width="{size["width"]}" height="{size["height"]}" style="background:#f8f6f0">'
    ]

    # Draw walls
    for wall in walls:
        svg_lines.append(
            f'<line x1="{wall["x1"]}" y1="{wall["y1"]}" '
            f'x2="{wall["x2"]}" y2="{wall["y2"]}" '
            f'stroke="#2d2d2d" stroke-width="4" stroke-linecap="round"/>'
        )

    # Draw openings (doors/windows)
    for opening in openings:
        color = "#4A90D9" if opening["type"] == "window" else "#8B7355"
        svg_lines.append(
            f'<line x1="{opening["x1"]}" y1="{opening["y1"]}" '
            f'x2="{opening["x2"]}" y2="{opening["y2"]}" '
            f'stroke="{color}" stroke-width="6" stroke-dasharray="8,4"/>'
        )

    # Draw corners
    for corner in corners:
        svg_lines.append(
            f'<circle cx="{corner["x"]}" cy="{corner["y"]}" r="5" fill="#C17817"/>'
        )

    svg_lines.append('</svg>')
    return '\n'.join(svg_lines)


def image_to_bytes(image_bgr: np.ndarray, fmt=".jpg", quality=90) -> bytes:
    """Convert OpenCV image to bytes."""
    encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), quality] if fmt == ".jpg" else []
    _, buffer = cv2.imencode(fmt, image_bgr, encode_param)
    return buffer.tobytes()
