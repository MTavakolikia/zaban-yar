"""
Comprehensive fix for ALL remaining Framer Motion initial props in landing sections.
Handles multi-line initial/whileInView patterns.
"""
import re
import os

BASE = "/home/z/my-project/src/components/landing"

# Mapping Framer Motion values to Tailwind classes
def val_to_classes(props):
    classes = []
    if props.get("opacity") == 0:
        classes.append("opacity-0")
    y = props.get("y")
    if y is not None:
        y = float(y)
        # Map y value to nearest Tailwind translate-y class
        ymap = {6: "translate-y-1.5", 8: "translate-y-2", 10: "translate-y-2.5",
                12: "translate-y-3", 14: "translate-y-3.5", 16: "translate-y-4",
                18: "translate-y-[18px]", 20: "translate-y-5", 24: "translate-y-6",
                28: "translate-y-7", 30: "translate-y-[30px]", 32: "translate-y-8"}
        classes.append(ymap.get(y, f"translate-y-[{int(y)}px]"))
    x = props.get("x")
    if x is not None:
        x = float(x)
        xmap = {-8: "-translate-x-2", -10: "-translate-x-2.5", -16: "-translate-x-4", 12: "translate-x-3"}
        classes.append(xmap.get(x, f"translate-x-[{int(x)}px]"))
    scale = props.get("scale")
    if scale is not None and float(scale) != 1:
        s = float(scale)
        smap = {0.7: "scale-70", 0.85: "scale-[0.85]", 0.9: "scale-90", 0.95: "scale-95",
                0.96: "scale-[0.96]", 0.97: "scale-[0.97]", 0.98: "scale-[0.98]"}
        classes.append(smap.get(s, f"scale-[{s}]"))
    rotate = props.get("rotate")
    if rotate is not None:
        r = float(rotate)
        classes.append(f"rotate-[{int(r)}deg]" if r == int(r) else f"rotate-[{r}deg]")
    return " ".join(classes)


def parse_obj(text):
    """Parse { opacity: 0, y: 20, scale: 0.95 } into dict."""
    props = {}
    for pair in re.findall(r'(\w+)\s*:\s*([^,}]+)', text):
        k, v = pair[0].strip(), pair[1].strip()
        try: props[k] = int(v)
        except ValueError:
            try: props[k] = float(v)
            except ValueError: props[k] = v.strip("'\"")
    return props


def fix_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    original = content

    # Find all motion elements and determine if they use whileInView
    # Strategy: find each motion.* opening tag, check if whileInView is within it,
    # then handle initial appropriately

    # Simple approach: find all initial={{ ... }} patterns (possibly multiline)
    # and determine context (whileInView nearby or not)

    # Pattern to match initial={{ ... }} possibly spanning multiple lines
    initial_pattern = re.compile(r'initial=\{\{((?:[^{}]|\{[^{}]*\})*)\}\}', re.DOTALL)

    # We need to process from end to start to maintain positions
    matches = list(initial_pattern.finditer(content))

    for m in reversed(matches):
        start = m.start()
        end = m.end()
        initial_text = m.group(1)
        props = parse_obj(initial_text)

        if not props:
            continue

        # Get surrounding context (200 chars before and after)
        ctx_start = max(0, start - 300)
        ctx_end = min(len(content), end + 300)
        context = content[ctx_start:ctx_end]

        if "whileInView" in context:
            # This is a whileInView animation - use CSS classes
            css_classes = val_to_classes(props)
            if css_classes:
                # Remove the initial prop
                content = content[:start] + content[end:]

                # Now find the nearest className attribute before the tag closes
                # and add our CSS classes
                # Find the motion tag
                tag_start = content.rfind("<motion.", 0, start)
                tag_end = content.find(">", start - (end - start), start + 100)
                if tag_start >= 0 and tag_end >= 0:
                    tag_content = content[tag_start:tag_end]

                    # Find className={cn( pattern
                    cn_match = re.search(r'className=\{cn\(', tag_content)
                    if cn_match:
                        # Insert CSS classes as the first argument to cn()
                        cn_open = tag_content.index("cn(", cn_match.start())
                        paren_pos = cn_open + 3
                        # Insert before the first argument
                        content = (content[:tag_start + paren_pos] +
                                  f"'{css_classes}', " +
                                  content[tag_start + paren_pos:])
                    else:
                        # Find className="..." pattern
                        class_match = re.search(r'className="([^"]*)"', tag_content)
                        if class_match:
                            abs_start = tag_start + class_match.start()
                            abs_end = tag_start + class_match.end()
                            old_classes = class_match.group(1)
                            new_classes = f"{css_classes} {old_classes}".strip()
                            content = (content[:abs_start] +
                                      f'className="{new_classes}"' +
                                      content[abs_end:])
        else:
            # This is an animate-based animation - use initial={false}
            content = content[:start] + "initial={false}" + content[end:]

    if content != original:
        with open(filepath, 'w') as f:
            f.write(content)
        print(f"  Fixed: {filepath}")
        return True
    print(f"  No changes: {filepath}")
    return False


files = [
    "hero-section.tsx", "languages-section.tsx", "categories-section.tsx",
    "featured-tutors-section.tsx", "how-it-works-section.tsx", "ai-section.tsx",
    "reviews-section.tsx", "pricing-section.tsx", "blog-section.tsx",
    "faq-section.tsx", "cta-section.tsx",
]

for f in files:
    fp = os.path.join(BASE, f)
    if os.path.exists(fp):
        fix_file(fp)
    else:
        print(f"  Not found: {fp}")