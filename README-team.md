# Study Pet Pomodoro (과목별 학습 포모도로 타이머 & 포켓몬 펫 성장 웹 서비스)

과목별 집중 학습 시간을 측정하고, 누적된 학습 시간과 획득 코인에 따라 포켓몬 펫이 성장하는 React 기반 학습 관리 웹 애플리케이션이다.

---

## 배포 및 저장소 링크
- **Vercel Live Demo:** https://team-pomodoro-react-app.vercel.app/
- **Team GitHub Repository:** https://github.com/oss-timer-project/team_pomodoro-react-app

---

## 팀원 및 역할 분담
- 나한나: 기존 오픈소스 컴포넌트·데이터 흐름 분석, F3 기본 기능(과목 선택 및 시간 누적) 구현, 14주차 상점·코인 로직 개발
- 김하은: PokéAPI 탐색·테스트 및 연동 모듈(`src/api/pokemonApi.js`) 구현, GitHub 협업 및 Vercel 배포 환경 구축, 14주차 펫 진화 UI 개발

---

## 원본 오픈소스 출처 및 라이선스
- **원본 오픈소스:** [astroud/pomodoro-react-app](https://github.com/astroud/pomodoro-react-app)
- **라이선스:** MIT License (원본 프로젝트의 `LICENSE` 파일과 저작권 표기를 그대로 유지하며 확장 개발합니다.)

---

## 로컬 실행 방법
```bash
# 1. 팀 저장소 클론
git clone [https://github.com/oss-timer-project/team_pomodoro-react-app.git](https://github.com/oss-timer-project/team_pomodoro-react-app.git)
cd team_pomodoro-react-app

# 2. 의존성 패키지 설치
npm install

# 3. 개발 서버 실행 (http://localhost:3000)
npm start

(# 4. 프로덕션 빌드 테스트
npm run build)



## AI 활용 내역 (13주차 기준)_김하은
활용 도구: 생성형 AI (Gemini)
활용 목적 및 범위: react-scripts 4.0.1과 Vercel 최신 Node.js 환경 간의 postcss 빌드 충돌 원인 분석 및 해결 방안 도출