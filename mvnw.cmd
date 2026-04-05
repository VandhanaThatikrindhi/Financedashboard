@echo off
@REM Maven Wrapper script for Windows
@setlocal

set MAVEN_PROJECTBASEDIR=%~dp0
set WRAPPER_JAR="%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar"

@REM Use JAVA_HOME if set, otherwise try java from PATH
if not "%JAVA_HOME%"=="" (
    set JAVA_EXE="%JAVA_HOME%\bin\java.exe"
) else (
    set JAVA_EXE="java"
)

%JAVA_EXE% -jar %WRAPPER_JAR% %*
