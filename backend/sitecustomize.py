"""
Development site customization for Stock Price Predictor Backend.
Ensures Uvicorn and WatchFiles monitor only 'app/' and ignore 'venv/',
preventing infinite reload loops caused by Keras and OneDrive filesystem events.
"""

import os
import sys
from pathlib import Path

# Configure environment defaults for Uvicorn
backend_dir = Path(__file__).resolve().parent
app_dir = backend_dir / "app"

if app_dir.is_dir():
    # Set default reload directory to app if not provided
    if "UVICORN_RELOAD_DIR" not in os.environ and "UVICORN_RELOAD_DIRS" not in os.environ:
        os.environ["UVICORN_RELOAD_DIRS"] = str(app_dir)
        os.environ["UVICORN_RELOAD_DIR"] = str(app_dir)

# Ensure venv is excluded from Uvicorn reload watcher
existing_excludes = os.environ.get("UVICORN_RELOAD_EXCLUDES", "")
venv_excludes = "venv,venv/*,.venv,.venv/*,*/site-packages/*"
if not existing_excludes:
    os.environ["UVICORN_RELOAD_EXCLUDES"] = venv_excludes
elif "venv" not in existing_excludes:
    os.environ["UVICORN_RELOAD_EXCLUDES"] = f"{existing_excludes},{venv_excludes}"

# Hook into uvicorn watchfiles supervisor if loaded
try:
    import uvicorn.supervisors.watchfilesreload as wfr

    _original_file_filter_call = wfr.FileFilter.__call__

    def _safe_file_filter_call(self, path: Path) -> bool:
        path_str = str(path).lower()
        if any(part in ("venv", ".venv", "site-packages", "__pycache__") for part in path.parts):
            return False
        if "site-packages" in path_str:
            return False
        return _original_file_filter_call(self, path)

    wfr.FileFilter.__call__ = _safe_file_filter_call
except Exception:
    pass
