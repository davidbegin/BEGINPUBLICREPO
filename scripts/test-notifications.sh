#!/bin/bash
# Test script to demonstrate notification functionality
# Run this to verify notifications are working properly

echo "🔔 Testing Task Completion Notifications"
echo "========================================"
echo ""

echo "Test 1: Successful command (should play success sound)"
./scripts/notify-on-complete.sh echo "This task succeeded"
echo ""

echo "Test 2: Failed command (should play error sound)"
./scripts/notify-on-complete.sh bash -c "exit 1" || echo "Expected failure occurred"
echo ""

echo "Test 3: Command with output"
./scripts/notify-on-complete.sh bash -c "echo 'Processing...'; sleep 1; echo 'Done!'"
echo ""

echo "🎉 All tests complete!"
echo ""
echo "If you heard sounds, notifications are working!"
echo "If not, check:"
echo "  - Volume is turned up"
echo "  - Sound files exist (see docs/TASK_COMPLETION_NOTIFICATIONS.md)"
echo "  - Terminal bell is enabled in your terminal emulator"
