#!/bin/bash
# Create folder structure for campus project

cd "d:\Projects\campus\client" || exit 1

# Teacher routes
mkdir -p app/teacher/dashboard
mkdir -p app/teacher/post-project
mkdir -p app/teacher/my-projects/[id]
mkdir -p app/teacher/contracts/[id]

# Industry routes
mkdir -p app/industry/dashboard
mkdir -p app/industry/post-project
mkdir -p app/industry/my-projects/[id]
mkdir -p app/industry/contracts/[id]

# Admin routes
mkdir -p app/admin/dashboard
mkdir -p app/admin/users
mkdir -p app/admin/certifications

# Components and Context
mkdir -p components/shared
mkdir -p context

echo "✅ All directories created successfully!"
