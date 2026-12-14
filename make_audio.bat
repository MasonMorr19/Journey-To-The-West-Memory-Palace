@echo off
REM Record the palace's Chinese sounds (Microsoft neural voices, free). Needs internet while it runs.
REM Other voices:  make_audio.bat --voice yunxi   (male)   or   --voice hsiaochen   (Taiwan)   or   --voice all
cd /d "%~dp0"
set PY=python
where py >nul 2>&1 && set PY=py
%PY% -m pip install --quiet edge-tts
%PY% tools\make_audio.py %*
echo.
echo Finished. Open web\index.html and press any speaker button.
pause
