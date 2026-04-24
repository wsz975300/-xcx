$root = 'd:\wx-----xaiocxxiangmu\fanyi\assets\icons'
New-Item -ItemType Directory -Force -Path $root | Out-Null

Add-Type -AssemblyName System.Drawing

function New-Icon {
  param(
    [string]$path,
    [string]$color,
    [string]$kind
  )

  $bmp = New-Object System.Drawing.Bitmap 81, 81
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::Transparent)

  $pen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml($color), 4)
  $pen.StartCap = 'Round'
  $pen.EndCap = 'Round'
  $pen.LineJoin = 'Round'

  if ($kind -like 'search*') {
    $g.DrawEllipse($pen, 18, 18, 32, 32)
    $g.DrawLine($pen, 44, 44, 60, 60)
  }
  else {
    $g.DrawRectangle($pen, 18, 18, 36, 34)
    $g.DrawLine($pen, 18, 52, 18, 22)
    $g.DrawLine($pen, 26, 30, 48, 30)
    $g.DrawLine($pen, 26, 40, 44, 40)
  }

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
  $pen.Dispose()
}

New-Icon "$root\search.png" '#8A8F99' 'search'
New-Icon "$root\search-active.png" '#5B7CFA' 'search'
New-Icon "$root\book.png" '#8A8F99' 'book'
New-Icon "$root\book-active.png" '#5B7CFA' 'book'

Write-Output 'icons created'
