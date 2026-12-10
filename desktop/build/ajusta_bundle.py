"""Limpa o .app gerado: tira permissões que o aplicativo não usa e idiomas que ele não tem."""
import glob, os, plistlib, shutil, sys

app = sys.argv[1]
plist = os.path.join(app, 'Contents', 'Info.plist')
with open(plist, 'rb') as f:
    info = plistlib.load(f)
# O aplicativo não usa câmera, microfone, Bluetooth nem rede.
for chave in ['NSCameraUsageDescription', 'NSMicrophoneUsageDescription', 'NSBluetoothAlwaysUsageDescription',
              'NSBluetoothPeripheralUsageDescription', 'NSAudioCaptureUsageDescription', 'NSAppTransportSecurity']:
    info.pop(chave, None)
info['CFBundleDevelopmentRegion'] = 'pt_BR'
with open(plist, 'wb') as f:
    plistlib.dump(info, f)

manter = {'en.lproj', 'pt_BR.lproj', 'pt_PT.lproj', 'es.lproj', 'es_419.lproj'}
removidos = 0
for pasta in glob.glob(os.path.join(app, 'Contents', '**', '*.lproj'), recursive=True):
    if os.path.basename(pasta) not in manter and os.path.isdir(pasta) and not os.path.islink(pasta):
        shutil.rmtree(pasta)
        removidos += 1
print(f'bundle ajustado ({removidos} pastas de idioma removidas)')
