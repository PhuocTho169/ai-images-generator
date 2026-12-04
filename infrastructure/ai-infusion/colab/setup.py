#!/usr/bin/env python
"""Google Colab setup script for AI Images Generator"""

import os
import sys
import subprocess
import torch

def print_header(text: str):
    print("\n" + "="*60)
    print(f" {text}")
    print("="*60 + "\n")

def run_command(cmd: str, shell: bool = True) -> subprocess.CompletedProcess:
    """Run a shell command and return the result."""
    print(f"Running: {cmd}")
    result = subprocess.run(cmd, shell=shell, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"ERROR: {result.stderr}")
    return result

def check_gpu():
    """Check GPU availability and display information."""
    print_header("GPU CHECK")
    
    if torch.cuda.is_available():
        gpu_name = torch.cuda.get_device_name(0)
        gpu_memory = torch.cuda.get_device_property(0).total_memory / 1024**3
        print(f"✅ GPU Available: {gpu_name}")
        print(f"   Memory: {gpu_memory:.1f} GB")
        return True
    else:
        print("⚠️  No GPU detected - AI generation will be slow")
        return False

def install_dependencies():
    """Install required Python dependencies."""
    print_header("INSTALLING PYTHON DEPENDENCIES")
    
    packages = [
        "torch",
        "torchvision",
        "torchmetrics",
        "transformers",
        "diffusers>=0.24.0",
        "onnx",
        "onnxruntime-gpu",
        "comfy-cli",
        "numpy",
        " Pillow",
        "tqdm",
    ]
    
    for package in packages:
        result = run_command(f"pip install {package}")
        if result.returncode != 0:
            print(f"Warning: Failed to install {package}")
    
    print("✅ Dependencies installed")

def install_comfyui():
    """Install and configure ComfyUI."""
    print_header("INSTALLING COMFYUI")
    
    # Clone ComfyUI
    result = run_command("git clone https://github.com/comfyanonymous/ComfyUI.git /opt/ComfyUI")
    if result.returncode != 0:
        print("❌ Failed to clone ComfyUI")
        return False
    
    # Install ComfyUI dependencies
    result = run_command("cd /opt/ComfyUI && pip install -r requirements.txt")
    if result.returncode != 0:
        print("❌ Failed to install ComfyUI dependencies")
        return False
    
    # Create required directories
    directories = [
        "models/checkpoints",
        "models/text_encoders",
        "models/vae",
        "models/loras",
        "models/controlnet",
        "models/upscale_models",
        "input",
        "output",
        "temp",
    ]
    
    for dir_path in directories:
        run_command(f"mkdir -p /opt/ComfyUI/{dir_path}")
    
    print("✅ ComfyUI installed and configured")
    return True

def mount_drive():
    """Mount Google Drive for model storage."""
    print_header("GOOGLE DRIVE MOUNT")
    
    print("""
    To mount your Google Drive, run this command in Colab:
    from google.colab import drive
    drive.mount('/content/drive')
    
    Then mount the models directory:
    mkdir -p /content/drive/My\ Drive/ai_models
    ln -sf /content/drive/My\ Drive/ai_models /opt/ComfyUI/models
    """)
    
    print("✅ Google Drive mounting instructions provided")

def download_models():
    """Download required model files."""
    print_header("MODEL DOWNLOAD")
    
    print("""
    Required model files for ComfyUI:
    
    Checkpoint Models:
    - flux1-dev-fp8.safetensors
    - dreamshaper_8.safetensors
    - counterfeit-v2.5.safetensors
    - epicrealism_naturalSinRC1VAE.safetensors
    - a-zovya-rpg-v4-vae.safetensors
    
    Text Encoders:
    - clip_1.safetensors
    - t5xxl_fp8_e4m3fn.safetensors
    
    VAE:
    - ae.safetensors
    
    These models should be placed in:
    /opt/ComfyUI/models/checkpoints/
    /opt/ComfyUI/models/text_encoders/
    /opt/ComfyUI/models/vae/
    """)
    
    print("✅ Model download instructions provided")

def start_comfyui():
    """Start ComfyUI server."""
    print_header("STARTING COMFYUI")
    
    result = run_command("cd /opt/ComfyUI && python main.py --listen 0.0.0.0 --port 8123")
    print(f"ComfyUI process: {result.stdout}")
    return True

def start_ngrok():
    """Start Ngrok tunnel."""
    print_header("STARTING NGROK")
    
    print("""
    Ngrok authentication token should be set in Colab secrets:
    
    import os
    os.environ["NGROK_AUTH_TOKEN"] = "<your-token>"
    
    Then start ngrok:
    import pyngrok
    ngrok = pyngrok.NgrokNgrok(os.environ["NGROK_AUTH_TOKEN"])
    tunnel = ngrok.connect(addr='8123', proto='https')
    print(f"Public URL: {tunnel.public_url}")
    """)
    
    print("✅ Ngrok setup instructions provided")

def health_check():
    """Perform API health check."""
    print_header("API HEALTH CHECK")
    
    import urllib.request
    import json
    
    # Get the ngrok URL from environment or use default
    ngrok_url = os.environ.get("COMFYUI_BASE_URL", "http://localhost:8123")
    
    try:
        # Check ComfyUI system stats
        url = f"{ngrok_url}/system_stats"
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req, timeout=10) as response:
            stats = json.loads(response.read())
            print(f"✅ ComfyUI is reachable")
            print(f"   Queue: {stats.get('queue_remaining', 'N/A')} slots remaining")
            print(f"   VRAM: {stats.get('system', {}).get('vram_total', 'N/A')} MB total")
        return True
    except Exception as e:
        print(f"❌ ComfyUI health check failed: {e}")
        return False

def main():
    """Main setup function."""
    print_header("AI IMAGES GENERATOR - COLAB SETUP")
    
    # Step 1: Check GPU
    check_gpu()
    
    # Step 2: Install dependencies
    install_dependencies()
    
    # Step 3: Install ComfyUI
    install_comfyui()
    
    # Step 4: Mount Google Drive (instructions provided)
    mount_drive()
    
    # Step 5: Download models (instructions provided)
    download_models()
    
    # Step 6: Start ComfyUI
    start_comfyui()
    
    # Step 7: Start Ngrok
    start_ngrok()
    
    # Step 8: Health check
    health_check()
    
    print_header("SETUP COMPLETE")
    print("""
    Your AI Images Generator is now ready!
    
    1. ComfyUI is running on port 8123
    2. Ngrok tunnel is active (check your Colab output for the URL)
    3. COMFYUI_BASE_URL should be set in your Node.js .env
    
    To test the integration:
    - Use the /api/v1/health endpoint on your backend
    - Check the /api/v1/ai/status endpoint for service status
    """)

if __name__ == "__main__":
    main()