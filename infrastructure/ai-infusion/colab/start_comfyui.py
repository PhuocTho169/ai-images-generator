#!/usr/bin/env python
"""Start ComfyUI server in Google Colab"""

import subprocess
import sys
import os
import time
import signal

def start_comfyui():
    """Start ComfyUI server"""
    print("Starting ComfyUI server...")
    
    # Navigate to ComfyUI directory
    comfyui_dir = "/opt/ComfyUI"
    
    # Start ComfyUI process
    process = subprocess.Popen(
        [sys.executable, "main.py", "--listen", "0.0.0.0", "--port", "8123"],
        cwd=comfyui_dir,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    
    # Wait for server to start
    print("Waiting for ComfyUI to start...")
    time.sleep(5)
    
    # Check if process is still running
    if process.poll() is not None:
        stdout, stderr = process.communicate()
        print(f"ComfyUI failed to start!")
        print(f"STDOUT: {stdout.decode()}")
        print(f"STDERR: {stderr.decode()}")
        return None
    
    print("✅ ComfyUI server started on port 8123")
    return process

def start_ngrok():
    """Start Ngrok tunnel"""
    try:
        import pyngrok
        
        # Get auth token from environment
        auth_token = os.environ.get("NGROK_AUTH_TOKEN")
        if not auth_token:
            print("⚠️  NGROK_AUTH_TOKEN not set in environment")
            print("   Set it with: export NGROK_AUTH_TOKEN='your-token'")
            return None
        
        # Start Ngrok tunnel
        ngrok = pyngrok.Ngrok(auth_token=auth_token)
        tunnel = ngrok.connect(addr="8123", proto="https")
        
        print(f"✅ Ngrok tunnel active:")
        print(f"   URL: {tunnel.public_url}")
        print(f"   Forwarding: 8123 -> https://{tunnel.public_url}")
        
        return tunnel
        
    except ImportError:
        print("⚠️  pyngrok not installed")
        print("   Install with: pip install pyngrok")
        return None
    except Exception as e:
        print(f"❌ Ngrok failed: {e}")
        return None

if __name__ == "__main__":
    print("=" * 60)
    print("AI Images Generator - Colab Startup")
    print("=" * 60 + "\n")
    
    # Start ComfyUI
    comfyui_process = start_comfyui()
    if not comfyui_process:
        print("❌ Failed to start ComfyUI")
        sys.exit(1)
    
    # Start Ngrok
    tunnel = start_ngrok()
    
    print("\n" + "=" * 60)
    print("Setup complete!")
    print(f"ComfyUI: http://localhost:8123")
    if tunnel:
        print(f"Ngrok HTTPS: {tunnel.public_url}")
    print("=" * 60)