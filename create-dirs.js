const fs = require('fs');
const path = require('path');

const baseDir = __dirname;
const dirs = [
  'app/teacher/dashboard',
  'app/teacher/post-project',
  'app/teacher/my-projects/[id]',
  'app/teacher/contracts/[id]',
  'app/industry/dashboard',
  'app/industry/post-project',
  'app/industry/my-projects/[id]',
  'app/industry/contracts/[id]',
  'app/admin/dashboard',
  'app/admin/users',
  'app/admin/certifications',
  'components/shared',
  'context'
];

dirs.forEach(dir => {
  const fullPath = path.join(baseDir, dir);
  fs.mkdirSync(fullPath, { recursive: true });
  console.log(`Created: ${fullPath}`);
});

console.log('All directories created successfully');
