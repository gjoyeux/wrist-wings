"""Static checks, not a substitute for Xcode or Swift compilation."""
from pathlib import Path
import re, json, plistlib
from xml.etree import ElementTree as ET
root=Path(__file__).resolve().parents[1]
pbx=(root/'WristWings.xcodeproj/project.pbxproj').read_text()
definitions=re.findall(r'^\s*([A-F0-9]{24}) = \{isa\s*=',pbx,re.M)
references=set(re.findall(r'\b[A-F0-9]{24}\b',pbx))
assert len(definitions)==len(set(definitions))
assert references == set(definitions), references-set(definitions)
for f in root.glob('App/*.swift'):
    assert f'path = {f.name};' in pbx
assert 'SUPPORTED_PLATFORMS = "watchos watchsimulator"' in pbx
assert 'TARGETED_DEVICE_FAMILY = 4' in pbx
assert 'INFOPLIST_FILE = App/Info.plist' in pbx
info=plistlib.loads((root/'App/Info.plist').read_bytes())
assert info['WKApplication'] is True and info['WKWatchOnly'] is True
scheme=ET.parse(root/'WristWings.xcodeproj/xcshareddata/xcschemes/WristWings.xcscheme')
assert all(ref.attrib['BlueprintIdentifier'] in definitions for ref in scheme.findall('.//BuildableReference'))
icon=root/'App/Assets.xcassets/AppIcon.appiconset'
data=json.loads((icon/'Contents.json').read_text())
assert all((icon/item['filename']).exists() for item in data['images'])
print('Project structure, references, metadata and scheme: OK.')
