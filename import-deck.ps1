param([Parameter(Mandatory)][string]$PowerPoint)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$deck = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $PowerPoint))
function Read-Part($path) {
    $reader = [IO.StreamReader]::new($deck.GetEntry($path).Open())
    try { [xml]$reader.ReadToEnd() } finally { $reader.Dispose() }
}
function Child($node, $name) {
    if ($node) { $node.SelectSingleNode("./*[local-name()='$name']") }
}
function Color($parent, $fallback = 'none') {
    $color = Child (Child $parent 'solidFill') 'srgbClr'
    if ($color) { return '#' + $color.val }
    return $fallback
}
function Px($value) { [math]::Round(([double]$value / 9525), 3) }
try {
    foreach ($entry in $deck.Entries | Where-Object FullName -like 'ppt/media/*') {
        $dest = Join-Path "$PSScriptRoot/assets" $entry.Name
        [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $dest, $true)
    }
    $slides = foreach ($number in 1..17) {
        $slide = Read-Part "ppt/slides/slide$number.xml"
        $rel = Read-Part "ppt/slides/_rels/slide$number.xml.rels"
        $media = @{}
        foreach ($item in $rel.Relationships.Relationship) {
            if ($item.Type -like '*/image') { $media[$item.Id] = [IO.Path]::GetFileName($item.Target) }
        }
        $common = Child $slide.DocumentElement 'cSld'
        $background = Color (Child (Child $common 'bg') 'bgPr') '#151B22'
        $shapes = foreach ($item in (Child $common 'spTree').ChildNodes) {
            $properties = Child $item 'spPr'
            $transform = Child $properties 'xfrm'
            if (!$transform) { continue }
            $position = Child $transform 'off'
            $size = Child $transform 'ext'
            $line = Child $properties 'ln'
            $body = Child $item 'txBody'
            $bodyProperties = Child $body 'bodyPr'
            $paragraphs = foreach ($paragraph in $body.ChildNodes | Where-Object LocalName -eq 'p') {
                $format = Child $paragraph 'pPr'
                $runs = foreach ($part in $paragraph.ChildNodes | Where-Object LocalName -eq 'r') {
                    $formatRun = Child $part 'rPr'
                    $defaults = Child $format 'defRPr'
                    $textNode = Child $part 't'
                    @{
                        text = $textNode.InnerText
                        size = if ($formatRun.sz) { [double]$formatRun.sz / 75 } elseif ($defaults.sz) { [double]$defaults.sz / 75 } else { 20 }
                        color = Color $formatRun (Color $defaults '#151B22')
                        font = if (Child $formatRun 'latin') { (Child $formatRun 'latin').typeface } else { (Child $defaults 'latin').typeface }
                        bold = '1' -in @($formatRun.b, $defaults.b)
                        italic = '1' -in @($formatRun.i, $defaults.i)
                        spacing = if ($formatRun.spc) { [double]$formatRun.spc / 75 } elseif ($defaults.spc) { [double]$defaults.spc / 75 } else { 0 }
                    }
                }
                if ($runs) { @{ after = [double](Child (Child $format 'spcAft') 'spcPts').val / 75; align = $format.algn; rtl = $format.rtl -eq '1'; runs = @($runs) } }
            }
            $blip = Child (Child $item 'blipFill') 'blip'
            $image = if ($blip) { $media[$blip.GetAttribute('embed', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')] }
            @{
                x = Px $position.x; y = Px $position.y; w = Px $size.cx; h = Px $size.cy
                rotation = [double]$transform.rot / 60000
                flipX = $transform.flipH -eq '1'; flipY = $transform.flipV -eq '1'
                geometry = (Child $properties 'prstGeom').prst
                fill = Color $properties; stroke = Color $line
                strokeWidth = if ($line.w) { Px $line.w } else { 1 }
                anchor = $bodyProperties.anchor
                padding = @('tIns','rIns','bIns','lIns' | ForEach-Object {
                    if ($bodyProperties -and $bodyProperties.HasAttribute($_)) { Px $bodyProperties.GetAttribute($_) }
                    else { 0 }
                })
                image = $image
                paragraphs = @($paragraphs)
            }
        }
        @{ background = $background; shapes = @($shapes) }
    }
    $json = ConvertTo-Json -InputObject @($slides) -Depth 12 -Compress
    [IO.File]::WriteAllText("$PSScriptRoot/assets/deck.js", "window.CAUSAL_DECK = $json;`n", [Text.UTF8Encoding]::new($false))
} finally { $deck.Dispose() }

