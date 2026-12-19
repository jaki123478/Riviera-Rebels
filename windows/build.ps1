param([switch]$TestMode)
$ErrorActionPreference='Stop'
$compiler='C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe'
$flags=@('/nologo','/optimize+','/codepage:65001','/platform:anycpu','/reference:Microsoft.CSharp.dll','/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll','/resource:Midnight Rebels.html,riva')
$wv='qa\webview'
if(!(Test-Path -LiteralPath $wv)){Expand-Archive -LiteralPath 'qa\webview.zip' -DestinationPath $wv}
$flags+='/resource:qa\pilot-0.jpg,cover'
foreach($part in 'Core','WinForms'){
 $dll="Microsoft.Web.WebView2.$part"
 $flags+="/reference:$wv\lib\net462\$dll.dll","/resource:$wv\lib\net462\$dll.dll,$dll"
}
foreach($arch in 'x64','x86','arm64'){
 $flags+="/resource:$wv\runtimes\win-$arch\native\WebView2Loader.dll,$arch"
}
if($TestMode){
 $flags+='/define:QA','/target:exe','/out:qa\Simulation.exe'
}else{
 $flags+='/target:winexe','/out:Installa Midnight Rebels.exe'
}
& $compiler @flags windows\Lobby.cs windows\Rebels.cs
if($LASTEXITCODE -ne 0){throw 'Build Windows non riuscita'}
