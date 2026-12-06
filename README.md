# Yusuke Nagayoshi Portfolio

Product Designer Yusuke Nagayoshi のポートフォリオサイトです。

GitHub Pages で公開する静的サイトとして構成しています。`main` ブランチへの push 後、GitHub Pages の公開設定で選択したURLに反映されます。

## Selected Projects の共通モーダル

WEB・展示会は、`public/project-dialog.js` が生成する一つの `ProjectDialog` インスタンスを共有します。
外観とレスポンシブ設定は `public/project-dialog.css`、案件ごとの文章・メタ情報・画像は `public/project-data.js` で管理します。
案件IDで背景・枠・閉じるボタンなどを個別上書きせず、共通コンポーネントを変更してください。
既存の `#web-renewal-modal` / `#exhibition-modal` URLは引き続き利用できます。
