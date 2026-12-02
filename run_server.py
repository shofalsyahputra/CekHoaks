import os
import sys
import threading
import webbrowser

# Entry point cepat untuk menjalankan server backend dan aplikasi mobile web
if __name__ == "__main__":
    current_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(current_dir, "backend")
    sys.path.insert(0, backend_dir)
    
    from api.server import run_server
    env_port = os.environ.get("PORT")
    port = int(sys.argv[1]) if len(sys.argv) > 1 else (int(env_port) if env_port else 8080)

    # Buka browser otomatis hanya saat dijalankan secara lokal (bukan di server cloud)
    is_cloud = bool(env_port or os.environ.get("RENDER") or os.environ.get("RAILWAY_ENVIRONMENT"))
    if not is_cloud:
        threading.Timer(1.2, lambda: webbrowser.open(f"http://localhost:{port}")).start()

    run_server(port)

