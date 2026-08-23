#!/usr/bin/env python3
"""Create the 6 storage buckets."""
import requests
import time

API_KEY = "standard_4aa656eabe4952d7634923e494085002f11edbd2ba12259302afa9e4bfe6638bd9a993c02bf043ad796954b3bc0e3349cad4bbb788ccf9b7038db8f8577dcaf1d53fe1a965203f24d0a7c30a06a32440e8baaeba203b546f6025f09014a3a6ab474d7e163fc302f047e712b55da95f9056647f68fba851a9006327fee41e0033"
PROJECT_ID = "698a0975000d2b5a47df"
ENDPOINT = "https://cloud.appwrite.io/v1"

HEADERS = {
    "X-Appwrite-Project": PROJECT_ID,
    "X-Appwrite-Key": API_KEY,
    "Content-Type": "application/json",
}

BUCKETS = [
    {"bucket_id": "company-logos", "name": "Company Logos", "file_security": False,
     "permissions": ['read("any")', 'create("users")', 'update("users")', 'delete("users")'],
     "max_file_size": 5242880, "allowed_extensions": ["jpg", "jpeg", "png", "svg", "webp"]},
    {"bucket_id": "employee-documents", "name": "Employee Documents", "file_security": True,
     "permissions": ['create("users")'],
     "max_file_size": 52428800, "allowed_extensions": ["pdf", "jpg", "jpeg", "png", "doc", "docx"]},
    {"bucket_id": "candidate-resumes", "name": "Candidate Resumes", "file_security": True,
     "permissions": ['create("users")'],
     "max_file_size": 26214400, "allowed_extensions": ["pdf", "doc", "docx"]},
    {"bucket_id": "expense-receipts", "name": "Expense Receipts", "file_security": True,
     "permissions": ['create("users")'],
     "max_file_size": 26214400, "allowed_extensions": ["jpg", "jpeg", "png", "pdf"]},
    {"bucket_id": "payslips", "name": "Payslips", "file_security": True,
     "permissions": [],
     "max_file_size": 10485760, "allowed_extensions": ["pdf"]},
    {"bucket_id": "avatars", "name": "User Avatars", "file_security": True,
     "permissions": ['create("users")'],
     "max_file_size": 5242880, "allowed_extensions": ["jpg", "jpeg", "png", "webp"]},
]

def call(method, path, payload=None):
    time.sleep(1.5)
    url = f"{ENDPOINT}{path}"
    try:
        if method == "GET":
            r = requests.get(url, headers=HEADERS, timeout=10)
        elif method == "POST":
            r = requests.post(url, headers=HEADERS, json=payload or {}, timeout=10)
        return r.json() if r.text else {}, r.status_code
    except Exception as e:
        return {"_err": str(e)}, -1

print("=== Creating 6 storage buckets ===\n")

for b in BUCKETS:
    bid = b["bucket_id"]
    # Check if exists
    body, status = call("GET", f"/storage/buckets/{bid}")
    if status == 200:
        print(f"  SKIP  {bid:25s} (already exists)")
        continue
    
    payload = {
        "bucketId": bid,
        "name": b["name"],
        "permissions": b["permissions"],
        "fileSecurity": b["file_security"],
        "enabled": True,
        "maximumFileSize": b["max_file_size"],
        "allowedFileExtensions": b["allowed_extensions"],
        "compression": "none",
        "encryption": False,
        "antivirus": False,
    }
    body, status = call("POST", "/storage/buckets", payload)
    if status in (200, 201):
        print(f"  CREATE {bid:25s} ✓ (fileSecurity={b['file_security']})")
    elif status == 409:
        print(f"  SKIP  {bid:25s} (already exists)")
    else:
        print(f"  FAIL  {bid:25s} status={status} body={(body or {}).get('message', '')[:150]}")

print("\n=== Done ===")
