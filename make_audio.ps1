# Record the palace's Chinese sounds with Google's Chinese voice (needs internet while it runs),
# then rebuild the phone copy so it carries the clips too. Same steps as make_audio.bat.
# Other voices:  .\make_audio.ps1 --voice google-cn   (or xiaoxiao / yunxi / hsiaochen / all)
Set-Location $PSScriptRoot
$py = if (Get-Command py -ErrorAction SilentlyContinue) { 'py' } else { 'python' }
& $py -m pip install --quiet gTTS edge-tts
& $py tools\make_audio.py @args
& $py tools\build_single.py
Write-Host 'Finished. Open run_palace.bat (or run_palace.ps1) and press any speaker button.'
