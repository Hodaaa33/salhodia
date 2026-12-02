# ============================================================
# Creates the Salhodia PostgreSQL database and fills it.
# Safe to run again: it rebuilds the tables from the files.
#
#   1. makes a database user "salhodia_admin" (password saved in database\.env)
#   2. makes a database called "salhodia"
#   3. runs 01_create_tables.sql, then 02_insert_data.sql
#
# Run from the project folder:   powershell -File database\setup_database.ps1
# ============================================================

$ErrorActionPreference = "Stop"
$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
$here = $PSScriptRoot
$envFile = Join-Path $here ".env"

# --- Password of the "postgres" super user (needed once, to create things) ---
if (-not $env:PGPASSWORD) {
    $secure = Read-Host "Password of the PostgreSQL 'postgres' user" -AsSecureString
    $env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
}
$superPassword = $env:PGPASSWORD

# --- The app's own user + password (made once, then kept in .env) ---
if (Test-Path $envFile) {
    $appPassword = (Get-Content $envFile | Where-Object { $_ -like "DB_PASSWORD=*" }) -replace "DB_PASSWORD=", ""
} else {
    $chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    $appPassword = -join (1..20 | ForEach-Object { $chars[(Get-Random -Maximum $chars.Length)] })
    @(
        "DB_HOST=localhost",
        "DB_PORT=5432",
        "DB_NAME=salhodia",
        "DB_USER=salhodia_admin",
        "DB_PASSWORD=$appPassword"
    ) | Out-File -FilePath $envFile -Encoding ascii
    Write-Host "Saved the database login in database\.env (keep this file private)"
}

function Invoke-Super($sql) {
    & $psql -U postgres -h localhost -v ON_ERROR_STOP=1 -tAc $sql
    if ($LASTEXITCODE -ne 0) { throw "PostgreSQL command failed: $sql" }
}

# --- 1. user ---
$userExists = Invoke-Super "SELECT 1 FROM pg_roles WHERE rolname = 'salhodia_admin'"
if ($userExists -ne "1") {
    Invoke-Super "CREATE ROLE salhodia_admin LOGIN PASSWORD '$appPassword'"
    Write-Host "Created user salhodia_admin"
}

# --- 2. database ---
$dbExists = Invoke-Super "SELECT 1 FROM pg_database WHERE datname = 'salhodia'"
if ($dbExists -ne "1") {
    Invoke-Super "CREATE DATABASE salhodia OWNER salhodia_admin ENCODING 'UTF8'"
    Write-Host "Created database salhodia"
}

# --- 3. tables + data (run as the app user) ---
$env:PGPASSWORD = $appPassword
foreach ($file in @("01_create_tables.sql", "02_insert_data.sql")) {
    & $psql -U salhodia_admin -h localhost -d salhodia -v ON_ERROR_STOP=1 -q -f (Join-Path $here $file)
    if ($LASTEXITCODE -ne 0) { throw "Failed while running $file" }
    Write-Host "Ran $file"
}
$env:PGPASSWORD = $superPassword

Write-Host "Done. The salhodia database is ready."
