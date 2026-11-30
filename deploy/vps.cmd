@echo off
rem Сборка и выкладка прототипа на свой сервер (nginx): http://213.155.13.218/
rem Запуск из папки screens: deploy\vps.cmd. Вход на сервер — SSH-ключ %USERPROFILE%\.ssh\kpi_vps.
call npm run build:all || exit /b 1
tar -czf deploy\magickpi-dist.tgz -C dist . || exit /b 1
scp -i "%USERPROFILE%\.ssh\kpi_vps" deploy\magickpi-dist.tgz root@213.155.13.218:/tmp/ || exit /b 1
ssh -i "%USERPROFILE%\.ssh\kpi_vps" root@213.155.13.218 "bash -s" < deploy\vps.sh
del deploy\magickpi-dist.tgz
