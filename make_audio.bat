@echo off
REM Record the palace's Chinese sounds with Google's Chinese voice (free). Needs internet while it runs.
REM Other voices:  --voice google-cn (Google, mainland)  --voice xiaoxiao / yunxi / hsiaochen (Microsoft)  --voice all
cd /d "%~dp0"
set PY=python
where py >nul 2>&1 && set PY=py
%PY% -m pip install --quiet gTTS edge-tts
%PY% tools\make_audio.py %*
%PY% tools\build_single.py
echo.
echo Finished. Open run_palace.bat and press any speaker button.
pause
