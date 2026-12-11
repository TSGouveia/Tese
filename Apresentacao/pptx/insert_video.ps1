# Insere o vídeo da demo no lugar marcado "video-slot" (feito pelo PowerPoint, para o vídeo tocar de certeza)
param([string]$Pptx = "apresentacao_v3.pptx", [string]$Video = "..\demo\Demo V0 mute.mp4", [string]$Poster = "img\theme\demo_poster.png")
$pptxPath = (Resolve-Path $Pptx).Path; $videoPath = (Resolve-Path $Video).Path; $posterPath = (Resolve-Path $Poster).Path
$app = New-Object -ComObject PowerPoint.Application
$d = $app.Presentations.Open($pptxPath, 0, 0, 0)
foreach ($s in $d.Slides) { foreach ($sh in @($s.Shapes)) { if ($sh.Name -eq "video-slot") {
  $v = $s.Shapes.AddMediaObject2($videoPath, 0, -1, $sh.Left, $sh.Top, $sh.Width, $sh.Height)
  $v.Name = "demo-video"; $v.MediaFormat.SetDisplayPictureFromFile($posterPath); $sh.Delete(); Write-Output "video inserted on slide $($s.SlideIndex)"
} } }
$d.Save(); $d.Close()
