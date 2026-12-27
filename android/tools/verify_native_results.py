#!/usr/bin/env python3
"""Require genuine successful instrumentation XML, not just an emulator launch."""
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

EXPECTED_CLASS = "in.bhulku.app.PortalSmokeTest"
EXPECTED_TESTS = {
    "chooseRoleRejectVisitorAndReturnWithBack",
    "permissionlessShellRejectsExternalAndNonApprovedRequests",
    "nativeLocalAssetFailureCanRetryWithoutRestoringRole",
    "nativeChromeUsesWhiteSurfaceAndSafeInsets",
    "turningThePhoneKeepsThePageAndUnsavedTyping",
}


def verify(root: Path) -> int:
    reports = sorted(root.rglob("TEST-*.xml"))
    if not reports:
        raise RuntimeError("No native instrumentation XML was produced.")
    completed = set()
    for report in reports:
        xml = ET.parse(report).getroot()
        for suite in xml.iter("testsuite"):
            if any(int(suite.get(key, "0")) for key in ("failures", "errors", "skipped")):
                raise RuntimeError(f"Unsuccessful native suite: {report}")
        for case in xml.iter("testcase"):
            name = case.get("name", "")
            if any(case.find(tag) is not None for tag in ("failure", "error", "skipped")):
                raise RuntimeError(f"Unsuccessful native test: {name}")
            if case.get("classname") == EXPECTED_CLASS:
                completed.add(name)
    missing = EXPECTED_TESTS - completed
    if missing:
        raise RuntimeError(f"Native tests missing from reports: {sorted(missing)}")
    print(f"PASS: {len(EXPECTED_TESTS)} required PortalSmokeTest cases executed successfully.")
    return len(EXPECTED_TESTS)


if __name__ == "__main__":
    verify(Path(sys.argv[1]))
