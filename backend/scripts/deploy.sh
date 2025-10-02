#!/bin/bash

# This script helps you deploy the voting smart contract to Aptos

echo "==================================="
echo "Aptos Voting Contract Deployment"
echo "==================================="
echo ""

# Check if aptos CLI is installed
if ! command -v aptos &> /dev/null
then
    echo "Error: Aptos CLI is not installed."
    echo "Please install it from: https://aptos.dev/tools/aptos-cli/install-cli/"
    exit 1
fi

echo "Step 1: Initialize Aptos account (if not done already)"
echo "Run: aptos init --network devnet"
echo ""

echo "Step 2: Compile the Move module"
aptos move compile

if [ $? -ne 0 ]; then
    echo "Compilation failed. Please fix the errors and try again."
    exit 1
fi

echo ""
echo "Step 3: Deploy the module"
echo "Run: aptos move publish --named-addresses voting_addr=YOUR_ADDRESS"
echo ""
echo "Replace YOUR_ADDRESS with your account address from step 1"
echo ""
echo "After deployment, update the MODULE_ADDRESS in frontend/app/utils/constants.ts"
