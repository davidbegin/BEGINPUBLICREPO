#!/bin/bash

# Calculate lines of code added and removed per user from git history
# Usage: ./scripts/git-loc-stats.sh [since-date]
# Example: ./scripts/git-loc-stats.sh "2024-01-01"

SINCE_DATE="${1:-}"

echo "Git LOC Stats by User"
echo "====================="
echo ""

if [ -n "$SINCE_DATE" ]; then
    echo "Since: $SINCE_DATE"
    echo ""
    GIT_LOG_ARGS="--since=$SINCE_DATE"
else
    echo "All time"
    echo ""
    GIT_LOG_ARGS=""
fi

# Get stats per user
git log $GIT_LOG_ARGS --pretty=format:%ae --numstat | \
awk '
    /^[0-9]/ {
        added+=$1
        removed+=$2
    }
    /^[^0-9]/ {
        if (email && (added > 0 || removed > 0)) {
            users[email]["added"] += added
            users[email]["removed"] += removed
            total_added += added
            total_removed += removed
        }
        email=$0
        added=0
        removed=0
    }
    END {
        if (email && (added > 0 || removed > 0)) {
            users[email]["added"] += added
            users[email]["removed"] += removed
            total_added += added
            total_removed += removed
        }
        
        printf "%-40s %12s %12s %12s\n", "Email", "Added", "Removed", "Net"
        printf "%s\n", "--------------------------------------------------------------------------------"
        
        # Sort by total changes (added + removed)
        for (e in users) {
            total[e] = users[e]["added"] + users[e]["removed"]
        }
        
        n = asorti(total, sorted, "@val_num_desc")
        
        for (i = 1; i <= n; i++) {
            e = sorted[i]
            net = users[e]["added"] - users[e]["removed"]
            printf "%-40s %12d %12d %12d\n", e, users[e]["added"], users[e]["removed"], net
        }
        
        printf "%s\n", "--------------------------------------------------------------------------------"
        printf "%-40s %12d %12d %12d\n", "TOTAL", total_added, total_removed, (total_added - total_removed)
    }
'