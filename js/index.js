const menuToggleBtn = document.querySelector("#menuToggleBtn");
const menuIcon = menuToggleBtn.querySelector("i");
const menuLinks = document.querySelectorAll("#mainNav a");
const sections = document.querySelectorAll("main section");
const signupForm = document.querySelector("#signup");
const password = signupForm.querySelector("#password");
// 팝업 Elements =====================
const popupEl = document.querySelector("#popup");
const loginContainer = document.querySelector("#loginContainer");
const writeDiaryContainer = document.querySelector("#writeDiaryContainer");
const writeDiaryPopup = document.querySelector("#writeDiaryPopup");
// 로그인 때 사용
const loginEmail = document.querySelector("#loginEmail");
const testEmail = "test_mail@google.com";
const testPassword = "abc123!!";
const loginPassword = document.querySelector("#loginPassword");
// 일기 작성 시 사용
const selectDate = document.querySelector("#selectDate");
const selectDateError = document.querySelector("#selectDateError");
const feelList = document.querySelector("#feelList");
const selectFeel = document.querySelector("#selectFeel");
const writeTitle = document.querySelector("#writeTitle");
const useTitleDate = document.querySelector("#useTitleDate");
const writeTitleCount = document.querySelector("#writeTitleCount");
const writeTitleError = document.querySelector("#writeTitleError");
const writeDiaryTextarea = document.querySelector("#writeDiaryTextarea");
const writeTextareaMent = document.querySelector("#writeTextareaMent");
const writeTextareaLength = document.querySelector("#writeTextareaLength");
// 일기 작성 시 이전, 다음 버튼
const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");
const cancelBtn = document.querySelector("#cancelBtn");
// 임시 저장(복구용)
const draftKey = "diaryWriteDraft";
const draftNotice = document.querySelector("#draftNotice");
const draftStatus = document.querySelector("#draftStatus");
const restartDraftBtn = document.querySelector("#restartDraftBtn");
// 현재 작성 단계: 날짜 0, 감정 1, 제목 2, 내용 3, 확인 4
let currentWriteStep = 0;
// 복구·초기화 중 불필요한 임시 저장을 방지
let isRestoringDraft = false;

// 비밀번호 유효성 정규식
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;

// 회원 가입 시 서비스 수신 동의
let subscribed = false;
// 로그인 후 이동할 페이지 구분
let moveLoginAfter = false;
// 팝업 focus
let previousFocus = null;

// 메뉴 open/close
function setMenu(open) {
    document.querySelector("#header").classList.toggle("is-open", open);
    document.querySelector("#headerNav").classList.toggle("is-open", open);
    document.querySelector("#mainNav").classList.toggle("is-open", open);

    menuToggleBtn.setAttribute("aria-expanded", String(open));
    menuToggleBtn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");

    menuIcon.classList.toggle("bi-list", !open);
    menuIcon.classList.toggle("bi-x-lg", open);
}

// 메뉴 open/close 버튼
menuToggleBtn.addEventListener("click", () => {
    const isOpen = menuIcon.classList.contains("bi-x-lg");
    setMenu(!isOpen);
});

// 화면 크기가 바뀌면 메뉴 상태 동기화
window.matchMedia("(max-width: 900px)").addEventListener("change", () => setMenu(false));

// 메뉴 클릭 시 해당 영역으로 이동하고 모바일 메뉴 화면 닫기
menuLinks.forEach(link => {
    link.addEventListener("click", () => {
        setMenu(false);
    });
});

// 현재 영역에 해당하는 메뉴 표시 & title 변경
function setCurrentMenu(id) {
    const h2Title = document.querySelector(`#${id} > h2`)?.textContent.trim() || "홈";
    document.title = h2Title + " | Emotion diary";

    menuLinks.forEach(link => {
        if (link.hash === `#${id}`) {
            link.setAttribute("aria-current", "location");
            link.classList.add("is-current");

            // 현재 메뉴에 맞춰 title 변경
        } else {
            link.removeAttribute("aria-current");
            link.classList.remove("is-current");
        }
    });
}

// 상단에서 70px 이하 영역 진입했을 때 현재 메뉴 변경
function updateCurrentMenu() {
    const targetY = 70;
    let currentSection = sections[0];

    sections.forEach(section => {
        if (section.getBoundingClientRect().top <= targetY) {
            currentSection = section;
        }
    });

    // 페이지 맨 아래에 도달하면 마지막 섹션 선택
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        currentSection = sections[sections.length - 1];
    }

    if (currentSection) {
        setCurrentMenu(currentSection.id);
    }
}

window.addEventListener("scroll", updateCurrentMenu);
window.addEventListener("resize", updateCurrentMenu);
updateCurrentMenu();

// 날짜 생성
function getDate(day = 0) {
    const date = new Date();
    date.setDate(date.getDate() + day);

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
}

document.addEventListener("DOMContentLoaded", () => {
    // 일기 작성 팝업 오늘 이후 날짜 막기
    selectDate.max = getDate();
});

// 로그인 확인
function checkLoginCookie() {
    return document.cookie.split("; ").some(cookie => cookie.startsWith("login="));
}

// 회원 가입
function handleSignup(event) {
    event.preventDefault();
    const email = signupForm.querySelector("#email");
    const signupButton = signupForm.querySelector("#signupButton");
    const hasSubscribed = subscribed ? "(서비스 수신 동의)" : "(서비스 수신 미동의)";

    // 빈 값 확인
    if (!email.value) return changeMessage("이메일을 입력해주세요.", "c-danger", true, email);
    if (!password.value) return changeMessage("비밀번호를 입력해주세요.", "c-danger", true, password);

    // 비밀번호 유효성 검사
    if (!passwordRegex.test(password.value)) {
        return changeMessage("비밀번호는 영어+숫자+특수문자(! @ # $ % ^ & *) 조합으로 8자 이상 입력해주세요.", "c-danger", true, password);
    }

    signupButton.textContent = "가입완료";
    signupButton.disabled = true;

    changeMessage("회원 가입이 완료되었습니다!" + hasSubscribed, "c-success", true);
    document.querySelector("#signUpWriteDiary").classList.remove("d-none");
}

// 회원가입 메시지 변경
function changeMessage(message, type, alertMsg = false, moveFocus = false) {
    const formMessage = document.querySelector("#formMessage");
    formMessage.textContent = message;
    formMessage.className = type;
    if (alertMsg) alert(message);
    if (moveFocus) moveFocus.focus();
}

// 회원 가입 이벤트 감지
signupForm.addEventListener("submit", handleSignup);

signupForm.addEventListener("change", (e) => {
    // 구독 상태 변경
    if (e.target.id === "subscribe") {
        subscribed = e.target.checked;
    }
});

// input 입력 감지
signupForm.addEventListener("input", (e) => {
    if (e.target.id === "email") {
        const isValid = e.target.value.length < 50;
        changeMessage(
            isValid ? "수신 가능한 이메일을 사용해주세요." : "50자 미만의 이메일을 사용해주세요.",
            isValid ? "" : "c-danger"
        );
    }
    if (e.target.id === "password") {
        const isValid = passwordRegex.test(password.value);
        changeMessage(
            isValid ? "" : "비밀번호는 영어+숫자+특수문자(! @ # $ % ^ & *) 조합으로 8자 이상 입력해주세요.",
            isValid ? "" : "c-danger"
        );
    }
});

// 기능 안내 show
function showFeature(target, el) {
    const featureTabs = document.querySelectorAll("#featureTabs > button");
    const featureCards = document.querySelectorAll("#featureCards > div");
    const showTab = document.querySelector(`#feature${target}`);
    // 새로운 tab 선택 시 작동
    if (!showTab.classList.contains("active")) {
        featureTabs.forEach((item, idx) => {
            item.classList.remove("active");
            featureCards[idx].classList.remove("active");
        });
        // 해당 item만 active 추가
        showTab.classList.add("active");
        el.classList.add("active");
    }
}

// 일기 작성 popup =====================
// 팝업 열기(일기 작성 클릭 시)
function openPopup(localtion = false) {
    // 팝업 열기 전 포커스 위치 저장
    previousFocus = document.activeElement;

    // 일기 작성 시 로그인 후 이동 X
    moveLoginAfter = localtion;
    popupEl.classList.remove("d-none");
    document.body.style.overflow = "hidden";
    // 로그인 확인 후 이동
    const isLogin = checkLoginCookie();
    if (isLogin) {
        // 로그인 화면 hide
        loginContainer.classList.add("d-none");
        writeDiaryContainer.classList.remove("d-none");
        // 일기 작성 팝업
        // 저장된 작성 내용이 있으면 복구하고 없으면 첫 단계부터 시작
        if (!restoreDraft()) {
            showWriteDiarys(0);
        }
    } else {
        // 로그인 팝업
        alert("회원가입 기능은 아직 구현되지 않았습니다.\n상단 계정 정보를 이용해 로그인해주세요.")
        showLoginPopup();
    }

    // 표시된 화면 내부의 첫 번째 요소로 포커스 이동
    const activeContainer = isLogin ? writeDiaryPopup : loginContainer;

    const focusableElements = activeContainer.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const firstVisibleElement = [...focusableElements].find(
        element => element.getClientRects().length > 0
    );

    firstVisibleElement?.focus();
}

// 팝업 닫기
function closePopup(resetValues = true) {
    document.body.style.overflow = "";
    popupEl.classList.add("d-none");

    if (resetValues) {
        // 제목 체크박스 해제
        useTitleDate.checked = false;
        useTitleDate.dispatchEvent(new Event("change", { bubbles: true }));
        // 일기 입력값 초기화
        writeDiaryPopup.querySelectorAll("input").forEach(input => input.value = "");
        writeDiaryTextarea.value = "";
        // 감정 해제
        changeFeels("reset");
    }
    selectDateError.classList.add("d-none");
    writeTitleError.textContent = "";
    writeTextareaLength.textContent = "0/1000";
    writeTextareaMent.querySelector("p").classList.remove("c-danger");
    // 오류 안내 초기화
    writeDiaryPopup.querySelectorAll(".border-danger").forEach(item => item.classList.remove("border-danger"));
    // 하단 버튼 초기화
    popupWriteBtnsToggle();

    // 팝업 닫기 전 포커스가 있던 요소로 복귀
    previousFocus?.focus();
}

// 팝업 내부 포커스 유지
popupEl.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;

    const focusableElements = [
        ...popupEl.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
    ].filter(element => element.getClientRects().length > 0);

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
    }
});

// 로그인 팝업 초기화해서 보여주기
function showLoginPopup() {
    loginEmail.value = "";
    loginPassword.value = "";
    writeDiaryContainer.classList.add("d-none");
    loginContainer.classList.remove("d-none");
}
// 테스트용 임시 이메일/비밀번호 자동 값 입력
function loginCopy(type) {
    type === "email" && (loginEmail.value = testEmail);
    type === "password" && (loginPassword.value = testPassword);
    loginBtnDisabled();
}

// 로그인
function checkLogin() {
    if (loginEmail.value === testEmail && loginPassword.value === testPassword) {
        // 7일동안 유지되는 로그인 쿠키 발행
        document.cookie = "login=true; max-age=604800; path=/; SameSite=Lax;";
        if (moveLoginAfter === false) {
            // 일기 작성 팝업 show
            loginContainer.classList.add("d-none");
            writeDiaryContainer.classList.remove("d-none");
            alert("로그인 성공\n날짜 선택화면으로 넘어갑니다.");
            return showWriteDiarys(0);
        } else {
            // 마이페이지 이동
            return location.href = moveLoginAfter;
        }
    } else {
        return alert("아이디 또는 비밀번호가 올바르지 않습니다.");
    }
}

// 로그인 버튼 클릭 제한(이메일 기본 6자 초과 & 비밀번호 8자 이상)
const loginBtnDisabled = () => document.querySelector("#loginButton").disabled = loginEmail.value.length > 6 && loginPassword.value.length >= 8 ? false : true;

// 로그인 이메일 입력 감지
loginEmail.addEventListener("input", () => { loginBtnDisabled() })
// 로그인 비밀번호 입력 감지
loginPassword.addEventListener("input", () => { loginBtnDisabled() })

// 일기 저장 이벤트 감지
writeDiaryPopup.addEventListener("submit", (event) => {
    event.preventDefault();
    if (confirm("작성한 일기를 저장하시겠습니까?")) {
        if (!selectDate.value || checkDiaryDate(selectDate.value)) {
            showWriteDiarys(0);
            return alert("날짜를 선택해주세요.");
        }
        if (!selectFeel.value) {
            showWriteDiarys(1);
            return alert("감정을 선택해주세요.");
        }
        if (!writeTitle.value || writeTitle.value.length < 2 || writeTitle.value.length > 50) {
            showWriteDiarys(2);
            return alert("제목을 제대로 입력해주세요.");
        }
        if (!writeDiaryTextarea.value || writeDiaryTextarea.value.length < 5 || writeDiaryTextarea.value.length > 1000) {
            showWriteDiarys(3);
            return alert("일기 내용을 제대로 입력해주세요.");
        }

        saveDiary();
    }
});

// 일기 저장
function saveDiary() {
    // 기존 일기 불러오기
    const existingDiaries = JSON.parse(localStorage.getItem("diaries")) || {};

    // 새로운 일기 추가
    existingDiaries[selectDate.value] = {
        feel: selectFeel.value,
        title: writeTitle.value,
        content: writeDiaryTextarea.value
    };

    // localStorage에 최종 저장
    try {
        localStorage.setItem(
            "diaries",
            JSON.stringify(existingDiaries)
        );
    } catch (error) {
        alert("일기를 저장하지 못했습니다. 다시 시도해주세요.");
        return;
    }

    // 최종 저장 성공 후에만 임시 데이터 삭제
    clearDraft();

    alert("작성한 일기가 저장되었습니다.\n마이페이지로 이동합니다.");
    location.href = "my_page.html";
}

// 작성 중 엔터키로 전송 막기
writeDiaryPopup.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.tagName !== "TEXTAREA" && event.target.tagName !== "BUTTON") {
        event.preventDefault();
    }
    saveDraft();
});

// 일기 작성 팝업 하단 버튼 활성화/비활성화
function popupWriteBtnsToggle(show = "write") {
    document.querySelector("#writeBtns").classList.add("d-none");
    document.querySelector("#saveBtns").classList.add("d-none");
    document.querySelector(`#${show}Btns`).classList.remove("d-none");
}

// 일기 작성 화면(=다음 클릭 이동)
function showWriteDiarys(index) {
    const writeDiaryPopupItem = writeDiaryPopup.querySelectorAll(":scope > div");
    const thisWriteValue = writeDiaryPopupItem[index].querySelector('input:not([type="checkbox"])')?.value;
    const prevTexts = ["작성 취소", "날짜 수정", "감정 수정", "제목 수정"];
    const nextTexts = ["감정 선택", "제목 작성", "일기 내용", "일기 작성"];

    // 현재 작성 단계 저장
    currentWriteStep = index;

    // 해당 index 화면 보이기
    writeDiaryPopupItem.forEach((item, idx) => {
        index === idx ? item.classList.remove("d-none") : item.classList.add("d-none");
    });
    prevBtn.textContent = prevTexts[index] ?? "이전";
    nextBtn.textContent = nextTexts[index] ?? "다음";

    // 단계 변경 후 포커스 이동
    const focusTargets = [
        "#selectDate",          // 0: 날짜 선택
        "#feelList li",         // 1: 기분 선택
        "#useTitleDate",        // 2: 제목 작성
        "#writeDiaryTextarea",  // 3: 일기 내용
        "#saveBtn"              // 4: 작성 내용 확인
    ];
    const focusTarget = writeDiaryPopup.querySelector(focusTargets[index]);

    // 포커스 이동
    focusTarget?.focus();

    // 감정 선택1, 일기 내용3, 일기 확인4는 공책 전체 화면 사용
    if (index === 1 || index === 3 || index === 4) {
        writeDiaryContainer.classList.add("diary-container-full");
    } else {
        writeDiaryContainer.classList.remove("diary-container-full");
    }

    // 입력된 값 있으면 disabled 해제
    nextBtn.disabled = thisWriteValue ? false : true;

    // 이전, 다음 버튼 index 변경
    prevBtn.onclick = () => showWriteDiarys(index - 1);
    if (index === 0) {
        prevBtn.onclick = clearDraftBtn;
        checkDiaryDate(thisWriteValue);
    }
    index === 3 && (nextBtn.disabled = writeDiaryTextarea.value.length < 5);
    if (index === 4) {
        getWriteData();
        popupWriteBtnsToggle("save");
    } else {
        popupWriteBtnsToggle();
        nextBtn.onclick = () => showWriteDiarys(index + 1);
    }

    saveDraft();
}

// 작성 중인 일기 복구값 저장
function saveDraft(deleteKey = false) {
    if (isRestoringDraft) return;

    const draft = {
        date: deleteKey == "date" ? "" : selectDate.value,
        feel: selectFeel.value,
        title: writeTitle.value,
        useTitleDate: useTitleDate.checked,
        content: writeDiaryTextarea.value,
        step: currentWriteStep
    };

    // 입력한 내용이 없으면 빈 임시 데이터는 저장하지 않음
    if (!draft.date && !draft.feel && !draft.title && !draft.content) {
        return clearDraft();
    };

    try {
        sessionStorage.setItem(draftKey, JSON.stringify(draft));
        draftNotice.classList.add("d-none");
    } catch (error) {
        draftNotice.classList.remove("d-none");
        draftStatus.textContent = "임시 저장에 실패했습니다. 새로고침하면 입력 내용이 사라질 수 있습니다.";
        restartDraftBtn.classList.add("d-none");
    }
}

// 작성 중인 일기 복구
function restoreDraft() {
    let draft;

    try {
        const savedDraft = sessionStorage.getItem(draftKey);
        if (!savedDraft) return false;
        draft = JSON.parse(savedDraft);
    } catch (error) {
        draftStatus.textContent = "임시 저장 내용을 불러오지 못했습니다.";
        draftNotice.classList.remove("d-none");
        restartDraftBtn.classList.add("d-none");
        return false;
    }

    isRestoringDraft = true;

    try {
        selectDate.value = draft.date || "";
        selectFeel.value = draft.feel || "";
        useTitleDate.checked = Boolean(draft.useTitleDate);

        // 날짜 제목 옵션에 따른 화면 상태 복원
        useTitleDate.dispatchEvent(
            new Event("change", { bubbles: true })
        );

        // 날짜 제목 옵션 처리 후 실제 제목 복원
        writeTitle.value = draft.title || "";
        writeDiaryTextarea.value = draft.content || "";

        // 기존 입력 이벤트를 활용해 글자 수와 유효성 표시 갱신
        writeTitle.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        writeDiaryTextarea.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        // 감정 선택 이미지와 색상 복원
        const feelItem = [...feelList.querySelectorAll("li")]
            .find(item =>
                item.querySelector("img").src.includes(
                    `face_${draft.feel}.png`
                )
            );

        changeFeels(feelItem || "reset");

        // 날짜 중복 여부와 다음 버튼 상태 갱신
        selectDate.dispatchEvent(
            new Event("change", { bubbles: true })
        );

        let step = Number(draft.step);

        // 유효하지 않은 단계는 첫 단계로 이동
        if (!Number.isInteger(step) || step < 0 || step > 4) {
            step = 0;
        }

        // 내용 작성·최종 확인 단계에 필요한 값이 없으면
        // 해당 값을 작성하는 단계로 되돌림
        if (step >= 3 &&
            (writeTitle.value.length < 2 ||
                writeTitle.value.length > 50)) {
            step = 2;
        }

        if (step === 4 && writeDiaryTextarea.value.length < 5) {
            step = 3;
        }

        currentWriteStep = step;
        showWriteDiarys(step);

        draftNotice.classList.remove("d-none");
        restartDraftBtn.classList.remove("d-none");
        draftStatus.textContent = "작성 중이던 내용을 복구했습니다.";

        return true;
    } finally {
        isRestoringDraft = false;
    }
}

// 작성 중인 일기 저장 데이터 삭제
function clearDraft() {
    sessionStorage.removeItem(draftKey);
    draftNotice.classList.add("d-none");
}

// 임시 저장 삭제 후 팝업 초기화
function clearDraftBtn(action = 'close') {
    clearDraft();
    closePopup();
    action === 'open' && openPopup();
}


// 버튼으로 날짜 변경
function changeDate(day = 0) {
    selectDate.value = getDate(day);
    nextBtn.disabled = false;
    // 날짜 중복 체크를 위해 input 이벤트 발생
    selectDate.dispatchEvent(new Event("change", {
        bubbles: true
    }));
}

// 일기 날짜 중복 체크
function checkDiaryDate(date) {
    const existingDiaries = JSON.parse(localStorage.getItem("diaries")) || {};
    saveDraft();
    if (date && existingDiaries[date]) {
        selectDate.classList.add("border-danger");
        selectDateError.classList.remove("d-none");
        nextBtn.disabled = true;
        return true;
    } else {
        selectDate.classList.remove("border-danger");
        selectDateError.classList.add("d-none");
        nextBtn.disabled = false;
        return false;
    }
}

// 날짜 변경 감지
selectDate.addEventListener("change", () => {
    checkDiaryDate(selectDate.value);
})

// 감정 선택 색상 & 값 변경
function changeFeels(li) {
    // 사진 이름에서 감정 가져오기
    const feeling = li === "reset" ? "" : li.querySelector("img").src.match(/_([^_.]+)\.png$/)[1];
    const feelListItems = feelList.querySelectorAll("li");
    // select-img
    // 선택한 감정에 색상 주기
    feelListItems.forEach((item) => {
        if (li !== "reset" && li == item) {
            item.querySelector("img").classList.add("select-img");
            item.querySelector("p").classList.remove("bg-transparent");
        } else {
            item.querySelector("img").classList.remove("select-img");
            item.querySelector("p").classList.add("bg-transparent");
        }
    });

    selectFeel.value = feeling;
    if (feeling !== "") nextBtn.disabled = false;
    saveDraft();
}

// 감정 선택 키보드로 선택
feelList.querySelectorAll("li").forEach(item => {
    item.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            changeFeels(item);
        }
    });
});

// 날짜로 제목 입력 checkbox 
useTitleDate.addEventListener("change", () => {
    const writeDiaryTitle = document.querySelector("#writeDiaryTitle");
    if (useTitleDate.checked) {
        const selectDateKo = selectDate.value.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$1년 $2월 $3일");
        writeDiaryTitle.querySelectorAll(':scope > *:not(label)').forEach((item) => {
            item.classList.add("d-none");
        })
        writeTitle.value = `${selectDateKo} 일기`;
        writeTitle.setAttribute("readonly", "true");
        writeTitle.style.pointerEvents = "none";
    } else {
        // 취소 시 입력된 제목 초기화
        writeTitle.value = "";
        writeDiaryTitle.querySelectorAll(':scope > *:not(label)').forEach((item) => {
            item.classList.remove("d-none");
        })
        writeTitle.removeAttribute("readonly");
        writeTitle.style.pointerEvents = "auto";
    }
    // 제목 input 이벤트 발생시키기
    writeTitle.dispatchEvent(new Event("input", { bubbles: true }));
})

// 제목 입력
writeTitle.addEventListener("input", () => {
    const textLength = writeTitle.value.length;
    const isValid = textLength >= 2 && textLength <= 50;

    writeTitleCount.textContent = `${Math.min(textLength, 50)}/50자`;
    writeTitleError.textContent = isValid ? "" : textLength < 2 ? "제목은 2글자 이상 입력해주세요." : "제목은 50글자 이하로 입력할 수 있습니다.";
    writeTitle.toggleAttribute("aria-invalid", !isValid);
    writeTitle.classList.toggle("border-danger", !isValid);
    nextBtn.disabled = !isValid;
})

// 내용 입력
writeDiaryTextarea.addEventListener("input", () => {
    const textLength = writeDiaryTextarea.value.length;
    const isValid = textLength >= 5;

    writeTextareaLength.textContent = `${Math.min(textLength, 1000)}/1000`;
    writeDiaryTextarea.classList.toggle("border-danger", !isValid);
    writeTextareaMent.querySelector("p:first-of-type").textContent = isValid ? "" : "5글자 이상 입력해주세요.";
    writeTextareaMent.querySelector("p").classList.toggle("c-danger", !isValid);
    nextBtn.disabled = !isValid;
})

// 작성한 일기 확인화면
function getWriteData() {
    const checkFeel = document.querySelector("#checkFeel");
    document.querySelector("#checkDate").textContent = selectDate.value.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$1년 $2월 $3일");
    document.querySelector("#checkTitle").textContent = writeTitle.value;
    document.querySelector("#checkDiary").textContent = writeDiaryTextarea.value;
    checkFeel.src = `assets/images/emoji/face_${selectFeel.value}.png`;
    checkFeel.alt = `${selectFeel.value} face`;
}

// 작성한 일기 취소(초기화)
const cancelWriteDiary = () => {
    if (confirm("작성한 일기를 취소하시겠습니까?")) closePopup();
};

// 일기 작성 popup ===================== end

// 마이페이지 이동 시 로그인 체크
const moveMyPage = () => checkLoginCookie() ? location.href = "my_page.html" : (alert("로그인 시 이용 가능합니다."), openPopup("my_page.html"));
