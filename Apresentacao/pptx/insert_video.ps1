# Insere o vídeo da demo no lugar marcado "video-slot" (feito pelo PowerPoint, para o vídeo tocar de certeza)
param([string]$Pptx = "apresentacao_v3.pptx", [string]$Video = "..\demo\Demo V0 mute.mp4", [string]$Poster = "img\theme\demo_poster.png")
$pptxPath = (Resolve-Path $Pptx).Path; $videoPath = (Resolve-Path $Video).Path; $posterPath = (Resolve-Path $Poster).Path
$app = New-Object -ComObject PowerPoint.Application
$d = $app.Presentations.Open($pptxPath, 0, 0, 0)
foreach ($s in $d.Slides) { foreach ($sh in @($s.Shapes)) { if ($sh.Name -eq "video-slot") {
  $v = $s.Shapes.AddMediaObject2($videoPath, 0, -1, $sh.Left, $sh.Top, $sh.Width, $sh.Height)
  $v.Name = "demo-video"; $v.MediaFormat.SetDisplayPictureFromFile($posterPath); $sh.Delete()
  # tocar no clique, na sequência principal (msoAnimEffectMediaPlay=83, msoAnimTriggerOnPageClick=1)
  $seq = $s.TimeLine.MainSequence
  for ($k = $seq.Count; $k -ge 1; $k--) { if ($seq.Item($k).Shape.Name -eq "demo-video") { $seq.Item($k).Delete() } }
  for ($k = $s.TimeLine.InteractiveSequences.Count; $k -ge 1; $k--) { $is = $s.TimeLine.InteractiveSequences.Item($k); for ($j = $is.Count; $j -ge 1; $j--) { if ($is.Item($j).Shape.Name -eq "demo-video") { $is.Item($j).Delete() } } }
  [void]$seq.AddEffect($v, 83, 0, 1)
  Write-Output "video inserted on slide $($s.SlideIndex)"
} } }
$d.Save(); $d.Close()
