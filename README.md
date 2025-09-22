# AI Reverse Subtitle Translation

AI 기반 자막 번역 웹 애플리케이션으로, YouTube 동영상이나 업로드된 비디오 파일에서 자막을 추출하고 다중 언어 번역 및 톤 조정 기능을 제공합니다.

## 주요 기능

- 🎬 **YouTube URL 지원**: YouTube 동영상에서 자동 자막 추출
- 📁 **파일 업로드**: 직접 자막 파일 (SRT, VTT) 업로드
- 🌐 **다중 언어 번역**: 소스 → 중간 언어 → 타겟 언어 순차 번역
- 🎭 **AI 톤 조정**: 대화체, 다큐멘터리, 공포, 유머 등 다양한 톤 스타일
- 📄 **다양한 출력 형식**: SRT, VTT, ASS 형식 지원
- 🔄 **실시간 진행률**: 번역 작업 실시간 모니터링

## 기술 스택

### Frontend
- React 18 + TypeScript
- Vite (빌드 도구)
- Tailwind CSS + shadcn/ui
- TanStack React Query (상태 관리)
- Wouter (라우팅)

### Backend
- Express.js + TypeScript
- Drizzle ORM + PostgreSQL
- OpenAI API (GPT 모델)
- Multer (파일 업로드)
- yt-dlp (YouTube 처리)

## 설치 및 설정

### 1. 저장소 클론 및 의존성 설치

```bash
git clone <repository-url>
cd AIReverseSub
npm install
```

### 2. 환경 변수 설정

`.env.example` 파일을 `.env`로 복사하고 필요한 값들을 설정하세요:

```bash
cp .env.example .env
```

`.env` 파일에서 다음 값들을 설정하세요:

```env
# PostgreSQL 데이터베이스 URL
DATABASE_URL=postgresql://username:password@localhost:5432/ai_reverse_sub

# OpenAI API 키 (https://platform.openai.com/api-keys에서 발급)
OPENAI_API_KEY=your_openai_api_key_here

# 서버 포트 (기본값: 5000)
PORT=5000
NODE_ENV=development
```

### 3. 데이터베이스 설정

PostgreSQL 데이터베이스를 준비하고 스키마를 적용하세요:

```bash
# 데이터베이스 스키마 푸시
npm run db:push
```

### 4. 시스템 의존성 설치

YouTube 동영상 처리를 위해 `yt-dlp`가 필요합니다:

**Windows:**
```bash
# Chocolatey 사용
choco install yt-dlp

# 또는 pip 사용
pip install yt-dlp
```

**macOS:**
```bash
brew install yt-dlp
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt update && sudo apt install yt-dlp

# 또는 pip 사용
pip install yt-dlp
```

## 실행 방법

### 개발 모드

```bash
npm run dev
```

개발 서버가 `http://localhost:5000`에서 실행됩니다.

### 프로덕션 빌드

```bash
npm run build
npm start
```

## API 엔드포인트

- `POST /api/translation-jobs` - 새 번역 작업 생성
- `GET /api/translation-jobs/:id` - 번역 작업 상태 조회
- `GET /api/translation-jobs` - 모든 번역 작업 목록
- `POST /api/upload-subtitle` - 자막 파일 직접 업로드

## 지원 언어

- 영어 (English)
- 한국어 (Korean)
- 일본어 (Japanese)
- 중국어 (Chinese)
- 스페인어 (Spanish)
- 태국어 (Thai)
- 베트남어 (Vietnamese)
- 인도네시아어 (Bahasa Indonesia)
- 말레이어 (Bahasa Melayu)
- 힌디어 (Hindi)

## 톤 스타일

- **자연스러운 대화체**: 일상적인 대화 톤
- **다큐멘터리**: 정보 전달에 적합한 공식적 톤
- **공포/스릴러**: 긴장감과 공포감을 강조
- **유머러스**: 재미있고 가벼운 톤
- **커스텀**: 사용자 정의 톤 스타일

## 문제 해결

### 일반적인 문제들

1. **데이터베이스 연결 오류**
   - `DATABASE_URL`이 올바르게 설정되었는지 확인
   - PostgreSQL 서버가 실행 중인지 확인

2. **OpenAI API 오류**
   - `OPENAI_API_KEY`가 유효한지 확인
   - API 사용량 한도를 확인

3. **YouTube 다운로드 오류**
   - `yt-dlp`가 최신 버전인지 확인: `yt-dlp --update`
   - 네트워크 연결 상태 확인

4. **포트 충돌**
   - `.env` 파일에서 `PORT` 값을 변경

## 라이선스

MIT License

## 기여하기

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
