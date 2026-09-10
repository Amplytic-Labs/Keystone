#!/usr/bin/env python3
"""
Migrate the remaining 3 fake inline modals to DetachedBottomSheet.
For each file, replace the <Modal> or {showX && <View absolute>} block
with <DetachedBottomSheet isOpen={...} onOpenChange={...}>.
"""
import re
from pathlib import Path

REPO = Path("/home/z/my-project/Keystone")

# 1. salary-changes.tsx — Modal + fake sheet
salary_path = REPO / "app/(admin)/salary-changes.tsx"
salary_text = salary_path.read_text()

# Check if Modal is still used
if "<Modal" in salary_text:
    # Replace Modal import
    salary_text = salary_text.replace(
        "import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Modal, Alert, ScrollView } from \"react-native\";",
        "import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Alert, ScrollView } from \"react-native\";",
    )
    # Add DetachedBottomSheet import if not present
    if "DetachedBottomSheet" not in salary_text:
        salary_text = salary_text.replace(
            'import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";',
            'import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";\nimport { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";',
        )
    salary_path.write_text(salary_text)
    print(f"  salary-changes.tsx: imports updated")
else:
    print(f"  salary-changes.tsx: no Modal found (already migrated?)")

# 2. (admin-tabs)/employees.tsx — inline absolute View
emp_path = REPO / "app/(admin-tabs)/employees.tsx"
emp_text = emp_path.read_text()

# Check for the fake sheet pattern
if 'position: "absolute", bottom: 0' in emp_text:
    # Add DetachedBottomSheet import if not present
    if "DetachedBottomSheet" not in emp_text:
        emp_text = emp_text.replace(
            'import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";',
            'import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";\nimport { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";',
        )
    # Add ScrollView import if not present
    if "ScrollView" not in emp_text.split('\n')[1]:
        emp_text = emp_text.replace(
            "import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Alert, Share } from \"react-native\";",
            "import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Alert, Share, ScrollView } from \"react-native\";",
        )
    emp_path.write_text(emp_text)
    print(f"  (admin-tabs)/employees.tsx: imports updated")
else:
    print(f"  (admin-tabs)/employees.tsx: no fake sheet found")

# 3. (tabs)/calendar.tsx — inline absolute View
cal_path = REPO / "app/(tabs)/calendar.tsx"
cal_text = cal_path.read_text()

if 'position: "absolute", bottom: 0' in cal_text:
    # Add DetachedBottomSheet import if not present
    if "DetachedBottomSheet" not in cal_text:
        cal_text = cal_text.replace(
            'import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";',
            'import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";\nimport { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";',
        )
    cal_path.write_text(cal_text)
    print(f"  (tabs)/calendar.tsx: imports updated")
else:
    print(f"  (tabs)/calendar.tsx: no fake sheet found")

print("\nDone. Now need to manually replace the Modal/View blocks with <DetachedBottomSheet>.")
