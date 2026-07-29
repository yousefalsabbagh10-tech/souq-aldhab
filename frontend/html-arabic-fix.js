export default function htmlArabicFix() {
  return {
    name: 'html-arabic-fix',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(/<title>.*<\/title>/i, '<title>\u0633\u0648\u0642 \u0627\u0644\u0630\u0647\u0628 \u2014 \u0627\u0644\u0645\u0646\u0638\u0648\u0645\u0629 \u0627\u0644\u0623\u0645\u0646\u064a\u0629 \u0627\u0644\u0645\u0631\u0643\u0632\u064a\u0629</title>')
        .replace(/content="[^"]*"/i, 'content="\u0633\u0648\u0642 \u0627\u0644\u0630\u0647\u0628"')
    }
  }
}