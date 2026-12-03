# Emotion diary - 감정 일기

[[Emotion diary 홈페이지](https://doryjyeon.github.io/UIUX_programming/)]

테스트 전 확인 사항
- 프로토타입 구현 상태로 회원가입 기능은 실제로 구현되지 않았습니다.
- 파일을 직접 열어 확인할 경우 로그인 상태 확인이 정상적으로 작동하지 않을 수 있습니다. Live Server 또는 아래 웹페이지를 통해 확인해 주세요.

[[더미 데이터 생성 페이지](https://doryjyeon.github.io/UIUX_programming/)]
- 더미 데이터 생성 페이지는 테스트 데이터를 생성하기 위한 페이지이므로 홈페이지에서 접근할 수 있는 이동 경로가 없습니다.

## 13주차 
1. 시작 조건 : 로그인 후 일기 작성 팝업에서 일기 내용을 작성하는 상황
2. 행동 : 일기 내용 작성 중 브라우저 새로고침
3. 기대 결과 : 팝업 내 기존 입력 값 및 작성 중인 일기 내용이 유지됨
4. 실제 결과 : 새로고침 시 일기 작성 팝업이 초기화되고 닫힌 상태로 표시됨
5. 예상 사용자 영향 : 작성 중인 내용이 사라져 다시 입력해야 하므로 시간과 불편함이 발생함
6. 재확인 기준 : 수정 후 일기 작성 팝업을 열면 '작성 중인 내용이 복구되었습니다.'라는 안내가 표시되며 옆에 내용 초기화 버튼이 추가됨. 내용 초기화 버튼 클릭 시 일기 작성 팝업 첫 화면으로 이동하고 입력했던 내용이 모두 지워짐.
7. 수정 : 일기 작성 시 입력값과 작성 단계를 sessionStorage에 저장하고, 팝업을 다시 열면 복구 안내와 내용 초기화 버튼이 보여지도록 수정
8. QA 재확인 : 1~4단계에서 새로고침 후 입력값과 작성 단계가 정상적으로 복구되는지, 복구된 내용에 이어서 작성하고 다음 단계로 이동할 수 있는지 확인
9. 다른 경로 : 내용 초기화 버튼 클릭 시 내용이 모두 지워지고 팝업 첫 화면으로 이동. 팝업 첫 화면에서 작성 취소 버튼을 클릭하거나 최종 저장에 성공하면 임시 저장 데이터를 삭제하도록 처리
10. 사용자 테스트 A-E
<img width="1588" height="2246" alt="page-01" src="https://github.com/user-attachments/assets/2c2f8ef4-2fc2-42f7-9cac-19cb18fa8426" />
<img width="1588" height="2246" alt="page-02" src="https://github.com/user-attachments/assets/5f1dd3af-c1f6-4beb-a0b3-d46e4cf532a5" />
<img width="1588" height="2246" alt="page-03" src="https://github.com/user-attachments/assets/52ae8486-8a52-47d7-af6d-f7bcdedc3825" />
<img width="1588" height="2246" alt="page-04" src="https://github.com/user-attachments/assets/82f8828e-e3e5-4130-a7ab-a466f09bbb1d" />


<img width="1588" height="2246" alt="page-01" src="https://github.com/user-attachments/assets/ae61a4fb-40d1-45a3-854a-07370f26a68b" />
<img width="1588" height="2246" alt="page-02" src="https://github.com/user-attachments/assets/9c455628-cb72-4ece-8739-8b2ce190bbb1" />
<img width="1588" height="2246" alt="page-03" src="https://github.com/user-attachments/assets/96168bd1-450a-42d6-ad9a-c8957723cba2" />

테스트 이미지

<img width="3056" height="3056" alt="test-ima" src="https://github.com/user-attachments/assets/30ec6cd9-c5d4-4aad-a213-4ba6127029b7" />

