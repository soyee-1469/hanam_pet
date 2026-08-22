# 이용약관 · 개인정보 문서 (HTML / JSON)

첨부 Word 원문을 그대로 옮긴 정적 문서입니다. 문구 추가·변경 없음.

레이아웃만 두 가지입니다.

- `public/legal/ui/` — 앱 톤 UI/UX (조항 카드, 모바일은 표 행을 카드로)
- `public/legal/doc/` — 원문 표 유지 (격자 표, `·` 문단)

문서 JSON(`terms.json` 등)에는 문구만 있습니다. 색·표 규칙은 `public/legal/design.json` 입니다.

- HTML: 디자인까지 입혀 둔 미리보기
- 문서 JSON: 내용만
- `design.json`: JSON을 네이티브로 그릴 때 쓰는 디자인

앱에서는 WebView로 HTML을 열지 않습니다.

`python3 scripts/extract-legal-docx.py` 후 `npm run legal:html` 로 다시 만듭니다.

## 파일

| 문서 | UI/UX | 문서형(표) | JSON |
|------|-------|------------|------|
| 이용약관 | `public/legal/ui/terms.html` | `public/legal/doc/terms.html` | `public/legal/terms.json` |
| 개인정보처리방침 | `public/legal/ui/privacy.html` | `public/legal/doc/privacy.html` | `public/legal/privacy.json` |
| 개인정보 수집·이용 동의서 | `public/legal/ui/privacy-consent.html` | `public/legal/doc/privacy-consent.html` | `public/legal/privacy-consent.json` |
| 민감정보 수집·이용 동의서 | `public/legal/ui/sensitive-consent.html` | `public/legal/doc/sensitive-consent.html` | `public/legal/sensitive-consent.json` |

목록: `public/legal/index.html`

제출할 때는 아래 HTML 주소만 주면 됩니다. 페이지에는 문서 본문만 있습니다.

`raw.githack.com` 은 GitHub 파일을 브라우저에서 HTML로 열어 주는 주소입니다. Vercel이 사주 저장소에 연결돼 있어 임시로 씁니다.

## GitHub에서 바로 여는 주소

브랜치 `cursor/legal-html-json-17a0` 기준입니다.

### UI/UX

- https://raw.githack.com/soyee-1469/hanam_pet/cursor/legal-html-json-17a0/public/legal/ui/terms.html
- https://raw.githack.com/soyee-1469/hanam_pet/cursor/legal-html-json-17a0/public/legal/ui/privacy.html
- https://raw.githack.com/soyee-1469/hanam_pet/cursor/legal-html-json-17a0/public/legal/ui/privacy-consent.html
- https://raw.githack.com/soyee-1469/hanam_pet/cursor/legal-html-json-17a0/public/legal/ui/sensitive-consent.html

### 문서형(표)

- https://raw.githack.com/soyee-1469/hanam_pet/cursor/legal-html-json-17a0/public/legal/doc/terms.html
- https://raw.githack.com/soyee-1469/hanam_pet/cursor/legal-html-json-17a0/public/legal/doc/privacy.html
- https://raw.githack.com/soyee-1469/hanam_pet/cursor/legal-html-json-17a0/public/legal/doc/privacy-consent.html
- https://raw.githack.com/soyee-1469/hanam_pet/cursor/legal-html-json-17a0/public/legal/doc/sensitive-consent.html
