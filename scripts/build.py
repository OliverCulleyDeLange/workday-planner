#!/usr/bin/env python3
"""Build the standalone planner using only the Python standard library."""

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src"
template = (SOURCE / "template.html").read_text()
app = (SOURCE / "app.js").read_text()
projections = (SOURCE / "projections.js").read_text()
preset = json.loads((SOURCE / "product-engineer-preset.json").read_text())
preset_json = json.dumps(preset, ensure_ascii=True, separators=(",", ":"))
for character, escaped in [("<", "\\u003c"), (">", "\\u003e"), ("&", "\\u0026")]:
    preset_json = preset_json.replace(character, escaped)

if template.count("<!-- WORKDAY_SCRIPT -->") != 1:
    raise ValueError("Expected one script placeholder in template.html")
if app.count("'use strict';") != 1 or app.count("\ninitialize();") != 1:
    raise ValueError("Expected one strict-mode directive and initialization call")

app = app.replace(
    "'use strict';",
    "'use strict';\nconst PRODUCT_ENGINEER_DEFAULT=" + preset_json + ";",
    1,
)
app = app.replace("\ninitialize();", "\n" + projections + "\ninitialize();", 1)
output = template.replace("<!-- WORKDAY_SCRIPT -->", "<script>\n" + app + "\n</script>")
(ROOT / "index.html").write_text(output)
print("Built index.html")
