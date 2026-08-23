# 하남이네 힐링펫

Expo Router · React Native · TypeScript · NativeWind

## 실행

```bash
cd "/Users/ymy/작업/하남이네/healing-pet"
npm start
```

- `i` — iOS 시뮬레이터
- `a` — Android 에뮬레이터
- `w` — 웹

## 웹 배포

Vercel(`hanam-pet.vercel.app`)은 현재 **사주 저장소**에 연결되어 있습니다.  
하남펫 약관·개인정보 문서는 Vercel이 아니라 GitHub에서 올립니다. 경로는 [`docs/legal.md`](./docs/legal.md).

```bash
# 로컬에서 웹 빌드만 확인
npm run export:web
npx serve dist
```

## 이용약관 · 개인정보 문서

첨부 Word 원문 그대로의 HTML / JSON은 `public/legal/` 에 있습니다. 목록은 [`docs/legal.md`](./docs/legal.md).

## 현재 구현

- **나의 펫 (Home)** — `app/(tabs)/index.tsx`
- 나머지 탭은 placeholder

## 컬러 (Affectionate Story)

| 이름 | 값 |
|------|-----|
| Warm Beige | `#F5EDE3` |
| Coral Orange | `#E8956A` |
| Soft Yellow | `#F5D76E` |
| Cocoa Brown | `#5C4033` |
