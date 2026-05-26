#!/usr/bin/env python3
"""
@file fix-anatomy-descendants.py
@description Fix descendant node references in component anatomy JSON files
@category scripts
"""

import json
import os
from pathlib import Path
from typing import Any, Dict

# Component descendants mapping
# For Button, we know it has prefix and suffix that need to be enabled
COMPONENT_DESCENDANTS: Dict[str, Dict[str, Dict[str, bool]]] = {
    "Button": {
        "prefix": {"enabled": True},
        "suffix": {"enabled": True}
    }
}


def fix_anatomy_file(file_path: Path) -> bool:
    """
    Fix a single anatomy JSON file by converting ID-based descendants to name-based.

    Args:
        file_path: Path to the anatomy JSON file

    Returns:
        True if the file was modified, False otherwise
    """
    # Read the file
    with open(file_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Get component name from filename
    component_name = file_path.stem  # e.g., "Button" from "Button.json"

    # Check if this component has descendants
    if 'component' not in data or 'descendants' not in data['component']:
        print(f"  ✓ {component_name}: No descendants to fix")
        return False

    descendants = data['component']['descendants']

    # Check if descendants use ID-based keys (short alphanumeric strings like "6eX5j")
    # ID-based keys are typically 5 chars, name-based are longer (e.g., "prefix", "suffix")
    has_id_keys = any(len(key) <= 6 and key.isalnum() for key in descendants.keys())

    if not has_id_keys:
        print(f"  ✓ {component_name}: Already uses name-based descendants")
        return False

    # Get the correct name-based descendants for this component
    if component_name not in COMPONENT_DESCENDANTS:
        print(f"  ⚠ {component_name}: Has ID-based descendants but no mapping defined")
        print(f"    Current descendants: {list(descendants.keys())}")
        return False

    # Replace with name-based descendants
    old_descendants = descendants.copy()
    data['component']['descendants'] = COMPONENT_DESCENDANTS[component_name]

    # Write the fixed file
    with open(file_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write('\n')  # Add trailing newline

    print(f"  ✓ {component_name}: Fixed descendants")
    print(f"    Old (ID-based): {list(old_descendants.keys())}")
    print(f"    New (name-based): {list(data['component']['descendants'].keys())}")

    return True


def main():
    """Main entry point."""
    # Get the anatomy directory
    script_dir = Path(__file__).parent
    project_dir = script_dir.parent
    anatomy_dir = project_dir / 'Library' / 'Anatomy'

    if not anatomy_dir.exists():
        print(f"Error: Anatomy directory not found at {anatomy_dir}")
        return 1

    print(f"Scanning anatomy files in: {anatomy_dir}\n")

    # Process all JSON files
    json_files = sorted(anatomy_dir.glob('*.json'))
    modified_count = 0

    for file_path in json_files:
        if file_path.name == 'index.json':
            continue  # Skip index file

        if fix_anatomy_file(file_path):
            modified_count += 1

    print(f"\n✓ Done! Modified {modified_count} file(s)")
    return 0


if __name__ == '__main__':
    exit(main())
