# Render에서 TextRPG 개인 편집기 실행

**원본 로컬 편집기**는 이전처럼 `node tools/editor/server.js --open`으로 실행합니다. 새 Render 서버는 별개의 진입점입니다.

## 첫 배포

1. Render Dashboard에서 New → Blueprint를 선택하고 `KmYgGu/TextRPG`의 main 브랜치를 연결합니다. `render.yaml`은 무료 Node 웹 서비스 1개를 정의합니다.
2. [GitHub 세밀한 액세스 토큰 발급](https://github.com/settings/personal-access-tokens/new)에서 Resource owner: KmYgGu, Only select repositories: TextRPG, Contents: Read and write를 선택합니다. Metadata 읽기는 기본입니다.
3. Render의 비공개 환경 변수 입력란에 `GITHUB_TOKEN`과 새로운 편집기 비밀번호 `EDITOR_PASSWORD`(12자 이상)를 직접 입력합니다. `SESSION_SECRET`은 Blueprint가 무작위 생성합니다. 토큰이나 비밀번호를 소스, GitHub, 채팅에 붙여넣지 마세요.
4. Free 플랜을 확인하고 배포합니다. 배포 상태가 Live가 되면 Render가 제공하는 HTTPS 주소를 열어 브라우저 로그인 창에서 사용자 이름 editor와 비밀번호로 로그인하세요.

## 저장과 동기화

- 모든 편집 API와 게임 시험은 HTTP Basic 인증(사용자 이름 editor, 비밀번호 EDITOR_PASSWORD) 뒤에만 이용할 수 있습니다. 쿠키나 로그인 세션은 사용하지 않습니다. 서버의 환경 변수에서 토큰을 읽으며 브라우저로 토큰을 보내지 않습니다.
- 저장 버튼으로 데이터 유효성 검사, 변경 버전 비교, 변경된 파일만 단일 Git 커밋으로 저장합니다. 다른 기기에서 저장한 경우 덮지 않고 원본 변경 오류가 표시됩니다.
- 그림 업로드도 GitHub에 저장합니다. GitHub의 main 브랜치가 원본이며 기존 GitHub Pages에도 일반적인 배포 과정을 통해 반영됩니다. 저장소는 현재 공개 상태이므로 변경한 이야기와 업로드한 이미지는 공개될 수 있습니다.
- PC에서 작업 재개 전에 `git pull --ff-only`로 최신 변경을 받으세요. 로컬 변경이 충돌하면 자동 덮어쓰지 마세요.
- Render 무료 인스턴스가 재시작해도 원본 이야기는 GitHub에 남습니다. 15분 이상 사용하지 않으면 절전되어 첫 접속에 시간이 걸릴 수 있습니다.
- 이야기 데이터만 변경할 때는 Render 자동 재배포를 피합니다. 엔진 파일과 편집기 변경은 자동 배포하도록 구성했습니다.
- 연결 토큰 만료나 비밀번호 변경은 Render 설정(Environment)에서 처리합니다. GitHub 토큰 권한을 삭제하려면 GitHub 토큰 관리 화면에서 revoke 하세요.

로컬 테스트: `node tools/editor/render-api.test.mjs` (GitHub 저장은 모의 처리, 원본 파일 미수정). 기존 편집기: `node tools/editor/editor.test.js`.
