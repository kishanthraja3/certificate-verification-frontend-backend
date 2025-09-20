@echo off
echo ========================================
echo Certificate Verification System Debug
echo ========================================
echo.

echo 1. Checking running processes...
echo.
netstat -an | findstr ":3001\|:5173"
echo.

echo 2. Killing any existing Node processes...
taskkill /F /IM node.exe 2>nul
echo.

echo 3. Clearing npm cache...
npm cache clean --force
echo.

echo 4. Installing dependencies...
copy package-frontend.json package.json
npm install
echo.

echo 5. Starting frontend with debug mode...
echo Frontend will start on http://localhost:5173
echo.
npm start







