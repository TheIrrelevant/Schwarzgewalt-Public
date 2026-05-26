"""
@file update_anatomy.py
@description Update component anatomy JSON files with new data
@category scripts
"""

import json

file_path = "/Users/yamacozkan/Desktop/Kraftreich/Tools/Schwarzgewalt/Library/Component Anatomy.json"

with open(file_path, "r") as f:
    data = json.load(f)

new_components = {
    "NumberInput": {
        "componentId": "core-number-input",
        "description": "An input element for entering numbers, often with stepper buttons.",
        "states": [
            "default",
            "hover",
            "focus-within",
            "disabled",
            "invalid",
            "read-only"
        ],
        "anatomy": {
            "root": {
                "element": "div",
                "role": "group",
                "children": {
                    "label": {
                        "element": "label",
                        "role": "label",
                        "slots": {
                            "text": {
                                "type": "content",
                                "description": "Text describing the input"
                            }
                        }
                    },
                    "wrapper": {
                        "element": "div",
                        "role": "presentation",
                        "children": {
                            "input": {
                                "element": "input[type='text']",
                                "role": "spinbutton",
                                "behavior": "typeable"
                            },
                            "stepper": {
                                "element": "div",
                                "role": "group",
                                "children": {
                                    "incrementButton": {
                                        "element": "button",
                                        "role": "button",
                                        "slots": {
                                            "icon": {
                                                "type": "slot"
                                            }
                                        }
                                    },
                                    "decrementButton": {
                                        "element": "button",
                                        "role": "button",
                                        "slots": {
                                            "icon": {
                                                "type": "slot"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                "stateBehaviors": {
                    "disabled": "Interaction is disabled, aria-disabled='true'."
                }
            }
        }
    },
    "PasswordInput": {
        "componentId": "core-password-input",
        "description": "An input element for entering passwords, with visibility toggle.",
        "states": [
            "default",
            "hover",
            "focus-within",
            "disabled",
            "invalid"
        ],
        "anatomy": {
            "root": {
                "element": "div",
                "role": "group",
                "children": {
                    "label": {
                        "element": "label",
                        "role": "label",
                        "slots": {
                            "text": {
                                "type": "content"
                            }
                        }
                    },
                    "wrapper": {
                        "element": "div",
                        "role": "presentation",
                        "children": {
                            "input": {
                                "element": "input",
                                "role": "textbox",
                                "behavior": "typeable",
                                "description": "Type toggles between 'password' and 'text'"
                            },
                            "toggleButton": {
                                "element": "button",
                                "role": "button",
                                "behavior": "toggles-visibility",
                                "slots": {
                                    "icon": {
                                        "type": "slot",
                                        "description": "Eye / Eye-off icon"
                                    }
                                }
                            }
                        }
                    }
                },
                "stateBehaviors": {
                    "disabled": "Interaction is disabled."
                }
            }
        }
    },
    "PinInput": {
        "componentId": "core-pin-input",
        "description": "An input field optimized for entering verification codes.",
        "states": [
            "default",
            "hover",
            "focus-within",
            "disabled",
            "invalid",
            "completed"
        ],
        "anatomy": {
            "root": {
                "element": "div",
                "role": "group",
                "children": {
                    "field": {
                        "element": "input[type='text']",
                        "role": "textbox",
                        "description": "Repeated for each character segment",
                        "behavior": "typeable, auto-focus-next"
                    }
                },
                "stateBehaviors": {
                    "completed": "Triggered when all segments are filled."
                }
            }
        }
    },
    "Rating": {
        "componentId": "core-rating",
        "description": "A control for users to provide or view a rating.",
        "states": [
            "default",
            "hover",
            "focus-visible",
            "disabled",
            "read-only"
        ],
        "anatomy": {
            "root": {
                "element": "div",
                "role": "radiogroup",
                "children": {
                    "item": {
                        "element": "label",
                        "role": "radio",
                        "description": "Repeated for the maximum value (e.g., 5 stars)",
                        "states": ["active", "half-active"],
                        "children": {
                            "input": {
                                "element": "input[type='radio']",
                                "role": "presentation",
                                "behavior": "hidden-visually"
                            },
                            "icon": {
                                "element": "svg",
                                "role": "presentation",
                                "slots": {
                                    "svg": {
                                        "type": "slot",
                                        "description": "Full, empty, or half shape"
                                    }
                                }
                            }
                        }
                    }
                },
                "stateBehaviors": {
                    "read-only": "Acts as display only, ignoring inputs."
                }
            }
        }
    },
    "Link": {
        "componentId": "core-link",
        "description": "An interactive element for navigation and moving between pages.",
        "states": [
            "default",
            "hover",
            "active",
            "focus-visible",
            "visited"
        ],
        "anatomy": {
            "root": {
                "element": "a",
                "role": "link",
                "behavior": "navigates",
                "slots": {
                    "text": {
                        "type": "content"
                    },
                    "icon": {
                        "type": "slot",
                        "description": "Optional external link icon"
                    }
                },
                "stateBehaviors": {
                    "focus-visible": "Mandatory visible focus ring."
                }
            }
        }
    },
    "Box": {
        "componentId": "core-box",
        "description": "The most basic abstract container element.",
        "states": [],
        "anatomy": {
            "root": {
                "element": "div",
                "role": "presentation",
                "slots": {
                    "content": {
                        "type": "content"
                    }
                }
            }
        }
    },
    "Flex": {
        "componentId": "core-flex",
        "description": "A container utilizing Flexbox for one-dimensional layouts.",
        "states": [],
        "anatomy": {
            "root": {
                "element": "div",
                "role": "presentation",
                "behavior": "display: flex",
                "slots": {
                    "content": {
                        "type": "content"
                    }
                }
            }
        }
    },
    "Grid": {
        "componentId": "core-grid",
        "description": "A container utilizing CSS Grid for two-dimensional layouts.",
        "states": [],
        "anatomy": {
            "root": {
                "element": "div",
                "role": "presentation",
                "behavior": "display: grid",
                "slots": {
                    "content": {
                        "type": "content"
                    }
                }
            }
        }
    },
    "Container": {
        "componentId": "core-container",
        "description": "A layout element used to bound maximum width and center content horizontally.",
        "states": [],
        "anatomy": {
            "root": {
                "element": "div",
                "role": "presentation",
                "behavior": "margin_x: auto",
                "slots": {
                    "content": {
                        "type": "content"
                    }
                }
            }
        }
    },
    "EmptyState": {
        "componentId": "core-empty-state",
        "description": "A structured view to express that there is no data to display.",
        "states": [],
        "anatomy": {
            "root": {
                "element": "div",
                "role": "presentation",
                "children": {
                    "illustration": {
                        "element": "div",
                        "role": "img",
                        "slots": {
                            "svg": {
                                "type": "slot"
                            }
                        }
                    },
                    "title": {
                        "element": "h3",
                        "role": "heading",
                        "slots": {
                            "text": {
                                "type": "content"
                            }
                        }
                    },
                    "description": {
                        "element": "p",
                        "role": "presentation",
                        "slots": {
                            "text": {
                                "type": "content"
                            }
                        }
                    },
                    "actions": {
                        "element": "div",
                        "role": "presentation",
                        "slots": {
                            "buttons": {
                                "type": "slot"
                            }
                        }
                    }
                }
            }
        }
    },
    "List": {
        "componentId": "core-list",
        "description": "A continuous, vertical index of objects.",
        "states": [],
        "anatomy": {
            "root": {
                "element": "ul",
                "role": "list",
                "children": {
                    "item": {
                        "element": "li",
                        "role": "listitem",
                        "description": "Repeated for each list entry",
                        "children": {
                            "icon": {
                                "element": "span",
                                "role": "presentation",
                                "slots": {
                                    "node": {
                                        "type": "slot"
                                    }
                                }
                            },
                            "content": {
                                "element": "div",
                                "role": "presentation",
                                "slots": {
                                    "title": {
                                        "type": "content"
                                    },
                                    "description": {
                                        "type": "content"
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

data["components"].update(new_components)

with open(file_path, "w") as f:
    json.dump(data, f, indent=4)

print(f"Added {len(new_components)} components. Total components: {len(data['components'])}.")
