@echo off
echo =================================
echo  SahaCare Niger Healthcare Demo
echo =================================
echo.
echo Starting USSD Gateway for Niger Healthcare...
echo Dial *99# from your phone to book appointments
echo.
echo Supported Languages: Hausa, French
echo Supported Operators: Orange, Airtel, Moov Niger
echo.
echo Opening in browser...
timeout /t 3 /nobreak > nul
start http://localhost:3003
echo.
echo Starting USSD Gateway service...
npm run start:ussd