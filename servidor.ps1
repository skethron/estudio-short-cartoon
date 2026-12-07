# Servidor local do Estudio Short Cartoon (nao precisa instalar nada no Windows).
# Abre http://localhost:8765 e serve os arquivos desta pasta. Feche esta janela para parar.
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
$porta = 8765
$tipos = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.json'='application/json'; '.wasm'='application/wasm';
  '.txt'='text/plain; charset=utf-8'; '.jpg'='image/jpeg'; '.png'='image/png'; '.css'='text/css'; '.ico'='image/x-icon' }
$ouvinte = New-Object System.Net.HttpListener
$ouvinte.Prefixes.Add("http://localhost:$porta/")
$ouvinte.Start()
Write-Host "Estudio Short Cartoon rodando em http://localhost:$porta  (feche esta janela para parar)"
Start-Process "http://localhost:$porta/index.html"
while ($ouvinte.IsListening) {
  $ctx = $ouvinte.GetContext()
  try {
    $caminho = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($caminho -eq '') { $caminho = 'index.html' }
    $arq = [System.IO.Path]::GetFullPath((Join-Path $raiz $caminho))
    if (-not $arq.StartsWith($raiz) -or -not (Test-Path $arq -PathType Leaf)) { $ctx.Response.StatusCode = 404; $ctx.Response.Close(); continue }
    $ext = [System.IO.Path]::GetExtension($arq).ToLower()
    $ctx.Response.ContentType = $(if ($tipos.ContainsKey($ext)) { $tipos[$ext] } else { 'application/octet-stream' })
    $ctx.Response.Headers.Add('Cache-Control', 'no-cache')
    $fs = [System.IO.File]::OpenRead($arq)
    $ctx.Response.ContentLength64 = $fs.Length
    $fs.CopyTo($ctx.Response.OutputStream); $fs.Close()
  } catch { try { $ctx.Response.StatusCode = 500 } catch {} }
  try { $ctx.Response.Close() } catch {}
}
