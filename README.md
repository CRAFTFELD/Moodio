# Moodio

> 운영 상태: 2026년 9월 3일 00시 00분 부로 서비스가 종료되었습니다.

Moodio는 사용자가 자연어로 입력한 기분과 상황을 분석하여 어울리는 Spotify 곡과 플레이리스트를 추천하는 웹 애플리케이션입니다.

예를 들어 `퇴근길에 지친 마음을 달래줄 감성적인 노래`와 같은 문장을 입력하면 Gemini가 분위기, 태그, 음악 검색어를 생성하고, 해당 검색어를 이용해 Spotify의 실제 곡과 플레이리스트를 찾아 보여줍니다.

## 프로젝트 목적

음악을 듣고 싶지만 정확한 곡명이나 장르를 떠올리기 어려운 사용자가 현재의 상황과 감정만으로 음악을 탐색할 수 있도록 하는 것이 목적입니다.

주요 목표는 다음과 같습니다.

- 자연어로 표현된 상황과 감정을 음악 검색 조건으로 변환합니다.
- AI 분석 결과를 실제 Spotify 음악 데이터와 연결합니다.
- 곡명, 아티스트, 앨범, 재생 시간과 플레이리스트 정보를 한 화면에서 제공합니다.
- 마음에 드는 곡을 브라우저에 저장하고 다시 확인할 수 있게 합니다.
- 데스크톱과 모바일에서 사용할 수 있는 반응형 화면을 제공합니다.

Moodio는 Spotify 계정에 로그인하거나 실제 Spotify 플레이리스트를 생성하는 서비스는 아닙니다. 추천 결과를 보여주고 Spotify 곡 또는 플레이리스트 페이지로 연결하는 방식으로 동작합니다.

## 주요 기능

- 상황과 기분을 자연어로 입력
- Gemini를 이용한 분위기, 태그 및 검색 키워드 생성
- Spotify 곡과 플레이리스트 검색
- 검색어 일치도와 인기도를 반영한 곡 정렬
- 중복 검색 결과 제거
- 곡 상세 정보 및 Spotify 링크 제공
- 추천 곡 저장 및 삭제
- 동일한 프롬프트의 최근 추천 결과 캐시

저장한 곡과 추천 캐시는 별도의 서버나 데이터베이스가 아니라 사용자 브라우저의 `localStorage`에 저장됩니다.

## 기술 스택

- React 18
- TypeScript
- Vite
- React Router
- Lucide React
- Gemini API
- Spotify Web API
- Node.js HTTP Server
- Railway

## 동작 구조

```text
사용자 프롬프트
    ↓
Gemini 분위기 분석
    ↓
제목 · 설명 · 분위기 태그 · Spotify 검색어 생성
    ↓
Spotify 곡 및 플레이리스트 검색
    ↓
결과 정렬 · 중복 제거
    ↓
추천 결과 표시 · 브라우저 저장
```

## 실행 전 준비

다음 프로그램과 API 자격 증명이 필요합니다.

- Node.js 18 이상
- npm
- Gemini API Key
- Spotify Developer App의 Client ID와 Client Secret

Gemini API 키는 [Google AI Studio](https://aistudio.google.com/)에서, Spotify 자격 증명은 [Spotify for Developers Dashboard](https://developer.spotify.com/dashboard)에서 발급할 수 있습니다.

## 설치

저장소를 복제하고 의존성을 설치합니다.

```bash
git clone https://github.com/CRAFTFELD/moodio.git
cd moodio
npm install
```

프로젝트 루트의 `.env.example`을 복사하여 `.env.local`을 만듭니다.

```bash
cp .env.example .env.local
```

Windows PowerShell에서는 다음 명령을 사용할 수 있습니다.

```powershell
Copy-Item .env.example .env.local
```

## 환경변수

`.env.local`을 다음과 같이 설정합니다.

```dotenv
VITE_GEMINI_API_KEY=your_gemini_api_key
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
VITE_SPOTIFY_ACCESS_TOKEN=
```

| 환경변수 | 용도 | 사용 시점 |
| --- | --- | --- |
| `VITE_GEMINI_API_KEY` | 사용자 프롬프트를 분석하는 Gemini API 키 | 빌드 시 필수 |
| `SPOTIFY_CLIENT_ID` | Spotify 액세스 토큰 발급 | Node 서버 실행 시 권장 |
| `SPOTIFY_CLIENT_SECRET` | Spotify 액세스 토큰 발급 | Node 서버 실행 시 권장 |
| `VITE_SPOTIFY_ACCESS_TOKEN` | Spotify 정적 액세스 토큰 | 프론트엔드 개발 서버 사용 시 선택 |
| `PORT` | Node 서버 포트 | 선택, 기본값 `4173` |

`VITE_`로 시작하는 값은 Vite 빌드 결과에 포함되어 브라우저에서 확인할 수 있습니다. 따라서 `VITE_GEMINI_API_KEY`와 `VITE_SPOTIFY_ACCESS_TOKEN`에 장기간 사용하는 민감한 운영 자격 증명을 넣지 않도록 주의해야 합니다.

## 권장 실행 방법

Spotify Client ID와 Client Secret을 서버에서 사용하려면 프로덕션 빌드를 만든 후 Node 서버를 실행합니다.

```bash
npm run build
npm start
```

브라우저에서 다음 주소로 접속합니다.

```text
http://localhost:4173
```

이 방식에서는 Node 서버가 정적 파일을 제공하고 `/api/spotify-token` 엔드포인트에서 Spotify 액세스 토큰을 발급합니다. Spotify Client Secret은 브라우저에 전달되지 않습니다.

다른 포트를 사용하려면 `PORT` 환경변수를 설정합니다.

```powershell
$env:PORT=3000
npm start
```

## 프론트엔드 개발 서버 실행

화면을 빠르게 수정할 때는 Vite 개발 서버를 사용할 수 있습니다.

```bash
npm run dev
```

기본 설정의 Vite 개발 서버는 `/api/spotify-token`을 Node 서버로 전달하지 않습니다. 따라서 이 방식으로 Spotify 검색까지 확인하려면 `.env.local`의 `VITE_SPOTIFY_ACCESS_TOKEN`에 유효한 임시 액세스 토큰을 설정해야 합니다.

Spotify 액세스 토큰은 만료되므로 동작하지 않으면 새로운 토큰으로 교체해야 합니다. 정적 토큰 방식은 개발 확인 용도로만 사용하고 배포 환경에서는 Client ID와 Client Secret을 사용하는 방식을 권장합니다.

## 사용 가능한 명령

```bash
npm run dev      # Vite 개발 서버 실행
npm run build    # TypeScript 검사 및 프로덕션 빌드
npm run preview  # Vite 빌드 결과 미리보기
npm start        # Node 서버로 dist와 Spotify 토큰 API 제공
```

`npm run preview`도 정적 미리보기 서버만 실행하므로 Spotify 토큰 API를 제공하지 않습니다.

## 화면 경로

| 경로 | 설명 |
| --- | --- |
| `/` | 서비스 소개와 사용 예시 |
| `/maker` | 상황 및 기분 입력 |
| `/result` | AI 분석과 추천 결과 |
| `/saved` | 브라우저에 저장한 곡 |
| `/track/:id` | 곡 상세 정보 |

## 프로젝트 구조

```text
Moodio/
├─ src/
│  ├─ components/     재사용 UI 컴포넌트
│  ├─ context/        추천 및 저장곡 전역 상태
│  ├─ data/           예시 프롬프트
│  ├─ pages/          라우트별 화면
│  ├─ services/       Gemini 및 Spotify API 연동
│  ├─ utils/          표시 형식 유틸리티
│  ├─ App.tsx         애플리케이션 라우팅
│  └─ main.tsx        React 진입점
├─ server.mjs         정적 파일 및 Spotify 토큰 서버
├─ railway.json       Railway 빌드 및 실행 설정
├─ vite.config.ts     Vite 설정
└─ package.json       의존성과 실행 명령
```

## Railway 배포

저장소에는 Railway용 설정이 포함되어 있습니다.

- 빌드 명령: `npm run build`
- 시작 명령: `npm start`
- 실패 시 최대 10회 재시작

Railway 환경변수에 다음 값을 설정해야 합니다.

```dotenv
VITE_GEMINI_API_KEY=your_gemini_api_key
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
```

`VITE_GEMINI_API_KEY`는 빌드 단계에서 필요하므로 Railway의 빌드 환경에서도 사용할 수 있어야 합니다.

## 보안 주의사항

- `.env.local`을 Git에 커밋하지 마세요.
- 실제 API 키나 Client Secret을 README, Issue, 로그에 기록하지 마세요.
- 서비스 운영을 종료하거나 키가 노출되었다면 Gemini 키와 Spotify 자격 증명을 즉시 폐기하거나 교체하세요.
- 배포 환경에서는 `VITE_SPOTIFY_ACCESS_TOKEN` 대신 서버의 Spotify Client Credentials 방식을 사용하세요.
