#!/usr/bin/env python3
"""
@file extract-anatomy.py
@description Extract anatomy data from MCP batch_get result and create Library/Anatomy JSON files
@category scripts
"""

import json
import os
from pathlib import Path
from typing import List, Dict, Any, Optional

# Map ref IDs to component names
REF_MAP = {
    "CjDJU": "Button", "w5o7O": "ToggleButton", "KXbfn": "SplitButton",
    "PsxPd": "TextInput", "1hsHG": "TextArea", "BLg84": "Checkbox",
    "k4HDN": "RadioGroup", "5HjJJ": "Select", "zo5xy": "Combobox",
    "wEhQW": "DatePicker", "pbazQ": "FileUpload", "keDG7": "Slider",
    "ivqos": "Switch", "84v2Q": "Tabs", "O5idV": "Breadcrumb",
    "rGN9B": "Accordion", "foKWF": "Pagination", "kofB9": "Stepper",
    "jtt6y": "Menu", "7A0qG": "Drawer", "QkkRt": "Dialog",
    "oWAiJ": "Popover", "QJAb0": "Tooltip", "1NNNQ": "Toast",
    "SiWBB": "Alert", "9fi7o": "ProgressBar", "TpdJX": "Skeleton",
    "IUJjI": "Spinner", "w3Asr": "Avatar", "eg6B9": "Badge",
    "f28Rx": "Card", "tOcoj": "Tag", "4LG6s": "Divider",
    "EfC5T": "Table", "fetmx": "NumberInput", "QTMGW": "PasswordInput",
    "8LPvA": "PinInput", "HhX0t": "Rating", "mGdKW": "IconButton",
    "yPvCA": "Link", "qBdPY": "Box", "wETyq": "Flex",
    "uag2p": "Grid", "4dl8a": "Container", "ev4iN": "EmptyState",
    "4RgYi": "List", "jcfOT": "Appbar", "gx3hu": "Sidebar",
    "VDAKD": "Carousel", "K8vdF": "TreeView"
}

# Skip these anatomy frames (schematic anatomies)
SKIP_ANATOMY_NAMES = ["Color Anatomy", "Typography Anatomy", "Icon Anatomy"]


def parse_source_file(file_path: str) -> List[Dict[str, Any]]:
    """
    Parse the MCP batch_get result file.
    Structure: [{"type": "text", "text": "[{...JSON array of anatomy frames...}]"}]
    """
    with open(file_path, 'r') as f:
        outer_data = json.load(f)

    # Get the first element's "text" field
    if not outer_data or len(outer_data) == 0:
        raise ValueError("Empty outer array")

    text_content = outer_data[0].get("text", "")
    if not text_content:
        raise ValueError("No text content found")

    # Parse the text content as JSON
    anatomy_frames = json.loads(text_content)
    return anatomy_frames


def is_component_anatomy(frame: Dict[str, Any]) -> bool:
    """
    Check if a frame is a COMPONENT anatomy (not schematic anatomy).
    Indicators:
    - layout: "none"
    - name: "anatomy-diagram" (NOT "Color Anatomy", etc.)
    - Has children that include at least one ref node
    """
    if frame.get("layout") != "none":
        return False

    name = frame.get("name", "")

    # Skip schematic anatomies by checking if name is in SKIP list
    for skip_name in SKIP_ANATOMY_NAMES:
        if skip_name in name:
            return False

    # Check if name contains "anatomy-diagram"
    if "anatomy-diagram" not in name.lower():
        return False

    # Check for at least one ref child
    children = frame.get("children", [])
    has_ref = any(child.get("type") == "ref" for child in children)

    return has_ref


def extract_component_data(frame: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """
    Extract component anatomy data from a frame.
    """
    children = frame.get("children", [])

    # Find the ref child (component instance)
    ref_node = None
    for child in children:
        if child.get("type") == "ref":
            ref_node = child
            break

    if not ref_node:
        return None

    # Get component name from ref ID
    ref_id = ref_node.get("ref")
    component_name = REF_MAP.get(ref_id)

    if not component_name:
        print(f"Warning: Unknown ref ID {ref_id}, skipping")
        return None

    # Extract diagram height
    diagram_height = frame.get("height")

    # Extract component data
    component_data = {
        "x": ref_node.get("x"),
        "y": ref_node.get("y"),
        "width": extract_numeric_value(ref_node.get("width")),
        "height": extract_numeric_value(ref_node.get("height")),
    }

    # Add descendants if present
    if "descendants" in ref_node:
        component_data["descendants"] = ref_node["descendants"]

    # Extract annotations
    annotations = extract_annotations(children)

    # Determine primitive ref (component name + variant)
    # For now, use "ComponentName/Default" - we can refine this later
    primitive_ref = f"{component_name}/Default"

    return {
        "componentName": component_name,
        "primitiveRef": primitive_ref,
        "diagramHeight": diagram_height,
        "component": component_data,
        "annotations": annotations
    }


def extract_numeric_value(value: Any) -> Optional[float]:
    """
    Extract numeric value from a property, or return None.
    Handles strings like "fit_content" by returning None.
    """
    if value is None:
        return None

    if isinstance(value, (int, float)):
        return value

    # If it's a string, try to parse as number
    if isinstance(value, str):
        try:
            return float(value)
        except ValueError:
            return None

    return None


def extract_annotations(children: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Extract annotations from children.
    Match text labels with their corresponding rectangle lines.
    """
    annotations = []

    # Separate text labels and rectangle lines
    text_nodes = []
    rect_nodes = []

    for child in children:
        if child.get("type") == "text":
            # Skip if this is part of the component itself
            if "label-" in child.get("name", "") or "anno" in child.get("name", "").lower():
                text_nodes.append(child)
        elif child.get("type") == "rectangle":
            # Check if it's an annotation line (has fill: "$outline" or similar naming)
            fill = child.get("fill", "")
            name = child.get("name", "")
            if "$outline" in fill or "line" in name.lower():
                rect_nodes.append(child)

    # Match text labels with rectangle lines
    # Simple approach: pair them in order or by proximity
    for i, text_node in enumerate(text_nodes):
        label = text_node.get("content", "")
        label_pos = {
            "x": text_node.get("x"),
            "y": text_node.get("y")
        }

        # Find closest rectangle line
        closest_rect = find_closest_rect(text_node, rect_nodes)

        annotation = {
            "label": label,
            "labelPos": label_pos
        }

        if closest_rect:
            annotation["line"] = {
                "x": closest_rect.get("x"),
                "y": closest_rect.get("y"),
                "width": closest_rect.get("width"),
                "height": closest_rect.get("height")
            }

        annotations.append(annotation)

    return annotations


def find_closest_rect(text_node: Dict[str, Any], rect_nodes: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """
    Find the closest rectangle to a text node.
    """
    if not rect_nodes:
        return None

    text_x = text_node.get("x", 0)
    text_y = text_node.get("y", 0)

    min_distance = float('inf')
    closest_rect = None

    for rect in rect_nodes:
        rect_x = rect.get("x", 0)
        rect_y = rect.get("y", 0)

        # Calculate distance
        distance = ((text_x - rect_x) ** 2 + (text_y - rect_y) ** 2) ** 0.5

        if distance < min_distance:
            min_distance = distance
            closest_rect = rect

    return closest_rect


def main():
    # Paths
    source_file = "/Users/yamacozkan/.claude/projects/-Users-yamacozkan-Desktop-Kraftreich-Tools/5214525d-1c4b-425e-8e54-50c1a7302f6d/tool-results/toolu_012k6SWyDSkJtmgMBjhQntGe.json"
    output_dir = "/Users/yamacozkan/Desktop/Kraftreich/Tools/Schwarzgewalt/Library/Anatomy"

    # Create output directory
    Path(output_dir).mkdir(parents=True, exist_ok=True)

    # Parse source file
    print("Parsing source file...")
    anatomy_frames = parse_source_file(source_file)
    print(f"Found {len(anatomy_frames)} total frames")

    # Extract component anatomies
    component_anatomies = []
    for frame in anatomy_frames:
        if is_component_anatomy(frame):
            anatomy_data = extract_component_data(frame)
            if anatomy_data:
                component_anatomies.append(anatomy_data)
                print(f"Extracted anatomy for {anatomy_data['componentName']}")

    print(f"\nExtracted {len(component_anatomies)} component anatomies")

    # Write individual component files
    for anatomy in component_anatomies:
        component_name = anatomy["componentName"]
        output_file = os.path.join(output_dir, f"{component_name}.json")

        with open(output_file, 'w') as f:
            json.dump(anatomy, f, indent=2)

        print(f"Wrote {output_file}")

    # Create index.json
    index_data = {
        "components": [anatomy["componentName"] for anatomy in component_anatomies],
        "count": len(component_anatomies)
    }

    index_file = os.path.join(output_dir, "index.json")
    with open(index_file, 'w') as f:
        json.dump(index_data, f, indent=2)

    print(f"\nWrote index: {index_file}")
    print(f"Total components: {index_data['count']}")


if __name__ == "__main__":
    main()
