// 기존 일기 불러오기
const existingDiaries = JSON.parse(localStorage.getItem("diaries")) || {};

const emotionFilter = document.querySelector("#emotionFilter");
const resetFilterBtn = document.querySelector("#resetFilterBtn");
// 작성한 일기
const diaryList = document.querySelector("#diaryList");
const modal = document.getElementById("diaryModal");
const diaryContent = document.querySelector("#diaryContent");
const diaryAiFeedback = document.querySelector("#diaryAiFeedback");
const diaryMemo = document.querySelector("#diaryMemo");
const saveDiaryMemo = document.querySelector("#saveDiaryMemo");
const memoCount = document.querySelector("#memoCount");
const memoError = document.querySelector("#memoError");
const deleteDiary = document.querySelector("#deleteDiary");
// 설정
const userAiSet = document.querySelector("#userAiSet");
const aiFeedback = document.querySelector("#aiFeedback");
const aiFeedbackSub = document.querySelector("#aiFeedbackSub");
const aiSpeech = document.querySelector("#aiSpeech");
const aiLength = document.querySelector("#aiLength");
const selectAiSet = document.querySelector("#selectAiSet");
const selectAiSetItems = document.querySelectorAll("#selectAiSet > div > div");
const selectAiSetInputRadios = document.querySelectorAll('#selectAiSet input[type="radio"]');
const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");

// AI 피드백
const feelFeedback = {
    happy: {
        empathy: "오늘의 행복한 순간이 마음에 따뜻하게 남았으면 좋겠습니다. 이런 기쁨을 느낄 수 있었던 자신에게도 다정한 말을 건네 보세요.",
        analysis: "일기에서 즐거움과 만족감이 드러납니다. 일상 속 작은 경험과 성취가 긍정적인 감정으로 이어진 것으로 보입니다.",
        resolution: "오늘 기분 좋았던 순간을 기억해 두세요. 나중에 지치거나 힘든 날에 다시 떠올릴 수 있도록 사진이나 짧은 메모로 남겨 보는 것도 좋겠습니다."
    },
    good: {
        empathy: "오늘 하루에 기분 좋은 순간이 있었다니 다행입니다. 이런 소소한 만족도 충분히 소중한 경험입니다.",
        analysis: "일기에서 편안함과 긍정적인 만족감이 나타납니다. 일상의 작은 변화나 사람들과의 교류가 기분에 좋은 영향을 준 것으로 보입니다.",
        resolution: "오늘 기분을 좋게 만들어 준 일이 무엇인지 기억해 보세요. 비슷한 순간을 일상에서 조금씩 늘려 가는 것도 좋겠습니다."
    },
    comfortable: {
        empathy: "특별한 일이 없더라도 편안하게 보낸 하루는 그 자체로 의미가 있습니다. 오늘은 자신의 속도에 맞춰 쉬어 가셔도 괜찮습니다.",
        analysis: "일기에서 차분함과 안정감이 드러납니다. 일상의 부담을 잠시 내려놓고 자신만의 시간을 보낸 것이 긍정적으로 느껴진 것 같습니다.",
        resolution: "오늘처럼 마음이 편안해지는 활동을 기억해 두세요. 바쁜 날에도 잠깐씩 자신을 위한 시간을 마련해 보시면 좋겠습니다."
    },
    sad: {
        empathy: "오늘은 마음이 조금 지치고 속상하셨을 것 같습니다. 그런 감정을 억지로 감추거나 빨리 떨쳐 내려고 하지 않으셔도 괜찮습니다.",
        analysis: "일기에서 서운함이나 피로감처럼 마음을 무겁게 하는 감정이 드러납니다. 어떤 상황이 특히 힘들었는지 천천히 돌아보셔도 좋겠습니다.",
        resolution: "오늘은 부담을 조금 내려놓고 충분히 쉬어 보세요. 마음에 걸리는 일이 있다면 감정이 가라앉은 뒤 해결할 수 있는 작은 일부터 살펴보셔도 좋겠습니다."
    },
    bad: {
        empathy: "오늘은 유난히 버겁고 힘든 하루였을 것 같습니다. 지금 당장 모든 것을 해결하려고 애쓰지 않으셔도 괜찮습니다.",
        analysis: "일기에서 부담감이나 답답함이 느껴집니다. 여러 가지 걱정이 겹쳤다면 무엇이 가장 힘들었는지 하나씩 구분해 보는 것도 도움이 될 수 있습니다.",
        resolution: "오늘 꼭 해야 하는 일과 미뤄도 되는 일을 나누어 보세요. 할 수 있는 작은 일 하나만 처리하고, 나머지는 잠시 쉬었다가 다시 살펴보셔도 괜찮습니다."
    }
};

// AI 피드백 스타일
const aiStyles = {
    "feedback": {
        "empathy": ["공감과 위로", "감정을 이해하고 따뜻한 말로 위로합니다.", "오늘 정말 힘들었겠어요. 안좋은 감정을 느끼는게 자연스러워요."],
        "analysis": ["감정 분석", "일기에서 드러나는 감정과 그 원인을 정리해줍니다.", "업무에서 느낀 부담감과 타인의 평가에 대한 걱정이 나타나요."],
        "resolution": ["해결 방법 제안", "상황을 개선하거나 기분을 전환할 방법을 제안합니다.", "오늘은 잠깐 휴식을 취하고, 내일 해야 할 일을 하나씩 정리해 보는 건 어떨까요?"]
    },
    "speech": {
        "kind": "따뜻하고 다정하게",
        "calm": "차분하고 담백하게",
        "friendly": "친근한 친구처럼",
        "polite": "차분하고 정중하게"
    },
    "length": {
        "min": "짧게 - 핵심만 간결하게",
        "middle": "보통 - 적당한 설명",
        "max": "길게 - 자세한 분석과 설명"
    }
}

// 현재 모달에서 열어 둔 일기의 날짜
let currentDiaryDate = null;

// 현재 선택된 AI 피드백 유형
let currentAiFeedback = "empathy";

// 일기 list 출력
const diaryContents = document.querySelector("#diaryContents");
document.addEventListener("DOMContentLoaded", () => {
    if (existingDiaries && Object.keys(existingDiaries).length === 0) {
        diaryContents.innerHTML = `<tr>
            <td colspan="3" class="text-center">작성한 일기가 없습니다.</td>
        </tr>`;
        document.querySelector("#filterCount").textContent = `0개`;
    } else {
        const sortedDiaries = Object.entries(existingDiaries).sort((a, b) => new Date(b[0]) - new Date(a[0]));
        diaryContents.innerHTML = sortedDiaries.map(([date, diary]) => `
            <tr>
                <td>${date.replaceAll("-", ".")}</td>
                <td><button type="button" onclick="openDiaryModal('${date}')">${diary.title}</button></td>
                <td><img src="assets/images/emoji/face_${diary.feel}.png" alt="${diary.feel}한 표정"></td>
            </tr>
        `).join("");

        document.querySelector("#filterCount").textContent = `${Object.keys(existingDiaries).length}개`;
    }
});

// 감정 필터 변경
emotionFilter.addEventListener("change", () => {
    // 로컬 스토리지에서 일기 데이터 가져오기
    const allDiaries = JSON.parse(localStorage.getItem("diaries")) || {};
    let count = 0;

    // 선택한 감정 가져오기
    const selectedEmotion = emotionFilter.value;

    // 기존 목록 비우기
    diaryContents.innerHTML = "";

    // 일기 목록 필터링
    Object.entries(allDiaries).sort((a, b) => new Date(b[0]) - new Date(a[0])).forEach(([date, diary]) => {
        if (selectedEmotion === "all" || diary.feel === selectedEmotion) {
            const tr = document.createElement("tr");

            tr.innerHTML = `
                <td>${date.replaceAll("-", ".")}</td>
                <td><button type="button" onclick="openDiaryModal('${date}')">${diary.title}</button></td>
                <td><img src="assets/images/emoji/face_${diary.feel}.png" alt="${diary.feel}한 표정"></td>
            `;

            diaryContents.appendChild(tr);
            count++;
        }
    });

    if (count === 0 && selectedEmotion == "all") {
        diaryContents.innerHTML = `<tr>
            <td colspan="3" class="text-center">작성한 일기가 없습니다.</td>
        </tr>`;
    } else if (count === 0) {
        const filterFeel = document.querySelector("#emotionFilter").selectedOptions[0].textContent;
        diaryContents.innerHTML = `<tr>
            <td colspan="3" class="text-center">${filterFeel}에 해당하는 일기가 없습니다.</td>
        </tr>`;
    }

    document.querySelector("#filterCount").textContent = `${count}개`;

    // 감정 필터링 시 초기화 버튼 hidden
    resetFilterBtn.hidden = selectedEmotion != "all" ? false : true;
});

// 감정 필터링 초기화
resetFilterBtn.addEventListener("click", () => {
    emotionFilter.value = "all";
    emotionFilter.dispatchEvent(new Event("change"));
});

// AI 피드백 스타일 설정 보이기
function showAiSetting() {
    userAiSet.classList.add("d-none");
    selectAiSet.classList.remove("d-none");
    showAiSetItems(0);
}

// 유저가 설정한 AI 피드백 스타일 보이기(= AI 피드백 스타일 설정 완료)
function hideAiSetting() {
    selectAiSet.classList.add("d-none");
    userAiSet.classList.remove("d-none");

    // 선택 항목 초기화
    selectAiSetInputRadios.forEach(radio => {
        radio.checked = false;
    });
}

// AI 피드백 새로운 스타일로 저장 & 변경
function saveAiSet() {
    const checkedFeedback = document.querySelector('input[name="feedback"]:checked').value;
    const checkedSpeech = document.querySelector('input[name="speech"]:checked').value;
    const checkedLength = document.querySelector('input[name="length"]:checked').value;

    currentAiFeedback = checkedFeedback;

    aiFeedback.textContent = aiStyles["feedback"][checkedFeedback][0];
    aiFeedbackSub.textContent = aiStyles["feedback"][checkedFeedback][1];
    aiSpeech.textContent = aiStyles["speech"][checkedSpeech];
    aiLength.textContent = aiStyles["length"][checkedLength];

    hideAiSetting();
    alert("AI 피드백 스타일이 변경되었습니다.");

    document.querySelector("#changeAiSet").focus();
}

// AI 피드백 설정 페이지 이동
function showAiSetItems(index) {
    const thisSetValue = selectAiSetItems[index].querySelector('input[type="radio"]:checked');
    selectAiSetItems.forEach((item, idx) => {
        index === idx ? item.classList.remove("d-none") : item.classList.add("d-none");
    })

    // 해당 페이지에 선택된 값 있으면 다음 버튼 클릭 가능
    // 없으면 disabled = true
    nextBtn.disabled = thisSetValue ? false : true;

    // 위치별 버튼 변경
    switch (index) {
        case 0:
            prevBtn.textContent = "변경 취소";
            prevBtn.onclick = hideAiSetting;
            nextBtn.textContent = "말투 선택";
            break;
        case 1:
            prevBtn.textContent = "피드백 선택";
            nextBtn.textContent = "길이 선택";
            break;
        case 2:
            prevBtn.textContent = "말투 선택";
            nextBtn.textContent = "저장하기";
            nextBtn.onclick = saveAiSet;
            break;
    }

    // 첫번째 선택 부분이 아닌 경우 뒤로가기 이동
    if (index != 0) {
        prevBtn.onclick = () => showAiSetItems(index - 1);
    }
    // 마지막 선택이 아닌 경우 다음으로 이동
    if (index != selectAiSetItems.length - 1) {
        nextBtn.onclick = () => showAiSetItems(index + 1);
    }

    selectAiSetItems[index].querySelector('input[type="radio"]')?.focus();
}

// input:radio 클릭 시 버튼 disabled 해제
selectAiSetInputRadios.forEach(radio =>
    radio.addEventListener("click", (e) => {
        nextBtn.disabled = false;
    })
)

// 일기 내용 모달 열기

function openDiaryModal(date) {
    const getDiary = existingDiaries[date];

    if (!getDiary) {
        alert("일기를 불러올 수 없습니다.");
        return;
    }

    currentDiaryDate = date;

    diaryContent.querySelector(".diary-date").textContent = date.replaceAll("-", ".");
    diaryContent.querySelector(".diary-face").src = `assets/images/emoji/face_${getDiary.feel}.png`;
    diaryContent.querySelector(".diary-title").textContent = getDiary.title;
    diaryContent.querySelector(".diary-content").textContent = getDiary.content;

    // 감정과 선택한 피드백 유형에 맞는 문구 표시
    diaryAiFeedback.textContent =
        feelFeedback[getDiary.feel]?.[currentAiFeedback] ?? "";

    // 기존 메모 불러오기
    diaryMemo.value = getDiary.memo || "";
    checkMemoLength();

    modal.showModal();
}

// 메모 오류 체크
function checkMemoLength() {
    const length = [...diaryMemo.value].length;

    memoCount.textContent = `${length} / 500자`;

    if (length > 500) {
        memoError.classList.remove("d-none");
        diaryMemo.classList.add("border-danger");
        saveDiaryMemo.disabled = true;
        return false;
    } else if (length == 0) {
        saveDiaryMemo.disabled = true;
    } else {
        saveDiaryMemo.disabled = false;
    }
    // 값 없으면 오류 미표시
    memoError.classList.remove("d-none");
    diaryMemo.classList.remove("border-danger");

    memoError.classList.add("d-none");
    return true;
}

diaryMemo.addEventListener("input", checkMemoLength);

// 메모 저장
saveDiaryMemo.addEventListener("click", () => {
    if (!currentDiaryDate || !existingDiaries[currentDiaryDate]) return;

    if (!checkMemoLength()) {
        return;
    }

    existingDiaries[currentDiaryDate].memo = diaryMemo.value;
    localStorage.setItem("diaries", JSON.stringify(existingDiaries));

    alert("메모가 저장되었습니다.");
});

// 일기 삭제
deleteDiary.addEventListener("click", () => {
    if (!currentDiaryDate || !existingDiaries[currentDiaryDate]) return;

    if (!confirm("이 일기를 삭제하시겠습니까?")) return;

    try {
        delete existingDiaries[currentDiaryDate];
        localStorage.setItem("diaries", JSON.stringify(existingDiaries));

        closeDiaryModal();

        // 현재 감정 필터를 유지하면서 목록 갱신
        emotionFilter.dispatchEvent(new Event("change"));

        alert("일기가 삭제되었습니다.");
    } catch (error) {
        alert("일기 삭제에 실패했습니다.\n페이지를 새로고침한 후 다시 시도해 주세요.");
    }
});


// 일기 내용 모달 닫기
function closeDiaryModal() {
    modal.close();
}