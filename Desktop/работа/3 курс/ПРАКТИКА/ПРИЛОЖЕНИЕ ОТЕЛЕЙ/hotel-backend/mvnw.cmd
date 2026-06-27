@REM ----------------------------------------------------------------------------
@REM Maven Wrapper startup batch script
@REM ----------------------------------------------------------------------------
@echo off
@setlocal

set WRAPPER_JAR="%~dp0.mvn\wrapper\maven-wrapper.jar"
set WRAPPER_PROPERTIES="%~dp0.mvn\wrapper\maven-wrapper.properties"

if exist %WRAPPER_JAR% (
    "%JAVA_HOME%\bin\java.exe" -jar %WRAPPER_JAR% %* 2>nul
    if %ERRORLEVEL% neq 0 (
        java -jar %WRAPPER_JAR% %*
    )
) else (
    echo Maven Wrapper JAR not found at %WRAPPER_JAR%
    echo Please download it from:
    echo https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar
    exit /b 1
)
