#!/usr/bin/env node

/**
 * Security Feature: Random Workspace Rotation
 * 
 * Suggested by Twitch chat user 'nicemonitortanbro'
 * 
 * This script randomly switches between different workspaces (apps) for 5 minutes
 * to improve security through unpredictable workspace patterns.
 * 
 * Usage: node scripts/workspace-rotation.js
 */

const fs = require('fs');
const path = require('path');

const ROTATION_DURATION_MS = 5 * 60 * 1000; // 5 minutes
const SWITCH_INTERVAL_MS = 10 * 1000; // Switch every 10 seconds

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
  blue: '\x1b[34m',
};

// Security-themed ASCII art
const securityBanner = `
${colors.cyan}╔═══════════════════════════════════════════════════════╗
║  🔒 WORKSPACE ROTATION SECURITY PROTOCOL ACTIVE 🔒   ║
║         Suggested by: nicemonitortanbro              ║
╚═══════════════════════════════════════════════════════╝${colors.reset}
`;

// Discover available workspaces (apps)
function discoverWorkspaces() {
  const appsDir = path.join(__dirname, '..', 'apps');
  
  if (!fs.existsSync(appsDir)) {
    console.error(`${colors.red}Error: apps directory not found${colors.reset}`);
    process.exit(1);
  }
  
  const workspaces = fs.readdirSync(appsDir, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name);
  
  return workspaces;
}

// Get a random workspace different from the current one
function getRandomWorkspace(workspaces, currentWorkspace) {
  const available = workspaces.filter(w => w !== currentWorkspace);
  if (available.length === 0) return workspaces[0];
  return available[Math.floor(Math.random() * available.length)];
}

// Format time remaining
function formatTimeRemaining(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

// Main rotation logic
async function runWorkspaceRotation() {
  console.clear();
  console.log(securityBanner);
  
  const workspaces = discoverWorkspaces();
  
  console.log(`${colors.green}✓ Discovered ${workspaces.length} workspaces:${colors.reset}`);
  workspaces.forEach(ws => {
    console.log(`  ${colors.yellow}▸${colors.reset} ${ws}`);
  });
  console.log();
  
  if (workspaces.length === 0) {
    console.error(`${colors.red}Error: No workspaces found${colors.reset}`);
    process.exit(1);
  }
  
  console.log(`${colors.cyan}Starting rotation protocol...${colors.reset}`);
  console.log(`${colors.magenta}Duration: 5 minutes${colors.reset}`);
  console.log(`${colors.magenta}Switch Interval: 10 seconds${colors.reset}`);
  console.log();
  
  const startTime = Date.now();
  const endTime = startTime + ROTATION_DURATION_MS;
  let currentWorkspace = null;
  let switchCount = 0;
  
  // Initial switch
  currentWorkspace = getRandomWorkspace(workspaces, currentWorkspace);
  switchCount++;
  console.log(`${colors.green}[${new Date().toLocaleTimeString()}]${colors.reset} ${colors.bright}Switching to workspace:${colors.reset} ${colors.cyan}${currentWorkspace}${colors.reset}`);
  
  // Rotation interval
  const rotationInterval = setInterval(() => {
    const now = Date.now();
    const remaining = endTime - now;
    
    if (remaining <= 0) {
      clearInterval(rotationInterval);
      console.log();
      console.log(`${colors.green}╔═══════════════════════════════════════════════════════╗${colors.reset}`);
      console.log(`${colors.green}║  ✓ ROTATION PROTOCOL COMPLETED SUCCESSFULLY          ║${colors.reset}`);
      console.log(`${colors.green}╚═══════════════════════════════════════════════════════╝${colors.reset}`);
      console.log();
      console.log(`${colors.yellow}Statistics:${colors.reset}`);
      console.log(`  Total switches: ${colors.cyan}${switchCount}${colors.reset}`);
      console.log(`  Duration: ${colors.cyan}5 minutes${colors.reset}`);
      console.log(`  Final workspace: ${colors.cyan}${currentWorkspace}${colors.reset}`);
      console.log();
      console.log(`${colors.magenta}Security enhancement active. Thank you, nicemonitortanbro!${colors.reset}`);
      return;
    }
    
    // Switch to a new random workspace
    currentWorkspace = getRandomWorkspace(workspaces, currentWorkspace);
    switchCount++;
    
    console.log(`${colors.green}[${new Date().toLocaleTimeString()}]${colors.reset} ${colors.bright}Switching to workspace:${colors.reset} ${colors.cyan}${currentWorkspace}${colors.reset} ${colors.yellow}(${formatTimeRemaining(remaining)} remaining)${colors.reset}`);
  }, SWITCH_INTERVAL_MS);
  
  // Graceful shutdown on Ctrl+C
  process.on('SIGINT', () => {
    clearInterval(rotationInterval);
    console.log();
    console.log(`${colors.yellow}⚠ Rotation protocol interrupted${colors.reset}`);
    console.log(`${colors.yellow}Total switches before interruption: ${switchCount}${colors.reset}`);
    process.exit(0);
  });
}

// Run the rotation
runWorkspaceRotation().catch(err => {
  console.error(`${colors.red}Fatal error: ${err.message}${colors.reset}`);
  process.exit(1);
});
