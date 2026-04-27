$srcDir = "C:\Users\MyBook Hype AMD\.gemini\antigravity\brain\85e6a7e9-794e-45fe-9110-11bbe6b859d1"
$dstDir = "c:\Users\MyBook Hype AMD\OneDrive\Dokumen\kuliah\pemrograman web\cafeDentz\public\uploads"

if (!(Test-Path $dstDir)) { New-Item -ItemType Directory -Path $dstDir -Force }

$files = @{
  "nasi_goreng_1777256017164.png" = "nasi-goreng.png"
  "mie_goreng_1777256038047.png" = "mie-goreng.png"
  "ayam_bakar_1777256056670.png" = "ayam-bakar.png"
  "burger_classic_1777256078685.png" = "burger-classic.png"
  "kopi_latte_1777256125423.png" = "kopi-latte.png"
  "americano_coffee_1777256207321.png" = "americano.png"
  "es_teh_manis_1777256146648.png" = "es-teh-manis.png"
  "jus_jeruk_1777256166586.png" = "jus-jeruk.png"
  "french_fries_1777256237115.png" = "french-fries.png"
  "roti_bakar_1777256258450.png" = "roti-bakar.png"
  "pancake_stack_1777256307672.png" = "pancake.png"
  "brownies_chocolate_1777256327012.png" = "brownies.png"
}

foreach ($src in $files.Keys) {
  $srcPath = Join-Path $srcDir $src
  $dstPath = Join-Path $dstDir $files[$src]
  if (Test-Path $srcPath) {
    Copy-Item $srcPath $dstPath -Force
    Write-Host "OK: $($files[$src])"
  } else {
    Write-Host "SKIP: $src not found"
  }
}

Write-Host "`nDone! Files in uploads:"
Get-ChildItem $dstDir | Select-Object Name, Length
