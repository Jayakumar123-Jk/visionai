OBJECT_INFO = {
    "cat": {
        "scientific_name": "Felis catus",
        "description": "A small domesticated carnivorous mammal with a flexible body, keen senses and retractable claws.",
        "characteristics": ["Whiskers", "Excellent low-light vision", "Retractable claws"],
        "facts": ["Cats communicate with meows and body language.", "Adult cats can make over 100 vocal sounds."],
        "habitat": "Homes, farms and urban environments",
        "diet": "Carnivorous; primarily meat",
        "behavior": "Often independent, active, curious and territorial",
    },
    "person": {
        "description": "A human person. YOLO identifies a person as a broad visual class, not an identity or demographic.",
        "characteristics": ["Two legs", "Bipedal", "Uses hands"],
        "facts": ["Avoid treating a bounding box as face recognition or identity verification."],
    },
    "car": {
        "description": "A road vehicle designed primarily for carrying passengers.",
        "characteristics": ["Engine or motor", "Four wheels in many common models", "Steering system"],
        "facts": ["YOLO cannot identify the exact make or model from a general class detection."],
    },
    "laptop": {
        "description": "A portable personal computer with an integrated screen, keyboard and battery.",
        "characteristics": ["Portable", "Integrated display", "Built-in keyboard"],
        "facts": ["Laptop designs vary widely; the model and specifications require additional information."],
    },
}


def get_object_info(name: str) -> dict:
    normalized = name.lower()
    info = OBJECT_INFO.get(normalized)
    if info:
        return {"name": name, **info}
    return {
        "name": name,
        "description": f"A detected {name}. This is a general YOLO visual class, not a precise identification.",
        "characteristics": ["Visual class from a pretrained COCO model"],
        "facts": ["Confidence indicates model certainty, not factual identity certainty."],
    }
