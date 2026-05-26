#!/usr/bin/env python3
"""
@file fix-anatomy-positions.py
@description Fix position data in component anatomy JSON files
@category scripts
"""
import json
import os

ANATOMY_DIR = os.path.join(os.path.dirname(__file__), '..', 'Library', 'Anatomy')

# Reference positions extracted from Design System Template.pen
# Format: componentName -> { component: {x,y,w,h}, annotations: [{label, labelPos:{x,y}, line:{x,y,w,h}}] }
REFERENCE = {
    "Button": {
        "component": {"x": 606, "y": 130, "width": None, "height": None},
        "annotations": [
            {"label": "Prefix (Icon)", "labelPos": {"x": 580, "y": 18}, "line": {"x": 622, "y": 38, "width": 1, "height": 92}},
            {"label": "Label", "labelPos": {"x": 640, "y": 56}, "line": {"x": 646, "y": 76, "width": 1, "height": 54}},
            {"label": "Suffix (Icon)", "labelPos": {"x": 660, "y": 18}, "line": {"x": 697, "y": 38, "width": 1, "height": 92}},
            {"label": "Container", "labelPos": {"x": 634, "y": 190}, "line": {"x": 646, "y": 170, "width": 1, "height": 20}},
        ]
    },
    "ToggleButton": {
        "component": {"x": 608, "y": 130, "width": 120, "height": 40},
        "annotations": [
            {"label": "Icon (optional)", "labelPos": {"x": 605, "y": 0}, "line": {"x": 642, "y": 20, "width": 1, "height": 110}},
            {"label": "Label", "labelPos": {"x": 670, "y": 33}, "line": {"x": 680, "y": 50, "width": 1, "height": 80}},
            {"label": "Container", "labelPos": {"x": 639, "y": 243}, "line": {"x": 668, "y": 170, "width": 1, "height": 76}},
        ]
    },
    "SplitButton": {
        "component": {"x": 598, "y": 130, "width": 140, "height": 40},
        "annotations": [
            {"label": "Main Action", "labelPos": {"x": 605, "y": 14}, "line": {"x": 634, "y": 31, "width": 1, "height": 99}},
            {"label": "Separator", "labelPos": {"x": 642, "y": 240}, "line": {"x": 671, "y": 170, "width": 1, "height": 66}},
            {"label": "Dropdown Trigger", "labelPos": {"x": 670, "y": 43}, "line": {"x": 688, "y": 61, "width": 1, "height": 69}},
        ]
    },
    "TextInput": {
        "component": {"x": 528, "y": 120, "width": 280, "height": None},
        "annotations": [
            {"label": "Label", "labelPos": {"x": 528, "y": 16}, "line": {"x": 544, "y": 34, "width": 1, "height": 86}},
            {"label": "Prefix (optional)", "labelPos": {"x": 340, "y": 155}, "line": {"x": 433, "y": 164, "width": 95, "height": 1}},
            {"label": "Input Field", "labelPos": {"x": 560, "y": 40}, "line": {"x": 578, "y": 58, "width": 1, "height": 86}},
            {"label": "Suffix (optional)", "labelPos": {"x": 830, "y": 155}, "line": {"x": 808, "y": 164, "width": 22, "height": 1}},
            {"label": "Wrapper", "labelPos": {"x": 643, "y": 228}, "line": {"x": 668, "y": 186, "width": 1, "height": 45}},
            {"label": "Help Text", "labelPos": {"x": 560, "y": 290}, "line": {"x": 581, "y": 206, "width": 1, "height": 80}},
        ]
    },
    "TextArea": {
        "component": {"x": 528, "y": 80, "width": 280, "height": None},
        "annotations": [
            {"label": "Label", "labelPos": {"x": 530, "y": 12}, "line": {"x": 544, "y": 31, "width": 1, "height": 49}},
            {"label": "Wrapper", "labelPos": {"x": 680, "y": 228}, "line": {"x": 701, "y": 206, "width": 1, "height": 25}},
            {"label": "Input Area", "labelPos": {"x": 650, "y": 38}, "line": {"x": 668, "y": 56, "width": 1, "height": 48}},
            {"label": "Help Text", "labelPos": {"x": 520, "y": 270}, "line": {"x": 548, "y": 226, "width": 1, "height": 45}},
        ]
    },
    "Checkbox": {
        "component": {"x": 606, "y": 140, "width": None, "height": None},
        "annotations": [
            {"label": "Checkbox", "labelPos": {"x": 590, "y": 13}, "line": {"x": 615, "y": 31, "width": 1, "height": 110}},
            {"label": "Container", "labelPos": {"x": 620, "y": 230}, "line": {"x": 648, "y": 161, "width": 1, "height": 65}},
            {"label": "Label", "labelPos": {"x": 670, "y": 40}, "line": {"x": 681, "y": 58, "width": 1, "height": 82}},
        ]
    },
    "RadioGroup": {
        "component": {"x": 613, "y": 100, "width": None, "height": None},
        "annotations": [
            {"label": "Group Label", "labelPos": {"x": 630, "y": 15}, "line": {"x": 668, "y": 31, "width": 1, "height": 69}},
            {"label": "Radio Circle", "labelPos": {"x": 440, "y": 133}, "line": {"x": 520, "y": 142, "width": 93, "height": 1}},
            {"label": "Container", "labelPos": {"x": 584, "y": 262}, "line": {"x": 618, "y": 224, "width": 1, "height": 38}},
            {"label": "Option Label", "labelPos": {"x": 768, "y": 143}, "line": {"x": 730, "y": 152, "width": 30, "height": 1}},
            {"label": "Radio Item", "labelPos": {"x": 650, "y": 280}, "line": {"x": 688, "y": 219, "width": 1, "height": 57}},
        ]
    },
    "Select": {
        "component": {"x": 548, "y": 130, "width": 240, "height": 40},
        "annotations": [
            {"label": "Value Display", "labelPos": {"x": 610, "y": 15}, "line": {"x": 656, "y": 31, "width": 1, "height": 99}},
            {"label": "Dropdown Icon", "labelPos": {"x": 720, "y": 42}, "line": {"x": 768, "y": 58, "width": 1, "height": 72}},
            {"label": "Container", "labelPos": {"x": 639, "y": 240}, "line": {"x": 668, "y": 170, "width": 1, "height": 66}},
        ]
    },
    "Combobox": {
        "component": {"x": 528, "y": 110, "width": 280, "height": None},
        "annotations": [
            {"label": "Label", "labelPos": {"x": 530, "y": 12}, "line": {"x": 544, "y": 31, "width": 1, "height": 79}},
            {"label": "Search Input", "labelPos": {"x": 627, "y": 34}, "line": {"x": 656, "y": 58, "width": 1, "height": 76}},
            {"label": "Dropdown Icon", "labelPos": {"x": 830, "y": 145}, "line": {"x": 808, "y": 154, "width": 22, "height": 1}},
            {"label": "Wrapper", "labelPos": {"x": 640, "y": 240}, "line": {"x": 668, "y": 174, "width": 1, "height": 62}},
        ]
    },
    "DatePicker": {
        "component": {"x": 548, "y": 130, "width": 240, "height": 40},
        "annotations": [
            {"label": "Calendar Icon", "labelPos": {"x": 400, "y": 141}, "line": {"x": 481, "y": 150, "width": 67, "height": 1}},
            {"label": "Date Value", "labelPos": {"x": 548, "y": 106}, "line": {"x": 668, "y": 170, "width": 1, "height": 61}},
            {"label": "Dropdown Icon", "labelPos": {"x": 830, "y": 141}, "line": {"x": 808, "y": 150, "width": 22, "height": 1}},
            {"label": "Container", "labelPos": {"x": 640, "y": 260}, "line": {"x": 668, "y": 170, "width": 1, "height": 86}},
        ]
    },
    "FileUpload": {
        "component": {"x": 508, "y": 100, "width": 320, "height": None},
        "annotations": [
            {"label": "Upload Icon", "labelPos": {"x": 620, "y": 13}, "line": {"x": 648, "y": 31, "width": 1, "height": 69}},
            {"label": "Main Label", "labelPos": {"x": 660, "y": 42}, "line": {"x": 668, "y": 58, "width": 1, "height": 42}},
            {"label": "Hint Text", "labelPos": {"x": 590, "y": 297}, "line": {"x": 620, "y": 242, "width": 1, "height": 54}},
            {"label": "Drop Zone", "labelPos": {"x": 640, "y": 321}, "line": {"x": 668, "y": 242, "width": 1, "height": 79}},
        ]
    },
    "Slider": {
        "component": {"x": 548, "y": 130, "width": 240, "height": None},
        "annotations": [
            {"label": "Label", "labelPos": {"x": 550, "y": 15}, "line": {"x": 564, "y": 31, "width": 1, "height": 99}},
            {"label": "Track", "labelPos": {"x": 656, "y": 42}, "line": {"x": 668, "y": 58, "width": 1, "height": 100}},
            {"label": "Fill", "labelPos": {"x": 600, "y": 219}, "line": {"x": 608, "y": 164, "width": 1, "height": 57}},
            {"label": "Thumb", "labelPos": {"x": 660, "y": 218}, "line": {"x": 677, "y": 164, "width": 1, "height": 57}},
        ]
    },
    "Switch": {
        "component": {"x": 603, "y": 138, "width": None, "height": None},
        "annotations": [
            {"label": "Track", "labelPos": {"x": 611, "y": 18}, "line": {"x": 628, "y": 38, "width": 1, "height": 100}},
            {"label": "Thumb", "labelPos": {"x": 587, "y": 183}, "line": {"x": 615, "y": 165, "width": 1, "height": 18}},
            {"label": "Label", "labelPos": {"x": 672, "y": 38}, "line": {"x": 688, "y": 58, "width": 1, "height": 80}},
        ]
    },
    "Tabs": {
        "component": {"x": 548, "y": 130, "width": None, "height": None},
        "annotations": [
            {"label": "Active Tab", "labelPos": {"x": 580, "y": 18}, "line": {"x": 618, "y": 38, "width": 1, "height": 92}},
            {"label": "Inactive Tab", "labelPos": {"x": 670, "y": 38}, "line": {"x": 708, "y": 58, "width": 1, "height": 72}},
            {"label": "Tab List", "labelPos": {"x": 640, "y": 230}, "line": {"x": 668, "y": 173, "width": 1, "height": 56}},
        ]
    },
    "Breadcrumb": {
        "component": {"x": 585, "y": 140, "width": None, "height": None},
        "annotations": [
            {"label": "Crumb Item", "labelPos": {"x": 570, "y": 17}, "line": {"x": 608, "y": 37, "width": 1, "height": 102}},
            {"label": "Separator", "labelPos": {"x": 677, "y": 38}, "line": {"x": 705, "y": 58, "width": 1, "height": 82}},
            {"label": "Current Page", "labelPos": {"x": 620, "y": 220}, "line": {"x": 668, "y": 165, "width": 1, "height": 55}},
        ]
    },
    "Accordion": {
        "component": {"x": 468, "y": 80, "width": 400, "height": None},
        "annotations": [
            {"label": "Header", "labelPos": {"x": 510, "y": 7}, "line": {"x": 530, "y": 26, "width": 1, "height": 54}},
            {"label": "Expand Icon", "labelPos": {"x": 893, "y": 96}, "line": {"x": 868, "y": 105, "width": 22, "height": 1}},
            {"label": "Content Body", "labelPos": {"x": 330, "y": 140}, "line": {"x": 420, "y": 149, "width": 48, "height": 1}},
            {"label": "Divider", "labelPos": {"x": 893, "y": 162}, "line": {"x": 868, "y": 171, "width": 22, "height": 1}},
            {"label": "Container", "labelPos": {"x": 630, "y": 280}, "line": {"x": 668, "y": 224, "width": 1, "height": 52}},
        ]
    },
    "Pagination": {
        "component": {"x": 570, "y": 132, "width": None, "height": None},
        "annotations": [
            {"label": "Previous Button", "labelPos": {"x": 550, "y": 18}, "line": {"x": 588, "y": 38, "width": 1, "height": 94}},
            {"label": "Active Page", "labelPos": {"x": 600, "y": 58}, "line": {"x": 628, "y": 76, "width": 1, "height": 55}},
            {"label": "Page Number", "labelPos": {"x": 570, "y": 200}, "line": {"x": 618, "y": 178, "width": 1, "height": 22}},
            {"label": "Next Button", "labelPos": {"x": 710, "y": 192}, "line": {"x": 748, "y": 170, "width": 1, "height": 22}},
        ]
    },
    "Stepper": {
        "component": {"x": 485, "y": 136, "width": None, "height": None},
        "annotations": [
            {"label": "Step Circle", "labelPos": {"x": 470, "y": 18}, "line": {"x": 498, "y": 38, "width": 1, "height": 98}},
            {"label": "Step Label", "labelPos": {"x": 510, "y": 44}, "line": {"x": 538, "y": 64, "width": 1, "height": 78}},
            {"label": "Connector Line", "labelPos": {"x": 560, "y": 240}, "line": {"x": 598, "y": 164, "width": 1, "height": 72}},
            {"label": "Inactive Step", "labelPos": {"x": 753, "y": 240}, "line": {"x": 791, "y": 164, "width": 1, "height": 72}},
        ]
    },
    "Menu": {
        "component": {"x": 558, "y": 100, "width": 220, "height": None},
        "annotations": [
            {"label": "Menu Item", "labelPos": {"x": 573, "y": 15}, "line": {"x": 608, "y": 31, "width": 1, "height": 69}},
            {"label": "Item Icon", "labelPos": {"x": 530, "y": 39}, "line": {"x": 578, "y": 58, "width": 1, "height": 42}},
            {"label": "Divider", "labelPos": {"x": 350, "y": 167}, "line": {"x": 392, "y": 176, "width": 166, "height": 1}},
            {"label": "Danger Item", "labelPos": {"x": 810, "y": 185}, "line": {"x": 778, "y": 194, "width": 32, "height": 1}},
            {"label": "Container", "labelPos": {"x": 630, "y": 280}, "line": {"x": 668, "y": 217, "width": 1, "height": 59}},
        ]
    },
    "Drawer": {
        "component": {"x": 508, "y": 60, "width": 320, "height": 420},
        "annotations": [
            {"label": "Header", "labelPos": {"x": 558, "y": 9}, "line": {"x": 578, "y": 26, "width": 1, "height": 34}},
            {"label": "Close Icon", "labelPos": {"x": 850, "y": 80}, "line": {"x": 828, "y": 89, "width": 22, "height": 1}},
            {"label": "Body Content", "labelPos": {"x": 350, "y": 260}, "line": {"x": 432, "y": 269, "width": 76, "height": 1}},
            {"label": "Footer Actions", "labelPos": {"x": 567, "y": 526}, "line": {"x": 608, "y": 480, "width": 1, "height": 46}},
            {"label": "Container", "labelPos": {"x": 680, "y": 550}, "line": {"x": 712, "y": 480, "width": 1, "height": 66}},
        ]
    },
    "Dialog": {
        "component": {"x": 458, "y": 100, "width": 420, "height": None},
        "annotations": [
            {"label": "Header", "labelPos": {"x": 500, "y": 10}, "line": {"x": 518, "y": 26, "width": 1, "height": 74}},
            {"label": "Close Icon", "labelPos": {"x": 900, "y": 122}, "line": {"x": 878, "y": 131, "width": 22, "height": 1}},
            {"label": "Body Content", "labelPos": {"x": 310, "y": 170}, "line": {"x": 392, "y": 179, "width": 66, "height": 1}},
            {"label": "Footer Actions", "labelPos": {"x": 516, "y": 320}, "line": {"x": 558, "y": 259, "width": 1, "height": 57}},
            {"label": "Container", "labelPos": {"x": 640, "y": 345}, "line": {"x": 668, "y": 259, "width": 1, "height": 82}},
        ]
    },
    "Popover": {
        "component": {"x": 528, "y": 110, "width": 280, "height": None},
        "annotations": [
            {"label": "Title", "labelPos": {"x": 567, "y": 18}, "line": {"x": 578, "y": 38, "width": 1, "height": 72}},
            {"label": "Description", "labelPos": {"x": 660, "y": 38}, "line": {"x": 688, "y": 58, "width": 1, "height": 52}},
            {"label": "Container", "labelPos": {"x": 624, "y": 240}, "line": {"x": 658, "y": 195, "width": 1, "height": 40}},
        ]
    },
    "Tooltip": {
        "component": {"x": 629, "y": 137, "width": None, "height": None},
        "annotations": [
            {"label": "Content Text", "labelPos": {"x": 620, "y": 72}, "line": {"x": 658, "y": 92, "width": 1, "height": 45}},
            {"label": "Container", "labelPos": {"x": 634, "y": 190}, "line": {"x": 668, "y": 163, "width": 1, "height": 27}},
        ]
    },
    "Toast": {
        "component": {"x": 488, "y": 113, "width": 360, "height": None},
        "annotations": [
            {"label": "Status Icon", "labelPos": {"x": 540, "y": 18}, "line": {"x": 568, "y": 38, "width": 1, "height": 75}},
            {"label": "Content Area", "labelPos": {"x": 660, "y": 38}, "line": {"x": 708, "y": 58, "width": 1, "height": 55}},
            {"label": "Close Button", "labelPos": {"x": 786, "y": 58}, "line": {"x": 824, "y": 78, "width": 1, "height": 35}},
        ]
    },
    "Alert": {
        "component": {"x": 468, "y": 124, "width": 400, "height": None},
        "annotations": [
            {"label": "Status Icon", "labelPos": {"x": 540, "y": 18}, "line": {"x": 568, "y": 38, "width": 1, "height": 86}},
            {"label": "Message Text", "labelPos": {"x": 660, "y": 38}, "line": {"x": 708, "y": 58, "width": 1, "height": 66}},
            {"label": "Close Button", "labelPos": {"x": 806, "y": 58}, "line": {"x": 844, "y": 78, "width": 1, "height": 46}},
        ]
    },
    "ProgressBar": {
        "component": {"x": 528, "y": 132, "width": 280, "height": None},
        "annotations": [
            {"label": "Label", "labelPos": {"x": 535, "y": 15}, "line": {"x": 550, "y": 31, "width": 1, "height": 101}},
            {"label": "Percentage", "labelPos": {"x": 762, "y": 42}, "line": {"x": 792, "y": 58, "width": 1, "height": 74}},
            {"label": "Track", "labelPos": {"x": 586, "y": 225}, "line": {"x": 600, "y": 168, "width": 1, "height": 58}},
            {"label": "Fill Bar", "labelPos": {"x": 730, "y": 230}, "line": {"x": 748, "y": 168, "width": 1, "height": 58}},
        ]
    },
    "Skeleton": {
        "component": {"x": 528, "y": 91, "width": 280, "height": None},
        "annotations": [
            {"label": "Avatar Placeholder", "labelPos": {"x": 500, "y": 10}, "line": {"x": 548, "y": 29, "width": 1, "height": 60}},
            {"label": "Text Lines", "labelPos": {"x": 680, "y": 42}, "line": {"x": 708, "y": 58, "width": 1, "height": 33}},
            {"label": "Container", "labelPos": {"x": 640, "y": 265}, "line": {"x": 668, "y": 209, "width": 1, "height": 52}},
        ]
    },
    "Spinner": {
        "component": {"x": 656, "y": 138, "width": 24, "height": 24},
        "annotations": [
            {"label": "Loading Icon", "labelPos": {"x": 630, "y": 18}, "line": {"x": 668, "y": 38, "width": 1, "height": 100}},
            {"label": "Container", "labelPos": {"x": 634, "y": 220}, "line": {"x": 668, "y": 179, "width": 1, "height": 40}},
        ]
    },
    "Avatar": {
        "component": {"x": 648, "y": 130, "width": 40, "height": 40},
        "annotations": [
            {"label": "Initials/Fallback", "labelPos": {"x": 620, "y": 18}, "line": {"x": 668, "y": 38, "width": 1, "height": 92}},
            {"label": "Circle Container", "labelPos": {"x": 621, "y": 193}, "line": {"x": 669, "y": 173, "width": 1, "height": 20}},
        ]
    },
    "Badge": {
        "component": {"x": 638, "y": 138, "width": None, "height": None},
        "annotations": [
            {"label": "Content Text", "labelPos": {"x": 620, "y": 18}, "line": {"x": 668, "y": 38, "width": 1, "height": 100}},
            {"label": "Container", "labelPos": {"x": 634, "y": 190}, "line": {"x": 668, "y": 162, "width": 1, "height": 28}},
        ]
    },
    "Card": {
        "component": {"x": 508, "y": 100, "width": 320, "height": None},
        "annotations": [
            {"label": "Header", "labelPos": {"x": 538, "y": 12}, "line": {"x": 558, "y": 28, "width": 1, "height": 72}},
            {"label": "Body Content", "labelPos": {"x": 340, "y": 165}, "line": {"x": 422, "y": 174, "width": 86, "height": 1}},
            {"label": "Footer Actions", "labelPos": {"x": 510, "y": 300}, "line": {"x": 558, "y": 241, "width": 1, "height": 55}},
            {"label": "Container", "labelPos": {"x": 640, "y": 326}, "line": {"x": 668, "y": 241, "width": 1, "height": 85}},
        ]
    },
    "Tag": {
        "component": {"x": 637, "y": 136, "width": None, "height": None},
        "annotations": [
            {"label": "Content Text", "labelPos": {"x": 610, "y": 15}, "line": {"x": 660, "y": 31, "width": 1, "height": 105}},
            {"label": "Close Icon", "labelPos": {"x": 669, "y": 66}, "line": {"x": 680, "y": 86, "width": 1, "height": 50}},
            {"label": "Container", "labelPos": {"x": 634, "y": 230}, "line": {"x": 668, "y": 164, "width": 1, "height": 62}},
        ]
    },
    "Divider": {
        "component": {"x": 518, "y": 149, "width": 300, "height": 1},
        "annotations": [
            {"label": "Divider Line", "labelPos": {"x": 660, "y": 18}, "line": {"x": 708, "y": 38, "width": 1, "height": 111}},
        ]
    },
    "Table": {
        "component": {"x": 428, "y": 90, "width": 480, "height": None},
        "annotations": [
            {"label": "Header Row", "labelPos": {"x": 510, "y": 18}, "line": {"x": 558, "y": 38, "width": 1, "height": 52}},
            {"label": "Table Cell", "labelPos": {"x": 730, "y": 20}, "line": {"x": 768, "y": 38, "width": 1, "height": 52}},
            {"label": "Row Divider", "labelPos": {"x": 305, "y": 169}, "line": {"x": 384, "y": 178, "width": 40, "height": 1}},
            {"label": "Data Row", "labelPos": {"x": 956, "y": 148}, "line": {"x": 910, "y": 158, "width": 40, "height": 1}},
            {"label": "Container", "labelPos": {"x": 610, "y": 250}, "line": {"x": 644, "y": 223, "width": 1, "height": 27}},
        ]
    },
    "NumberInput": {
        "component": {"x": 528, "y": 100, "width": 280, "height": None},
        "annotations": [
            {"label": "Label", "labelPos": {"x": 530, "y": 18}, "line": {"x": 548, "y": 38, "width": 1, "height": 62}},
            {"label": "Number Input", "labelPos": {"x": 389, "y": 133}, "line": {"x": 476, "y": 143, "width": 50, "height": 1}},
            {"label": "Stepper Buttons", "labelPos": {"x": 491, "y": 206}, "line": {"x": 559, "y": 192, "width": 1, "height": 14}},
            {"label": "Help Text", "labelPos": {"x": 594, "y": 254}, "line": {"x": 602, "y": 190, "width": 1, "height": 64}},
        ]
    },
    "PasswordInput": {
        "component": {"x": 528, "y": 100, "width": 280, "height": None},
        "annotations": [
            {"label": "Label", "labelPos": {"x": 530, "y": 22}, "line": {"x": 548, "y": 38, "width": 1, "height": 62}},
            {"label": "Masked Input", "labelPos": {"x": 570, "y": 58}, "line": {"x": 588, "y": 78, "width": 1, "height": 42}},
            {"label": "Visibility Toggle", "labelPos": {"x": 604, "y": 200}, "line": {"x": 618, "y": 186, "width": 1, "height": 14}},
            {"label": "Help Text", "labelPos": {"x": 532, "y": 240}, "line": {"x": 540, "y": 186, "width": 1, "height": 54}},
        ]
    },
    "PinInput": {
        "component": {"x": 576, "y": 107, "width": None, "height": None},
        "annotations": [
            {"label": "Label", "labelPos": {"x": 573, "y": 11}, "line": {"x": 588, "y": 31, "width": 1, "height": 76}},
            {"label": "Digit Box", "labelPos": {"x": 660, "y": 61}, "line": {"x": 688, "y": 78, "width": 1, "height": 49}},
            {"label": "Help Text", "labelPos": {"x": 570, "y": 220}, "line": {"x": 588, "y": 193, "width": 1, "height": 27}},
        ]
    },
    "Rating": {
        "component": {"x": 615, "y": 141, "width": None, "height": None},
        "annotations": [
            {"label": "Filled Star", "labelPos": {"x": 590, "y": 13}, "line": {"x": 620, "y": 31, "width": 1, "height": 110}},
            {"label": "Empty Star", "labelPos": {"x": 674, "y": 41}, "line": {"x": 700, "y": 58, "width": 1, "height": 83}},
            {"label": "Stars Container", "labelPos": {"x": 620, "y": 200}, "line": {"x": 668, "y": 169, "width": 1, "height": 31}},
        ]
    },
    "Link": {
        "component": {"x": 623, "y": 139, "width": None, "height": None},
        "annotations": [
            {"label": "Link Text", "labelPos": {"x": 630, "y": 18}, "line": {"x": 658, "y": 38, "width": 1, "height": 101}},
            {"label": "Icon (optional)", "labelPos": {"x": 658, "y": 190}, "line": {"x": 706, "y": 160, "width": 1, "height": 30}},
        ]
    },
    "IconButton": {
        "component": {"x": 648, "y": 130, "width": 40, "height": 40},
        "annotations": [
            {"label": "Icon", "labelPos": {"x": 660, "y": 18}, "line": {"x": 668, "y": 38, "width": 1, "height": 92}},
            {"label": "Button Container", "labelPos": {"x": 620, "y": 200}, "line": {"x": 668, "y": 180, "width": 1, "height": 20}},
        ]
    },
    "Box": {
        "component": {"x": 528, "y": 90, "width": None, "height": None},
        "annotations": [
            {"label": "padding", "labelPos": {"x": 610, "y": 18}, "line": {"x": 638, "y": 38, "width": 1, "height": 52}},
            {"label": "border", "labelPos": {"x": 560, "y": 220}, "line": {"x": 588, "y": 210, "width": 1, "height": 10}},
            {"label": "cornerRadius", "labelPos": {"x": 768, "y": 18}, "line": {"x": 806, "y": 38, "width": 1, "height": 52}},
        ]
    },
    "Flex": {
        "component": {"x": 528, "y": 90, "width": None, "height": None},
        "annotations": [
            {"label": "padding", "labelPos": {"x": 560, "y": 18}, "line": {"x": 588, "y": 38, "width": 1, "height": 52}},
            {"label": "border", "labelPos": {"x": 569, "y": 218}, "line": {"x": 588, "y": 210, "width": 1, "height": 10}},
            {"label": "cornerRadius", "labelPos": {"x": 767, "y": 18}, "line": {"x": 805, "y": 38, "width": 1, "height": 52}},
        ]
    },
    "Grid": {
        "component": {"x": 528, "y": 90, "width": None, "height": None},
        "annotations": [
            {"label": "padding", "labelPos": {"x": 560, "y": 18}, "line": {"x": 588, "y": 38, "width": 1, "height": 52}},
            {"label": "border", "labelPos": {"x": 570, "y": 220}, "line": {"x": 588, "y": 210, "width": 1, "height": 10}},
            {"label": "cornerRadius", "labelPos": {"x": 767, "y": 18}, "line": {"x": 805, "y": 38, "width": 1, "height": 52}},
        ]
    },
    "Container": {
        "component": {"x": 528, "y": 90, "width": None, "height": None},
        "annotations": [
            {"label": "padding", "labelPos": {"x": 560, "y": 18}, "line": {"x": 588, "y": 38, "width": 1, "height": 52}},
            {"label": "border", "labelPos": {"x": 570, "y": 220}, "line": {"x": 588, "y": 210, "width": 1, "height": 10}},
            {"label": "cornerRadius", "labelPos": {"x": 768, "y": 18}, "line": {"x": 806, "y": 38, "width": 1, "height": 52}},
        ]
    },
    "EmptyState": {
        "component": {"x": 508, "y": 81, "width": None, "height": None},
        "annotations": [
            {"label": "icon", "labelPos": {"x": 657, "y": 20}, "line": {"x": 668, "y": 38, "width": 1, "height": 43}},
            {"label": "title", "labelPos": {"x": 626, "y": 261}, "line": {"x": 637, "y": 221, "width": 1, "height": 40}},
            {"label": "description", "labelPos": {"x": 710, "y": 18}, "line": {"x": 738, "y": 38, "width": 1, "height": 43}},
            {"label": "gap", "labelPos": {"x": 757, "y": 255}, "line": {"x": 768, "y": 220, "width": 1, "height": 40}},
        ]
    },
    "List": {
        "component": {"x": 508, "y": 129, "width": None, "height": None},
        "annotations": [
            {"label": "list item", "labelPos": {"x": 530, "y": 18}, "line": {"x": 558, "y": 38, "width": 1, "height": 91}},
            {"label": "divider", "labelPos": {"x": 426, "y": 137}, "line": {"x": 466, "y": 148, "width": 40, "height": 1}},
            {"label": "border", "labelPos": {"x": 750, "y": 21}, "line": {"x": 768, "y": 38, "width": 1, "height": 91}},
        ]
    },
    "Appbar": {
        "component": {"x": 458, "y": 122, "width": None, "height": None},
        "annotations": [
            {"label": "title", "labelPos": {"x": 500, "y": 18}, "line": {"x": 508, "y": 38, "width": 1, "height": 84}},
            {"label": "action", "labelPos": {"x": 836, "y": 18}, "line": {"x": 854, "y": 38, "width": 1, "height": 84}},
            {"label": "padding", "labelPos": {"x": 560, "y": 200}, "line": {"x": 588, "y": 178, "width": 1, "height": 22}},
            {"label": "height", "labelPos": {"x": 684, "y": 56}, "line": {"x": 708, "y": 76, "width": 1, "height": 46}},
        ]
    },
    "Sidebar": {
        "component": {"x": 548, "y": 100, "width": None, "height": None},
        "annotations": [
            {"label": "navigation item", "labelPos": {"x": 540, "y": 59}, "line": {"x": 588, "y": 99, "width": 1, "height": -18}},
            {"label": "gap", "labelPos": {"x": 478, "y": 108}, "line": {"x": 503, "y": 121, "width": 40, "height": 1}},
            {"label": "padding", "labelPos": {"x": 835, "y": 113}, "line": {"x": 791, "y": 124, "width": 40, "height": 1}},
            {"label": "width", "labelPos": {"x": 750, "y": 56}, "line": {"x": 768, "y": 96, "width": 1, "height": -20}},
        ]
    },
    "Carousel": {
        "component": {"x": 488, "y": 60, "width": None, "height": None},
        "annotations": [
            {"label": "slide content", "labelPos": {"x": 549, "y": 21}, "line": {"x": 578, "y": 38, "width": 1, "height": 22}},
            {"label": "border", "labelPos": {"x": 568, "y": 250}, "line": {"x": 588, "y": 240, "width": 1, "height": 10}},
            {"label": "cornerRadius", "labelPos": {"x": 807, "y": 18}, "line": {"x": 845, "y": 38, "width": 1, "height": 22}},
        ]
    },
    "TreeView": {
        "component": {"x": 528, "y": 116, "width": None, "height": None},
        "annotations": [
            {"label": "parent node", "labelPos": {"x": 520, "y": 18}, "line": {"x": 558, "y": 38, "width": 1, "height": 78}},
            {"label": "child node", "labelPos": {"x": 530, "y": 226}, "line": {"x": 568, "y": 186, "width": 1, "height": 40}},
            {"label": "gap", "labelPos": {"x": 680, "y": 28}, "line": {"x": 688, "y": 48, "width": 1, "height": 78}},
            {"label": "expand indicator", "labelPos": {"x": 670, "y": 200}, "line": {"x": 718, "y": 184, "width": 1, "height": 16}},
        ]
    },
}


def fix_json(name, ref):
    path = os.path.join(ANATOMY_DIR, f'{name}.json')
    if not os.path.exists(path):
        print(f"  SKIP: {path} not found")
        return False

    with open(path, 'r') as f:
        data = json.load(f)

    changes = []

    # Fix component position
    comp = data.get('component', {})
    rc = ref['component']
    for key in ['x', 'y', 'width', 'height']:
        old_val = comp.get(key)
        new_val = rc.get(key)
        if old_val != new_val:
            changes.append(f"  component.{key}: {old_val} -> {new_val}")
            comp[key] = new_val
    data['component'] = comp

    # Fix annotations by matching label names
    ref_annots = {a['label']: a for a in ref['annotations']}
    for i, ann in enumerate(data.get('annotations', [])):
        label = ann['label']
        if label not in ref_annots:
            changes.append(f"  [{i}] {label}: NOT FOUND in reference (keeping as-is)")
            continue
        ra = ref_annots[label]
        # Fix labelPos
        lp = ann.get('labelPos', {})
        rlp = ra['labelPos']
        for key in ['x', 'y']:
            if lp.get(key) != rlp.get(key):
                changes.append(f"  [{i}] {label}.labelPos.{key}: {lp.get(key)} -> {rlp[key]}")
                lp[key] = rlp[key]
        ann['labelPos'] = lp
        # Fix line
        ln = ann.get('line', {})
        rln = ra['line']
        for key in ['x', 'y', 'width', 'height']:
            if ln.get(key) != rln.get(key):
                changes.append(f"  [{i}] {label}.line.{key}: {ln.get(key)} -> {rln[key]}")
                ln[key] = rln[key]
        ann['line'] = ln

    if not changes:
        print(f"  OK: {name} — no changes needed")
        return False

    with open(path, 'w') as f:
        json.dump(data, f, indent=2)
        f.write('\n')

    print(f"  FIXED: {name} — {len(changes)} changes:")
    for c in changes:
        print(f"    {c}")
    return True


def main():
    total_fixed = 0
    total_changes = 0
    for name, ref in REFERENCE.items():
        path = os.path.join(ANATOMY_DIR, f'{name}.json')
        if not os.path.exists(path):
            print(f"SKIP: {name}.json not found")
            continue
        print(f"\n{name}:")
        if fix_json(name, ref):
            total_fixed += 1

    print(f"\n{'='*50}")
    print(f"Done. Fixed {total_fixed}/{len(REFERENCE)} files.")


if __name__ == '__main__':
    main()
