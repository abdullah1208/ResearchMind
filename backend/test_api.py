import requests
import json
import time

# Give the server a moment to start
time.sleep(2)

try:
    print("Sending request to /api/research...")
    res = requests.post("http://localhost:8000/api/research", json={"topic": "Quantum computing in 2026", "user_id": 1}, timeout=60)
    print("Status Code:", res.status_code)
    try:
        data = res.json()
        print("Success! Keys in response:", data.keys())
        print("Report preview:", data.get("report", "")[:200])
    except:
        print("Raw response:", res.text)
except Exception as e:
    print("Failed to reach server:", e)
