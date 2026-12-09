# 天気ウィジェット

完成イメージに沿った3区画の天気ウィジェットです。日付、英語3文字の曜日、天気アイコン、現在気温（℃）、今日の降水確率（%）を表示します。数字・記号・曜日は `characters/` の画像を使用し、天気アイコンは `weather_icons/` の GIF を予報に合わせて切り替えます。

初期地点は稲城市です。「場所を設定」から地名を検索すると、その地点を保存して表示します。天気と地名検索にはインターネット接続が必要です。

## Notion で使う

`index.html` と同じフォルダ内の `app.js`、`style.css`、`characters/`、`weather_icons/` をまとめて静的 Web ホスティングに公開し、公開したページの URL を Notion の `/embed` ブロックに貼り付けてください。ウィジェットは埋め込み幅に合わせてサイズが変わります。

## ローカルで表示する

このフォルダで `python3 -m http.server 8000` を実行し、ブラウザで `http://localhost:8000` を開きます。

Weather data: [Open-Meteo](https://open-meteo.com/)
