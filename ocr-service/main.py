"""
Gold Market Police System — OCR Service
FastAPI + PaddleOCR + OpenCV

Processes Arabic documents: ID cards, invoices, gold items.
NO AI generative — pure OCR + regex parsing.
"""

import os
import io
import time
import hashlib
import logging
import re
from typing import Optional

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from rapidfuzz import fuzz
from dotenv import load_dotenv

load_dotenv()
os.environ.setdefault("FLAGS_use_mkldnn", "0")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Gold Market OCR Service",
    description="Security OCR for gold market police station — Hama",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize dependencies and PaddleOCR
try:
    import cv2
    import numpy as np
    from PIL import Image
    import imagehash
    from paddleocr import PaddleOCR
    ocr_engine = PaddleOCR(
        lang='ar',
        enable_mkldnn=False,
        use_doc_orientation_classify=False,
        use_doc_unwarping=False,
        use_textline_orientation=False,
    )
    PADDLE_AVAILABLE = True
except Exception as e:
    logger.error(f"Dependencies failed to load: {e}. OCR endpoints will return an explicit service error.")
    PADDLE_AVAILABLE = False
    ocr_engine = None

# ─── Image Preprocessing ──────────────────────────────────────

def preprocess_image(image):
    if not PADDLE_AVAILABLE: return None
    denoised = cv2.fastNlMeansDenoisingColored(image, None, 10, 10, 7, 21)
    gray = cv2.cvtColor(denoised, cv2.COLOR_BGR2GRAY)
    thresh = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2)
    coords = np.column_stack(np.where(thresh > 0))
    if len(coords) > 0:
        angle = cv2.minAreaRect(coords)[-1]
        if angle < -45: angle = -(90 + angle)
        else: angle = -angle
        if abs(angle) > 0.5:
            (h, w) = thresh.shape
            M = cv2.getRotationMatrix2D((w // 2, h // 2), angle, 1.0)
            thresh = cv2.warpAffine(thresh, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    result = cv2.cvtColor(thresh, cv2.COLOR_GRAY2BGR)
    return result

def bytes_to_cv2(image_bytes: bytes):
    if not PADDLE_AVAILABLE: return None
    nparr = np.frombuffer(image_bytes, np.uint8)
    return cv2.imdecode(nparr, cv2.IMREAD_COLOR)

def compute_hashes(image_bytes: bytes) -> dict:
    if not PADDLE_AVAILABLE:
        raise RuntimeError("OCR dependencies are not available")
    pil_img = Image.open(io.BytesIO(image_bytes))
    return {
        "phash": str(imagehash.phash(pil_img)),
        "dhash": str(imagehash.dhash(pil_img)),
        "ahash": str(imagehash.average_hash(pil_img)),
    }

def run_ocr(image) -> list[str]:
    if not PADDLE_AVAILABLE:
        raise RuntimeError("OCR engine is not available")

    def clean_line(text):
        return str(text).strip() if text is not None else ""

    # PaddleOCR v3 exposes predict() and returns OCRResult objects with rec_texts/rec_scores.
    if hasattr(ocr_engine, "predict"):
        result = ocr_engine.predict(image)
        lines: list[str] = []
        for item in result or []:
            res = getattr(item, "res", item)
            if isinstance(res, dict):
                texts = res.get("rec_texts") or res.get("texts") or []
                scores = res.get("rec_scores") or res.get("scores") or [1] * len(texts)
                for text, score in zip(texts, scores):
                    if clean_line(text) and (score is None or float(score) > 0.4):
                        lines.append(clean_line(text))
        return lines

    # Compatibility with older PaddleOCR 2.x result shape.
    result = ocr_engine.ocr(image)
    if not result or not result[0]:
        return []
    return [line[1][0] for line in result[0] if line[1][1] > 0.5]

def score_ocr_lines(lines: list[str]) -> int:
    if not lines:
        return 0
    text = " ".join(lines)
    useful_terms = [
        "وزارة", "الداخلية", "الاسم", "النسبة", "الأب", "الأم",
        "حمص", "القيد", "العينين", "الجنس", "العنوان", "تاريخ"
    ]
    arabic_chars = len(re.findall(r'[\u0600-\u06FF]', text))
    matched_terms = sum(1 for term in useful_terms if term in text)
    return arabic_chars + matched_terms * 20 + len(lines) * 3

def choose_best_ocr(raw_image, processed_image=None) -> list[str]:
    raw_lines = run_ocr(raw_image)
    if score_ocr_lines(raw_lines) >= 160:
        return raw_lines
    candidates = [raw_lines]
    if processed_image is None:
        processed_image = preprocess_image(raw_image)
    if processed_image is not None:
        candidates.append(run_ocr(processed_image))
    return max(candidates, key=score_ocr_lines)

def calculate_confidence(lines: list[str]) -> int:
    if not lines: return 0
    total_chars = sum(len(line) for line in lines)
    if total_chars > 50: return 92
    elif total_chars > 20: return 75
    return 55

def normalize_digits(text: str) -> str:
    return text.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", "01234567890123456789"))

def valid_date_parts(year: int, month: int, day: int) -> bool:
    return 1900 <= year <= 2100 and 1 <= month <= 12 and 1 <= day <= 31

def parse_date_from_text(text: str) -> Optional[str]:
    source = normalize_digits(text)
    patterns = [
        r'(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})',
        r'(\d{1,2})\D{0,3}(\d{1,2})\D{0,3}(19\d{2}|20\d{2})',
    ]
    for pattern in patterns:
        for date_match in re.finditer(pattern, source):
            day, month, year = map(int, date_match.groups())
            if valid_date_parts(year, month, day):
                return f"{year:04d}-{month:02d}-{day:02d}"
    for compact_date_match in re.finditer(r'(19\d{2}|20\d{2})\D{0,3}(\d{1,2})\D{0,3}(\d{1,2})', source):
        year, month, day = map(int, compact_date_match.groups())
        if valid_date_parts(year, month, day):
            return f"{year:04d}-{month:02d}-{day:02d}"
    for compact in re.finditer(r'((?:19|20)\d{5,6})', source):
        digits = compact.group(1)
        year = int(digits[:4])
        rest = digits[4:]
        candidates = []
        if len(rest) == 3:
            candidates.extend([(int(rest[0]), int(rest[1:])), (int(rest[:2]), int(rest[2:]))])
        elif len(rest) == 4:
            candidates.append((int(rest[:2]), int(rest[2:])))
        for month, day in candidates:
            if valid_date_parts(year, month, day):
                return f"{year:04d}-{month:02d}-{day:02d}"
    return None

def clean_id_value(value: str) -> str:
    value = normalize_digits(value)
    value = re.sub(r'^[\s:：؛ـ\-]+', '', value)
    return re.sub(r'\s+', ' ', value).strip()

def clean_person_name(value: str) -> str:
    value = clean_id_value(value)
    parts = value.split()
    if len(parts) >= 3 and re.fullmatch(r'[\u0600-\u06FF]', parts[0]):
        parts = parts[1:]
    return ' '.join(parts)

def value_after_any_label(line: str, labels: list[str]) -> Optional[str]:
    normalized = clean_id_value(line)
    for label in labels:
        if label in normalized:
            return clean_id_value(normalized.split(label, 1)[1])
    return None

def clip_before_labels(value: str, labels: list[str]) -> str:
    clipped = value
    for label in labels:
        index = clipped.find(label)
        if index > 0:
            clipped = clipped[:index]
    return clean_id_value(clipped)

def remove_known_id_labels(value: str) -> str:
    for label in [
        'الاسم', 'الكنية', 'النسبة', 'اسم الأب', 'اسم الاب', 'اسم و نسبة الأم',
        'اسم ونسبة الأم', 'اسم و نسبة الام', 'الأمانة', 'الامانة', 'القيد',
        'الجنس', 'لون الوجه', 'لون العينين', 'العنوان', 'العلامات المميزة',
        'تاريخ المنح', 'محل و تاريخ الولادة', 'محل وتاريخ الولادة', 'محل الولادة',
    ]:
        value = value.replace(label, ' ')
    return clean_id_value(value)

# ─── Parsers ──────────────────────────────────────────────────

def extract_name_components(lines: list[str]) -> tuple[Optional[str], Optional[str]]:
    given_name = None
    surname = None
    for line in lines:
        normalized = re.sub(r'\s+', ' ', line).strip()
        if not normalized:
            continue

        if any(label in normalized for label in ['النسبة', 'الكنية']):
            value = value_after_any_label(normalized, ['النسبة', 'الكنية'])
            value = remove_known_id_labels(value or '')
            if value:
                surname = value
            continue

        if re.search(r'(?:الاسم|الأسم|لاسم|الأسوة|الأسود)', normalized):
            value = value_after_any_label(normalized, ['الاسم', 'الأسم', 'لاسم', 'الأسوة', 'الأسود'])
            value = remove_known_id_labels(value or '')
            if value and 'وزارة' not in value and 'داخلية' not in value:
                given_name = value
    return given_name, surname

def combine_given_name_and_surname(given_name: Optional[str], surname: Optional[str], fallback: Optional[str]) -> Optional[str]:
    given_name = clean_person_name(given_name or '')
    surname = clean_person_name(surname or '')
    fallback = clean_person_name(fallback or '')

    if given_name and surname:
        return clean_person_name(given_name if given_name.endswith(surname) else f"{given_name} {surname}")
    if given_name:
        return given_name
    if surname and fallback and fallback != surname:
        return clean_person_name(fallback if fallback.endswith(surname) else f"{fallback} {surname}")
    return fallback or surname or None

def parse_id_card(lines: list[str]) -> dict:
    data = {
        "full_name": None, "father_name": None, "mother_name": None,
        "national_id": None, "birth_date": None, "birth_place": None,
        "registry_office": None, "registry_number": None, "gender": None,
        "face_color": None, "eye_color": None, "distinctive_marks": None,
        "issue_date": None, "address": None,
    }
    full_text = normalize_digits(" ".join(lines))
    id_match = re.search(r'\b(\d{11})\b', full_text)
    if id_match: data["national_id"] = id_match.group(1)
    birth_lines = [normalize_digits(line) for line in lines if "ولاد" in line or "مواليد" in line]
    date_sources = birth_lines + [full_text]
    for source in date_sources:
        if data["birth_date"]:
            break
        for date_match in re.finditer(r'(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})', source):
            day, month, year = map(int, date_match.groups())
            if valid_date_parts(year, month, day):
                data["birth_date"] = f"{year:04d}-{month:02d}-{day:02d}"
                break
        if data["birth_date"]:
            break
        for date_match in re.finditer(r'(\d{1,2})\D{0,3}(\d{1,2})\D{0,3}(19\d{2}|20\d{2})', source):
            day, month, year = map(int, date_match.groups())
            if valid_date_parts(year, month, day):
                data["birth_date"] = f"{year:04d}-{month:02d}-{day:02d}"
                break
        if data["birth_date"]:
            break
        for compact_date_match in re.finditer(r'(19\d{2}|20\d{2})\D{0,3}(\d{1,2})\D{0,3}(\d{1,2})', source):
            year, month, day = map(int, compact_date_match.groups())
            if valid_date_parts(year, month, day):
                data["birth_date"] = f"{year:04d}-{month:02d}-{day:02d}"
                break
        if data["birth_date"]:
            break
    arabic_lines = [l for l in lines if re.search(r'[\u0600-\u06FF]', l) and len(l) > 3]
    given_name, surname = extract_name_components(arabic_lines)
    for line in arabic_lines:
        normalized = re.sub(r'\s+', ' ', line).strip()
        if re.search(r'(?:الاسم|الأسوة|الأسود|لاسو)', normalized):
            value = re.sub(r'.*(?:الاسم|الأسوة|الأسود|لاسو)\s*[:：؛]?\s*', '', normalized).strip()
            if value and "وزارة" not in value:
                data["full_name"] = value
        elif "النسبة" in normalized:
            value = re.sub(r'.*النسبة\s*[:：؛]?\s*', '', normalized).strip()
            if value:
                data["full_name"] = f"{data['full_name']} {value}".strip() if data["full_name"] else value
        elif "الأب" in normalized or "الاب" in normalized:
            data["father_name"] = re.sub(r'.*(?:الأب|الاب)\s*[:：؛]?\s*', '', normalized).strip() or data["father_name"]
        elif ("الأم" in normalized or "الام" in normalized) and "الأمانة" not in normalized:
            data["mother_name"] = re.sub(r'.*(?:الأم|الام)\s*[:：؛]?\s*', '', normalized).strip() or data["mother_name"]
        elif "العنوان" in normalized:
            data["address"] = re.sub(r'.*العنوان\s*[:：؛]?\s*', '', normalized).strip() or data["address"]
    for line in arabic_lines:
        normalized = re.sub(r'\s+', ' ', line).strip()

        if re.search(r'(?:الاسم|لاسم)', normalized):
            value = value_after_any_label(normalized, ['الاسم', 'لاسم']) or ''
            if value and "وزارة" not in value:
                data["full_name"] = value
        elif "النسبة" in normalized or "الكنية" in normalized:
            value = value_after_any_label(normalized, ['النسبة', 'الكنية']) or ''
            if value:
                current_name = data["full_name"] or ''
                data["full_name"] = current_name if current_name.endswith(value) else f"{current_name} {value}".strip()
        elif "الأب" in normalized or "الاب" in normalized:
            data["father_name"] = value_after_any_label(normalized, ['اسم الأب', 'اسم الاب', 'الأب', 'الاب']) or data["father_name"]
        elif ("الأم" in normalized or "الام" in normalized) and "الأمانة" not in normalized and "الامانة" not in normalized:
            data["mother_name"] = value_after_any_label(normalized, ['اسم و نسبة الأم', 'اسم ونسبة الأم', 'اسم و نسبة الام', 'الأم', 'الام']) or data["mother_name"]
        elif "العنوان" in normalized:
            data["address"] = value_after_any_label(normalized, ['العنوان']) or data["address"]

        if not data["birth_place"] and ("ولاد" in normalized or "مواليد" in normalized or "تاريخ الولادة" in normalized):
            value = value_after_any_label(normalized, ['محل و تاريخ الولادة', 'محل وتاريخ الولادة', 'محل الولادة', 'تاريخ الولادة']) or normalized
            value = re.sub(r'\d+', ' ', normalize_digits(value))
            value = re.sub(r'\b[س/\\.-]\b', ' ', value)
            data["birth_place"] = remove_known_id_labels(value) or data["birth_place"]
        if not data["registry_office"] and ("الأمانة" in normalized or "الامانة" in normalized):
            data["registry_office"] = value_after_any_label(normalized, ['الأمانة', 'الامانة']) or data["registry_office"]
        if not data["registry_number"] and "القيد" in normalized:
            data["registry_number"] = value_after_any_label(normalized, ['القيد']) or data["registry_number"]
        if not data["registry_number"] and re.search(r'(قرية|حي|محلة|محله|سجل|خانة)', normalized) and "العنوان" not in normalized:
            data["registry_number"] = remove_known_id_labels(normalized) or data["registry_number"]
        if not data["gender"] and "الجنس" in normalized:
            value = value_after_any_label(normalized, ['الجنس']) or ''
            data["gender"] = clip_before_labels(value, ['لون الوجه', 'لون العينين', 'العنوان'])
        if not data["face_color"] and "لون الوجه" in normalized:
            value = value_after_any_label(normalized, ['لون الوجه']) or ''
            data["face_color"] = clip_before_labels(value, ['لون العينين', 'الجنس', 'العنوان'])
        if not data["eye_color"] and "لون العينين" in normalized:
            value = value_after_any_label(normalized, ['لون العينين']) or ''
            data["eye_color"] = clip_before_labels(value, ['لون الوجه', 'الجنس', 'العنوان'])
        if not data["distinctive_marks"] and "العلامات المميزة" in normalized:
            data["distinctive_marks"] = value_after_any_label(normalized, ['العلامات المميزة']) or data["distinctive_marks"]
        if not data["issue_date"] and "تاريخ المنح" in normalized:
            data["issue_date"] = parse_date_from_text(normalized)

    if not data["full_name"] and arabic_lines:
        identity_lines = [line for line in arabic_lines if "وزارة" not in line and "داخلية" not in line]
        data["full_name"] = identity_lines[0] if identity_lines else None
    data["full_name"] = combine_given_name_and_surname(given_name, surname, data["full_name"])
    return data

def parse_invoice(lines: list[str]) -> dict:
    full_text = " ".join(lines)
    data = {"amount": None, "weight": None, "karat": None, "date": None, "shop_name": None}
    weight_match = re.search(r'(\d+(?:\.\d+)?)\s*(?:غرام|gram|g\b)', full_text, re.IGNORECASE)
    if weight_match: data["weight"] = float(weight_match.group(1))
    karat_match = re.search(r'(\d{2})\s*(?:قيراط|karat|K)', full_text, re.IGNORECASE)
    if karat_match: data["karat"] = karat_match.group(1)
    return data

# ─── Endpoints ────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "service": "gold-market-ocr", "engine": "PaddleOCR", "mock_mode": not PADDLE_AVAILABLE}

@app.post("/api/ocr/id-card")
async def ocr_id_card(file: UploadFile = File(...)):
    start = time.time()
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="يجب أن يكون الملف صورة.")
        
    if not PADDLE_AVAILABLE:
        raise HTTPException(status_code=503, detail="OCR engine is not available.")

    image_bytes = await file.read()
    try:
        cv_image    = bytes_to_cv2(image_bytes)
        lines       = choose_best_ocr(cv_image)
        confidence  = calculate_confidence(lines)
        parsed      = parse_id_card(lines)
        hashes      = compute_hashes(image_bytes)
        elapsed_ms  = int((time.time() - start) * 1000)
        return JSONResponse(content={
            **parsed, "confidence": confidence, "raw_lines": lines,
            "processing_time_ms": elapsed_ms, "image_hashes": hashes,
            "needs_review": confidence < 70 or not parsed.get("full_name") or not parsed.get("birth_date"),
        })
    except Exception as e:
        logger.error(f"OCR error: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في معالجة الصورة: {str(e)}")

@app.post("/api/ocr/invoice")
async def ocr_invoice(file: UploadFile = File(...)):
    if not PADDLE_AVAILABLE:
        raise HTTPException(status_code=503, detail="OCR engine is not available.")
    image_bytes = await file.read()
    cv_image    = bytes_to_cv2(image_bytes)
    lines       = choose_best_ocr(cv_image)
    confidence  = calculate_confidence(lines)
    parsed      = parse_invoice(lines)
    return JSONResponse(content={
        **parsed, "confidence": confidence, "raw_lines": lines, "needs_review": confidence < 70,
    })

@app.post("/api/ocr/gold")
async def ocr_gold(file: UploadFile = File(...)):
    if not PADDLE_AVAILABLE:
        raise HTTPException(status_code=503, detail="OCR engine is not available.")
    image_bytes = await file.read()
    hashes      = compute_hashes(image_bytes)
    cv_image    = bytes_to_cv2(image_bytes)
    lines       = choose_best_ocr(cv_image)
    full_text = " ".join(lines)
    serial = re.search(r'[A-Z0-9]{6,}', full_text)
    return JSONResponse(content={
        "engravings": full_text[:200] if full_text else None, "serial_number": serial.group(0) if serial else None,
        "raw_lines": lines, "image_hashes": hashes, "confidence": calculate_confidence(lines),
    })

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001, reload=False)
