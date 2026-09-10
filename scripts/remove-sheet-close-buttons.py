#!/usr/bin/env python3
"""
Remove the "X" close button (Pressable + StyledFeather name="x" size=22)
from every bottom sheet header row. Preserves the delete-item X icons
(those use size 14/16 + red color).

Pattern to match (with whitespace variations):
  <Pressable onPress={() => onOpenChange(false)} hitSlop={8}>
    <StyledFeather name="x" size={22} color={muted} />
  </Pressable>

  OR

  <Pressable onPress={() => handleClose(false)} hitSlop={8}>
    <StyledFeather name="x" size={22} color={mutedForeground} />
  </Pressable>

We remove the entire Pressable block. The parent header <View> is kept
(so the title remains) — the close button slot just becomes empty.
"""
import re
import sys
from pathlib import Path

REPO = Path("/home/z/my-project/Keystone")
SHEET_DIRS = [
    "components/screens/hr",
    "components/screens/advanced",
]

# Match the Pressable that wraps the close X. We require:
#  - onPress contains "onOpenChange(false)" OR "handleClose(false)"
#  - hitSlop={8}
#  - child is <StyledFeather name="x" size={22} ... />
# We strip the whole Pressable block.
CLOSE_PATTERN = re.compile(
    r'\s*<Pressable\s+onPress=\{\(\)\s*=>\s*(?:onOpenChange|handleClose|resetAndClose|onClose|setIsOpen|dismiss)\(false\)\}\s+hitSlop=\{8\}>\s*'
    r'<StyledFeather\s+name="x"\s+size=\{22\}\s+color=\{[^}]+\}\s*/>\s*'
    r'</Pressable>\s*',
    re.MULTILINE,
)


def process(path: Path) -> int:
    text = path.read_text()
    new_text, n = CLOSE_PATTERN.subn("", text)
    if n > 0:
        path.write_text(new_text)
    return n


def main():
    total = 0
    files_changed = 0
    for d in SHEET_DIRS:
        for path in (REPO / d).rglob("*.tsx"):
            n = process(path)
            if n > 0:
                files_changed += 1
                total += n
                print(f"  {path.relative_to(REPO)}: removed {n} close button(s)")
    print(f"\nTotal: {total} close buttons removed across {files_changed} files")


if __name__ == "__main__":
    main()
