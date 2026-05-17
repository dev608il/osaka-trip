document.addEventListener('DOMContentLoaded', () => {
    // -------------------- UI 관련 요소 선택 --------------------
    const sections = document.querySelectorAll('.content section');
    const bottomNavButtons = document.querySelectorAll('.bottom-nav .nav-button');

    const dayTabs = document.querySelectorAll('.day-tabs .tab-button');
    const shopTabs = document.querySelectorAll('.shop-tabs .shop-tab');
    const shopItemContainers = document.querySelectorAll('.shop-item-list');

    const wishlistInput = document.getElementById('wishlistItemInput');
    const addWishlistItemButton = document.getElementById('addWishlistItemButton');
    const wishlistUl = document.getElementById('wishlist');

    const itineraryLists = document.querySelectorAll('.itinerary-list'); // 모든 일정 리스트
    const chatbotButton = document.getElementById('chatbot-button');
    const chatbotPopup = document.getElementById('chatbot-popup');
    const closeChatbotButton = document.querySelector('.close-chatbot');
    const chatbotMessages = document.getElementById('chatbot-messages');
    const chatbotInputField = document.getElementById('chatbot-input-field');
    const sendChatbotMessageButton = document.getElementById('send-chatbot-message');
    const receiptImageInput = document.getElementById('receiptImageInput');
    const receiptDetails = document.getElementById('receipt-details');


    // -------------------- 1. 하단 내비게이션 및 섹션 전환 --------------------
    bottomNavButtons.forEach(button => {
        button.addEventListener('click', () => {
            bottomNavButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            sections.forEach(section => section.classList.add('hidden'));
            const targetId = button.dataset.target;
            document.getElementById(targetId).classList.remove('hidden');

            // 지도 섹션 활성화 시 지도 로드 (API 키 필요)
            if (targetId === 'map-view' && typeof google !== 'undefined' && typeof google.maps !== 'undefined') {
                initMap(); // 구글 지도 초기화 함수 호출
            }
        });
    });

    // -------------------- 2. DAY 탭 기능 --------------------
    dayTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            dayTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            // TODO: 해당 Day의 일정 데이터 로드 및 표시 로직 추가
            console.log(`DAY ${tab.dataset.day} 선택됨`);
            // 예: 모든 일정 리스트 숨기고 해당 day의 리스트만 보이게
            itineraryLists.forEach(list => list.classList.add('hidden'));
            document.getElementById(`itinerary-list-day${tab.dataset.day}`).classList.remove('hidden');
        });
    });

    // -------------------- 3. 위시리스트 추가 --------------------
    addWishlistItemButton.addEventListener('click', addWishlistItem);
    wishlistInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addWishlistItem();
        }
    });

    function addWishlistItem() {
        const itemText = wishlistInput.value.trim();
        if (itemText === '') return;

        const listItem = document.createElement('li');
        listItem.innerHTML = `
            <div class="item-info">
                <h3>${itemText}</h3>
                <p>친구들과 가고 싶은 곳!</p>
            </div>
            <div class="item-meta">
                <span class="voters">
                    <i class="fas fa-user-circle"></i> 1/3
                </span>
            </div>
        `;
        wishlistUl.appendChild(listItem);
        wishlistInput.value = '';

        // TODO: 중복 검사 및 중복 시 카운트 업데이트 로직 추가 (백엔드 또는 로컬스토리지 필요)
    }

    // -------------------- 4. 일정 상세 펼치기/접기 --------------------
    document.addEventListener('click', (event) => {
        if (event.target.classList.contains('toggle-details') || event.target.closest('.toggle-details')) {
            const toggleButton = event.target.closest('.toggle-details');
            const detailsContent = toggleButton.parentNode.querySelector('.details-content');
            if (detailsContent) {
                detailsContent.classList.toggle('visible');
                toggleButton.classList.toggle('expanded');
                // 아이콘 변경
                if (toggleButton.classList.contains('expanded')) {
                    toggleButton.querySelector('i').classList.replace('fa-chevron-down', 'fa-chevron-right');
                } else {
                    toggleButton.querySelector('i').classList.replace('fa-chevron-right', 'fa-chevron-down');
                }
            }
        }
    });

    // -------------------- 5. 쇼핑리스트 탭 기능 --------------------
    shopTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            shopTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            shopItemContainers.forEach(container => container.classList.add('hidden'));
            document.getElementById(`${tab.dataset.shop}-items`).classList.remove('hidden');
            // TODO: 해당 상점의 아이템 데이터 로드 및 표시 (데이터는 data/shopItems.json 등에서 가져올 수 있음)
            loadShopItems(tab.dataset.shop);
        });
    });

    // 초기 쇼핑 아이템 로드 (다이소)
    loadShopItems('daiso');

    function loadShopItems(shopName) {
        // 실제로는 서버에서 데이터를 가져오거나 JSON 파일을 로드합니다.
        // 여기서는 간단한 예시 데이터로 대체합니다.
        const shopItems = {
            daiso: [
                { id: 'daiso-item1', name: '곤약젤리', price: '100엔', checked: false },
                { id: 'daiso-item2', name: '마스크팩 (시루콧토)', price: '100엔', checked: false },
                { id: 'daiso-item3', name: '캐릭터 수세미', price: '100엔', checked: false },
            ],
            lawson: [
                { id: 'lawson-item1', name: '모찌롤', price: '320엔', checked: true },
                { id: 'lawson-item2', name: '가라아게군', price: '220엔', checked: false },
            ],
            donquixote: [
                { id: 'donki-item1', name: '휴족시간', price: '598엔', checked: false },
                { id: 'donki-item2', name: '페어아크네', price: '980엔', checked: false },
                { id: 'donki-item3', name: '샤론파스', price: '798엔', checked: false },
            ]
        };

        const targetUl = document.getElementById(`${shopName}-items`);
        targetUl.innerHTML = ''; // 기존 목록 초기화

        shopItems[shopName].forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `
                <input type="checkbox" id="${item.id}" ${item.checked ? 'checked' : ''}>
                <label for="${item.id}">${item.name}</label>
                <span class="price">${item.price}</span>
            `;
            targetUl.appendChild(li);
        });
    }

    // -------------------- 6. 챗봇 기능 --------------------
    chatbotButton.addEventListener('click', () => {
        chatbotPopup.classList.toggle('hidden');
    });

    closeChatbotButton.addEventListener('click', () => {
        chatbotPopup.classList.add('hidden');
    });

    sendChatbotMessageButton.addEventListener('click', sendChatbotMessage);
    chatbotInputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendChatbotMessage();
        }
    });

    function addMessageToChatbot(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender);
        messageDiv.textContent = text;
        chatbotMessages.appendChild(messageDiv);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight; // 스크롤 하단으로
    }

    async function sendChatbotMessage() {
        const messageText = chatbotInputField.value.trim();
        if (messageText === '') return;

        addMessageToChatbot(messageText, 'user');
        chatbotInputField.value = '';

        // TODO: 실제 챗봇 API 연동 (백엔드 필요)
        // 여기서는 간단한 응답 로직으로 대체
        const botResponse = await getChatbotResponse(messageText);
        setTimeout(() => { // 봇이 생각하는 시간 흉내
            addMessageToChatbot(botResponse, 'bot');
        }, 500);
    }

    async function getChatbotResponse(query) {
        // 실제로는 여기에 AI 챗봇 API 호출 로직이 들어갑니다.
        // 예: Google Dialogflow, OpenAI GPT 등
        if (query.includes('맛집')) {
            return "오사카에는 맛집이 정말 많아요! 도톤보리의 타코야키나 오코노미야키는 어떠세요? 신사이바시 쪽에도 유명한 라멘집이 많습니다.";
        } else if (query.includes('카페')) {
            return "우메다 스카이빌딩 근처에 분위기 좋은 카페들이 많아요. 난바 파크스 안에도 예쁜 카페가 있습니다.";
        } else if (query.includes('가는 법')) {
            return "어디에서 어디로 가는 법을 알고 싶으신가요? 좀 더 자세히 알려주시면 구체적인 방법을 찾아드릴게요!";
        } else if (query.includes('날씨')) {
            return "오늘 오사카 날씨는 맑고 쾌청합니다. 기온은 20도 내외로 쾌적하겠네요!";
        } else {
            return "음... 제가 아직 그 질문에 대한 답변은 학습하지 못했어요. 다른 질문을 해주세요!";
        }
    }

    // -------------------- 7. 구글 계정 SSO (개념) --------------------
    const googleLoginButton = document.getElementById('google-login-button');
    if (googleLoginButton) {
        googleLoginButton.addEventListener('click', () => {
            alert('Google SSO 연동은 실제 백엔드와 Google Cloud Platform 설정이 필요합니다.');
            // 실제 구현 시 Google OAuth2 flow 시작
        });
    }

    // -------------------- 8. 영수증 사진 가계부 (개념) --------------------
    receiptImageInput.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // 실제로는 파일을 서버에 업로드하고, 서버에서 OCR API를 호출하여 처리합니다.
        alert('영수증 이미지 업로드 중... (실제 OCR 및 번역은 백엔드에서 처리됩니다)');

        // 임시로 인식된 결과 표시
        const recognizedData = {
            store: 'ファミリーマート難波店', // 일본어 상점명
            storeTranslated: '패밀리마트 난바점', // 번역된 상점명
            location: '오사카부 오사카시 주오구 난바 1-1-1', // 위치 정보
            date: '2023.10.27',
            items: [
                { name: '초코소라빵', amount: '150엔' },
                { name: '오렌지 주스', amount: '200엔' }
            ],
            total: '350엔'
        };

        setTimeout(() => {
            const ul = receiptDetails.querySelector('ul');
            if (!ul) {
                receiptDetails.innerHTML = '<h3>최근 지출:</h3><ul></ul>';
            }
            const newLi = document.createElement('li');
            newLi.innerHTML = `
                <span class="date">${recognizedData.date}</span> -
                <span class="store">${recognizedData.storeTranslated}</span> -
                <span class="item">${recognizedData.items.map(item => item.name).join(', ')}</span> -
                <span class="amount">${recognizedData.total}</span>
                <p style="font-size:0.8em; color:#999;">(${recognizedData.store}, ${recognizedData.location})</p>
            `;
            receiptDetails.querySelector('ul').prepend(newLi); // 최신 지출을 가장 위로
            alert('영수증 정보가 인식되었습니다!');
        }, 2000); // 2초 후 결과 표시
    });

    // -------------------- 9. 구글 지도 초기화 및 마커 표시 (API 키 필요) --------------------
    let map;
    let userMarker;
    let nearbyPlacesMarkers = [];

    function initMap() {
        if (document.getElementById('map-view').classList.contains('hidden')) {
            // 지도 섹션이 현재 활성화되지 않았다면 로드하지 않음
            return;
        }
        console.log('initMap called');

        const osaka = { lat: 34.6937, lng: 135.5023 }; // 오사카 중심부

        map = new google.maps.Map(document.getElementById('map'), {
            center: osaka,
            zoom: 13,
        });

        // 사용자 현재 위치 가져오기
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    };
                    map.setCenter(userLocation); // 지도를 사용자 위치로 이동
                    userMarker = new google.maps.Marker({
                        position: userLocation,
                        map: map,
                        icon: {
                            url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png"
                        },
                        title: "내 현재 위치"
                    });
                    displayNearbyPlaces(userLocation); // 주변 장소 표시
                },
                () => {
                    handleLocationError(true, map.getCenter());
                }
            );
        } else {
            handleLocationError(false, map.getCenter());
        }

        // 오사카 추천 장소 마커 표시 (예시 데이터)
        const recommendedPlaces = [
            { name: '도톤보리', lat: 34.6687, lng: 135.5000 },
            { name: '오사카성', lat: 34.6873, lng: 135.5259 },
            { name: '유니버셜 스튜디오 재팬', lat: 34.6654, lng: 135.4323 },
            { name: '신세카이', lat: 34.6528, lng: 135.5060 },
            { name: '우메다 스카이 빌딩', lat: 34.7059, lng: 135.4907 }
        ];

        recommendedPlaces.forEach(place => {
            new google.maps.Marker({
                position: { lat: place.lat, lng: place.lng },
                map: map,
                title: place.name,
                icon: {
                    url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png"
                }
            });
        });
    }

    function handleLocationError(browserHasGeolocation, pos) {
        console.log(
            browserHasGeolocation
                ? "Error: The Geolocation service failed."
                : "Error: Your browser doesn't support geolocation."
        );
        // 사용자 위치를 가져오지 못했을 때의 처리
    }

    // 주변 장소 표시 (간단한 예시)
    function displayNearbyPlaces(userLocation) {
        // 실제로는 Google Places API를 사용하거나 미리 정의된 장소 목록에서 계산
        const placesData = [
            { name: '다이마루 백화점', lat: 34.6999, lng: 135.5000 },
            { name: '난바 파크스', lat: 34.6644, lng: 135.5009 },
            { name: '빅 카메라 난바점', lat: 34.6669, lng: 135.5006 }
        ];

        const nearbyListUl = document.getElementById('nearby-places-list');
        nearbyListUl.innerHTML = '';
        nearbyPlacesMarkers.forEach(marker => marker.setMap(null)); // 기존 마커 제거
        nearbyPlacesMarkers = [];

        placesData.forEach(place => {
            const distance = calculateDistance(userLocation.lat, userLocation.lng, place.lat, place.lng); // 대략적인 거리 계산
            const li = document.createElement('li');
            li.textContent = `${place.name} (${distance.toFixed(2)} km)`;
            nearbyListUl.appendChild(li);

            // 주변 장소 마커 추가
            const marker = new google.maps.Marker({
                position: { lat: place.lat, lng: place.lng },
                map: map,
                title: place.name,
                icon: {
                    url: "http://maps.google.com/mapfiles/ms/icons/green-dot.png"
                }
            });
            nearbyPlacesMarkers.push(marker);

            li.addEventListener('click', () => {
                map.setCenter(marker.getPosition()); // 해당 장소로 지도 이동
                map.setZoom(15);
                // TODO: 구글 지도 길찾기 연동 (URL scheme 또는 DirectionsService)
                alert(`${place.name}으로 길찾기 시작!`);
            });
        });
    }

    // 두 지점 간의 거리 계산 (하버사인 공식)
    function calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // 지구 반지름 (킬로미터)
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // 거리 (km)
    }

    // 초기 로드 시 첫 번째 섹션 활성화
    document.querySelector('.bottom-nav .nav-button.active').click();

});