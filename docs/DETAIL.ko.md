# Baize Memory (백택 기억) — DeepSeek Harness

**Your memory, becoming a second you.**

개인과 팀을 위한 **Multi AI Memory layer** 공식 DeepSeek Harness 플러그인입니다. 한 번 연결하면 DSH와 다른 AI 도구가 하나의 비공개 기억 체계를 공유하며 **Memory Spaces**, **액티브 Hook**, 기억 프로필, 지식 그래프, Skills, 보유 자산, 이시점 조회(`as_of`)를 사용할 수 있습니다.

## 핵심 기능

- **Memory Spaces (개인 및 팀 분리)**: `space` 도구로 개인 공간과 팀 공유 프로젝트 공간을 전환하며, 읽기 전용/동결 제어와 프라이버시 경계를 제공합니다.
- **기억 프로필·순시 기억·데일리 기억**: 중요한 사실을 즉시 저장하고 시간대와 구독 주기에 맞춰 자동 중복 제거 및 정착합니다.
- **기억 충돌 조정 및 강화**: 신구 사실이 모순되면 덮어쓰지 않고 나란히 제시해 사용자가 직접 결정하며, 변동성이 큰 핵심 항목을 빠르게 확인합니다.
- **지식 그래프·Skills·보유 자산**: 인물/프로젝트/규칙 관계, 재사용 가능한 Skills, 기기·도메인·구독 등 자산 인덱스(`asset`)를 체계화합니다.
- **이시점 조회(`as_of`) 및 액티브 Hook**: 과거 시점의 유효 기억 스냅샷을 조회할 수 있으며, 노이즈·비밀키 필터링과 함께 컨텍스트를 자동 동기화합니다.

## 통합 MCP 도구 (9 tools · 2 resources · 2 prompts)

`memory_index` · `memory_search` · `memory_get` · `memory_write` · `memory_forget` · `skill` · `asset` · `space` · `baize_manage`

- **Resources**: `baize://index`, `baize://profile/core`
- **Prompts**: `baize_catchup`, `baize_review`

## 설치 및 설정

1. DeepSeek Harness에서 **Plugins → 플러그인 추가**를 열고 **npm 공식 저장소**에서 **`dsh-baize-memory`**를 설치합니다(또는 `dsh plugin --profile web add dsh-baize-memory`).
2. [baizememory.com/#/mcp](https://baizememory.com/#/mcp)에서 전용 API 키를 발급합니다(`1 dedicated key = 1 slot`; MCP 호출과 Recall은 월간 한도 없음, 남용 방지 속도 제한만 적용).
3. **Plugins → dsh-baize-memory**에 키를 입력해 저장하고 환경 변수 `BAIZE_API_KEY`를 설정합니다.

## 개인정보 및 라이선스

기억 데이터의 소유권은 사용자 본인에게 있습니다. 공개 모델 학습, 판매, 타 사용자 공유를 하지 않습니다. 자세한 내용은 [개인정보 처리방침](https://baizememory.com/#/privacy) 및 [이용약관](https://baizememory.com/#/terms)을 참고하세요.

본 플러그인은 오픈소스가 아닌 공식 독점 소프트웨어입니다. 승인된 계정으로 일상 업무 및 내부 상업적 활용은 허용되며, 사전 서면 허가 없이 사칭·수정·재판매·유료 호스팅·재배포할 수 없습니다. 자세한 내용은 `LICENSE`를 참고하세요.

문의: <contact@baizememory.com> · 공식 사이트: [baizememory.com](https://baizememory.com)
