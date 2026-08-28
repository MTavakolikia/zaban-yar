"""
Fix Framer Motion hydration mismatches in landing section components.

Strategy:
- For elements with `whileInView` + `initial={{ opacity: 0, y: N }}`:
  Remove `initial` and add CSS class for the hidden state.
  Framer Motion reads the computed style on mount to initialize motion values,
  so when the element enters the viewport, it animates from the CSS class state
  to the whileInView target state.

- For elements with `animate` + `initial` (no whileInView):
  Replace `initial` with `initial={false}` to skip the initial animation state.
  This loses the enter animation but ensures SSR compatibility.

- For variant-based stagger containers (hero section):
  Replace `initial="hidden"` with `initial={false}` on the parent container.
  Children with variants will inherit the parent's animation state.
"""

import re
import os

BASE = "/home/z/my-project/src/components/landing"

# Mapping from Framer Motion values to Tailwind CSS classes
Y_TO_CLASS = {
    6: "translate-y-1.5",
    8: "translate-y-2",
    10: "translate-y-2.5",
    12: "translate-y-3",
    14: "translate-y-3.5",
    16: "translate-y-4",
    18: "translate-y-[18px]",
    20: "translate-y-5",
    24: "translate-y-6",
    28: "translate-y-7",
    30: "translate-y-[30px]",
    32: "translate-y-8",
}

X_TO_CLASS = {
    -8: "-translate-x-2",
    -10: "-translate-x-2.5",
    -16: "-translate-x-4",
    12: "translate-x-3",
}

SCALE_TO_CLASS = {
    0.7: "scale-70",
    0.85: "scale-[0.85]",
    0.9: "scale-90",
    0.95: "scale-95",
    0.96: "scale-[0.96]",
    0.97: "scale-[0.97]",
    0.98: "scale-[0.98]",
}

ROTATE_TO_CLASS = {
    -180: "-rotate-180",
    -15: "-rotate-[15deg]",
}


def get_y_class(y_val):
    return Y_TO_CLASS.get(y_val, f"translate-y-[{y_val}px]")


def get_x_class(x_val):
    return X_TO_CLASS.get(x_val, f"translate-x-[{x_val}px]")


def get_scale_class(s_val):
    return SCALE_TO_CLASS.get(s_val, f"scale-[{s_val}]")


def get_rotate_class(r_val):
    return ROTATE_TO_CLASS.get(r_val, f"rotate-[{r_val}deg]")


def parse_initial_props(text):
    """Parse initial={{ opacity: 0, y: 20, scale: 0.95 }} and return components."""
    # Match patterns like initial={{ opacity: 0, y: 20 }} or initial="hidden"
    variant_match = re.search(r'initial="(\w+)"', text)
    if variant_match:
        return {"variant": variant_match.group(1)}

    obj_match = re.search(r'initial=\{\{([^}]+)\}\}', text)
    if not obj_match:
        return None

    props = {}
    content = obj_match.group(1)
    # Parse key: value pairs
    for pair in content.split(","):
        pair = pair.strip()
        if not pair:
            continue
        if ":" not in pair:
            continue
        key, val = pair.split(":", 1)
        key = key.strip()
        val = val.strip()
        # Parse value
        if val.startswith("'") or val.startswith('"'):
            props[key] = val.strip("'\"")
        elif val == "true":
            props[key] = True
        elif val == "false":
            props[key] = False
        elif "." in val:
            try:
                props[key] = float(val)
            except ValueError:
                props[key] = val
        else:
            try:
                props[key] = int(val)
            except ValueError:
                props[key] = val

    return props


def get_css_classes_from_initial(initial_props):
    """Generate Tailwind CSS classes from parsed initial props."""
    if not initial_props or "variant" in initial_props:
        return None

    classes = []
    has_opacity_zero = initial_props.get("opacity") == 0
    has_y = "y" in initial_props
    has_x = "x" in initial_props
    has_scale = "scale" in initial_props and initial_props["scale"] != 1
    has_rotate = "rotate" in initial_props
    has_rotate_y = "rotateY" in initial_props

    if has_opacity_zero:
        classes.append("opacity-0")
    if has_y:
        classes.append(get_y_class(initial_props["y"]))
    if has_x:
        classes.append(get_x_class(initial_props["x"]))
    if has_scale:
        classes.append(get_scale_class(initial_props["scale"]))
    if has_rotate:
        classes.append(get_rotate_class(initial_props["rotate"]))
    if has_rotate_y:
        classes.append(f"rotate-y-[{initial_props['rotateY']}deg]")

    return " ".join(classes) if classes else None


def has_whileInView(text):
    """Check if the motion element uses whileInView."""
    return "whileInView" in text.split(">", 1)[0] if ">" in text else False


def process_file(filepath):
    """Process a single file and fix hydration issues."""
    with open(filepath, "r") as f:
        content = f.read()

    original = content

    # Strategy 1: For variant-based animations (stagger containers),
    # replace initial="hidden" or initial="initial" with initial={false}
    # This applies to both whileInView and animate-based variant systems

    # Pattern: initial="hidden" with whileInView="visible"
    content = re.sub(
        r'initial="hidden"',
        'initial={false}',
        content,
    )

    # Pattern: initial="initial" with animate
    content = re.sub(
        r'initial="initial"',
        'initial={false}',
        content,
    )

    # Strategy 2: For explicit initial={{ ... }} with whileInView
    # Remove initial and add CSS classes
    # We need to find motion elements with both initial={{ }} and whileInView

    lines = content.split("\n")
    new_lines = []
    i = 0
    while i < len(lines):
        line = lines[i]

        # Look for lines with initial={{ ... }}
        if "initial={{" in line and "whileInView" in line:
            # Check if initial is already {false}
            if "initial={false}" in line:
                new_lines.append(line)
                i += 1
                continue

            initial_props = parse_initial_props(line)
            if initial_props and "variant" not in initial_props:
                css_classes = get_css_classes_from_initial(initial_props)
                if css_classes:
                    # Remove the initial={{ ... }} from the line
                    # Pattern: initial={{ ... }} (possibly multiline)
                    full_line = line
                    j = i
                    while "initial={{" in full_line and "}}" not in full_line.split("initial={{")[1].split("}}", 1)[0] + "}}":
                        j += 1
                        if j < len(lines):
                            full_line += "\n" + lines[j]
                        else:
                            break

                    # Remove initial={{ ... }} from the full_line
                    cleaned = re.sub(r'\s*initial=\{\{[^}]*\}\}', '', full_line)

                    # Add CSS classes to the nearest className
                    if "className=" in cleaned:
                        # Find the className and add our classes
                        # Match className={cn( or className="
                        cn_match = re.search(r'(className=\{cn\([^)]*\))', cleaned)
                        if cn_match:
                            # Can't easily modify cn() calls, just remove initial
                            new_lines.append(cleaned)
                        else:
                            # Simple className="..."
                            class_match = re.search(r'(className=")([^"]*?)(")', cleaned)
                            if class_match:
                                existing_classes = class_match.group(2).strip()
                                new_classes = f"{css_classes} {existing_classes}".strip()
                                cleaned = cleaned[:class_match.start()] + f'className="{new_classes}"' + cleaned[class_match.end():]
                            new_lines.append(cleaned)
                    else:
                        # No className, add one
                        # Find the component tag
                        tag_match = re.search(r'(<motion\.\w+)(\s)', cleaned)
                        if tag_match:
                            cleaned = cleaned[:tag_match.end()] + f'className="{css_classes}"' + cleaned[tag_match.end():]
                        new_lines.append(cleaned)

                    i = j + 1
                    continue

        # Look for lines with initial={{ ... }} and animate={{ ... }} (no whileInView)
        if "initial={{" in line and "whileInView" not in line and "animate" in line:
            if "initial={false}" in line:
                new_lines.append(line)
                i += 1
                continue

            # For animate-based (not whileInView), just replace with initial={false}
            # This loses the enter animation but fixes hydration
            line = re.sub(r'initial=\{\{[^}]*\}\}', 'initial={false}', line)
            new_lines.append(line)
            i += 1
            continue

        new_lines.append(line)
        i += 1

    content = "\n".join(new_lines)

    if content != original:
        with open(filepath, "w") as f:
            f.write(content)
        print(f"  Fixed: {filepath}")
        return True
    else:
        print(f"  No changes: {filepath}")
        return False


def main():
    files = [
        "hero-section.tsx",
        "languages-section.tsx",
        "categories-section.tsx",
        "featured-tutors-section.tsx",
        "how-it-works-section.tsx",
        "ai-section.tsx",
        "reviews-section.tsx",
        "pricing-section.tsx",
        "blog-section.tsx",
        "faq-section.tsx",
        "cta-section.tsx",
    ]

    print("Fixing landing section hydration issues...")
    for f in files:
        filepath = os.path.join(BASE, f)
        if os.path.exists(filepath):
            process_file(filepath)
        else:
            print(f"  Not found: {filepath}")

    print("\nDone!")


if __name__ == "__main__":
    main()