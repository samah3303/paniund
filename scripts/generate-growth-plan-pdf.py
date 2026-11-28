import os
import subprocess
import sys

html_file_path = r"c:\Users\afsal\Desktop\work\ats-resume-optimizer\scripts\paniund-master-growth-plan.html"
pdf_artifact_path = r"C:\Users\afsal\.gemini\antigravity\brain\a9b9f472-ae1f-41dc-b1e2-97aa29705418\paniund-master-growth-plan.pdf"
pdf_workspace_path = r"c:\Users\afsal\Desktop\work\ats-resume-optimizer\paniund-master-growth-plan.pdf"

if not os.path.exists(html_file_path):
    print(f"Error: HTML template not found at {html_file_path}")
    sys.exit(1)

os.makedirs(os.path.dirname(pdf_artifact_path), exist_ok=True)

chrome_candidates = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"),
]

chrome_exe = None
for candidate in chrome_candidates:
    if os.path.exists(candidate):
        chrome_exe = candidate
        break

if not chrome_exe:
    print("Error: Google Chrome executable not found.")
    sys.exit(1)

print(f"Using Chrome executable: {chrome_exe}")
print(f"Reading HTML source: {html_file_path}")

# 1. Compile Artifact PDF
cmd_artifact = [
    chrome_exe,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_artifact_path}",
    html_file_path
]

print("Compiling Artifact PDF with Chrome...")
result_artifact = subprocess.run(cmd_artifact, capture_output=True, text=True)
if result_artifact.returncode != 0:
    print(f"Chrome artifact compile warning/error: {result_artifact.stderr}")
print(f"Artifact PDF compiled: {pdf_artifact_path} (Exists: {os.path.exists(pdf_artifact_path)})")
if os.path.exists(pdf_artifact_path):
    print(f"Artifact PDF Size: {os.path.getsize(pdf_artifact_path)} bytes")

# 2. Compile Workspace PDF
cmd_workspace = [
    chrome_exe,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_workspace_path}",
    html_file_path
]

print("Compiling Workspace PDF with Chrome...")
result_workspace = subprocess.run(cmd_workspace, capture_output=True, text=True)
if result_workspace.returncode != 0:
    print(f"Chrome workspace compile warning/error: {result_workspace.stderr}")
print(f"Workspace PDF compiled: {pdf_workspace_path} (Exists: {os.path.exists(pdf_workspace_path)})")
if os.path.exists(pdf_workspace_path):
    print(f"Workspace PDF Size: {os.path.getsize(pdf_workspace_path)} bytes")
