const introScreen = document.getElementById('intro-screen');
const screen1 = document.getElementById('screen1');
const videoScreen = document.getElementById('video-screen');
const screen2 = document.getElementById('screen2');
const videoScreen2 = document.getElementById('video-screen2');
const screen3 = document.getElementById('screen3');

const video = document.getElementById('main-video');
const secondVideo = document.getElementById('second-video');
const typingText = document.getElementById('typing-text');
const submitBtn = document.getElementById('submit-btn');

const textToType = "start_AUCTION";
let charIndex = 0;

// Three.js 관련 변수
let scene, camera, renderer, controls, currentModel;
const viewerContainer = document.getElementById('item-3d-viewer');

// 1. 인트로 -> 첫 번째 이미지 전환
introScreen.addEventListener('click', () => {
    introScreen.classList.remove('active');
    // screen1은 이미 active 상태이므로 로직 간소화
});

// 2. 이미지 1 클릭 -> 영상 재생 1
screen1.addEventListener('click', () => {
    screen1.classList.remove('active');
    videoScreen.classList.add('active');
    video.play();
});

// 3. 영상 1 종료/클릭 -> 이미지 2 전환
video.onended = goToScreen2;
videoScreen.addEventListener('click', () => {
    video.pause();
    goToScreen2();
});

function goToScreen2() {
    videoScreen.classList.remove('active');
    screen2.classList.add('active');
    setTimeout(startTyping, 500); // 0.5초 뒤 타이핑 시작
}

function startTyping() {
    if (charIndex < textToType.length) {
        typingText.textContent += textToType.charAt(charIndex);
        charIndex++;
        setTimeout(startTyping, 150); // 타이핑 속도 조절
    }
}

// start_AUCTION 클릭 -> 영상 2로
typingText.addEventListener('click', () => {
    if (charIndex >= textToType.length) { // 타이핑이 끝난 후에만 클릭 가능하도록
        screen2.classList.remove('active');
        videoScreen2.classList.add('active');
        secondVideo.play();
    }
});

// 영상 2 클릭 -> 화면 3으로
videoScreen2.addEventListener('click', () => {
    goToScreen3();
});

// 영상 2 종료 시 자동 전환
secondVideo.onended = () => {
    goToScreen3();
};

function goToScreen3() {
    secondVideo.pause();
    videoScreen2.classList.remove('active');
    screen3.classList.add('active');
}

const imacLogin = document.getElementById('imac-login');
const imacProducts = document.getElementById('imac-products');
const imacAuctionRoom = document.getElementById('imac-auction-room');
const productList = document.querySelector('.product-list');
const closeAuctionBtn = document.getElementById('close-auction-btn');

// 제출 버튼 클릭 -> 상품 카테고리로 전환
submitBtn.addEventListener('click', () => {
    const name = document.getElementById('username-input').value;
    if (name) {
        // 로그인 화면 숨기고 상품 화면 보이기
        imacLogin.classList.remove('active');
        imacProducts.classList.add('active');

        // 상품 10개 생성
        generateProducts();
    } else {
        alert('이름을 입력해주세요.');
    }
});

function generateProducts() {
    productList.innerHTML = ''; // 기존 초기화
    for (let i = 1; i <= 10; i++) {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-img-placeholder">
                <img src="obj${i}.svg" alt="Product Image" class="product-icon">
            </div>
            <div class="product-info">
                <div class="product-name">code.${i.toString().padStart(2, '0')}</div>
                <div class="product-price">Check the narrative</div>
            </div>
        `;

        // 카드 클릭 시 옥션 룸으로 전환
        productCard.addEventListener('click', () => {
            openAuctionRoom(i);
        });

        productList.appendChild(productCard);
    }
}

function openAuctionRoom(index) {
    currentGameIndex = index; // 인덱스 추적 추가
    // 상품 카테고리 숨기고 옥션 룸 보이기
    imacProducts.classList.remove('active');
    imacAuctionRoom.classList.add('active');

    // 옥션 룸 데이터 업데이트
    document.getElementById('auction-room-title').textContent = `AUCTION ROOM #${400 + index}`;
    document.getElementById('auction-item-name').textContent = `code.${index.toString().padStart(2, '0')}`;
    document.getElementById('artifact-description').textContent = '마우스로 좌우상하로 돌려보며 VAN의 경매품을 감상해보세요';

    // 3D 뷰어 초기화
    initThreeJS();

    // 5번 상품은 GLB, 나머지는 OBJ 로드
    if (index === 5) {
        loadModel(`obj${index}.glb`, 'glb');
    } else {
        loadModel(`obj${index}.obj`, 'obj');
    }
}

function initThreeJS() {
    console.log('3D 뷰어 초기화 시작');
    // 기존 캔버스 제거
    if (renderer) {
        viewerContainer.removeChild(renderer.domElement);
    }

    // 씬 설정
    scene = new THREE.Scene();
    const rect = viewerContainer.getBoundingClientRect();

    // 카메라 설정
    camera = new THREE.PerspectiveCamera(45, rect.width / rect.height, 0.1, 5000);
    camera.position.set(0, 0, 10);

    // 렌더러 설정
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(rect.width, rect.height);
    // 물리적 조명 환경 설정 (GLB의 PBR 재질을 위해 중요)
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    viewerContainer.appendChild(renderer.domElement);

    // 조명 설정
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.0);
    scene.add(hemisphereLight);

    const pointLight = new THREE.PointLight(0xffffff, 1.5);
    camera.add(pointLight);
    scene.add(camera);

    // 컨트롤 설정
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    animate();
}

function loadModel(fileName, type) {
    console.log(`모델 로딩 시도 (${type}):`, fileName);

    let loader;
    if (type === 'glb') {
        loader = new THREE.GLTFLoader();
    } else {
        loader = new THREE.OBJLoader();
    }

    loader.load(fileName, (result) => {
        console.log('모델 로드 완료:', fileName);
        if (currentModel) scene.remove(currentModel);

        let object;
        if (type === 'glb') {
            object = result.scene;
        } else {
            object = result;
            // OBJ는 재질 강제 적용
            object.traverse((child) => {
                if (child.isMesh) {
                    child.material = new THREE.MeshPhongMaterial({
                        color: 0xcccccc,
                        specular: 0x111111,
                        shininess: 30
                    });
                }
            });
        }

        currentModel = object;

        // 모델 중앙 배치 및 크기 조절
        const box = new THREE.Box3().setFromObject(object);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        console.log('모델 크기:', size);
        object.position.sub(center);

        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = camera.fov * (Math.PI / 180);
        let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
        camera.position.z = cameraZ * 1.8;
        camera.updateProjectionMatrix();

        scene.add(object);
        console.log('씬에 모델 추가 완료');
    },
        (xhr) => {
            if (xhr.lengthComputable) {
                console.log((xhr.loaded / xhr.total * 100) + '% loaded');
            }
        },
        (error) => {
            console.error('로딩 에러 발생:', error);

            if (location.protocol === 'file:') {
                alert('로컬 파일 보안 정책(CORS) 때문에 3D 모델을 불러올 수 없습니다. 서버(Live Server 등)를 통해 실행해주세요.');
            }

            // 5번 상품 GLB 로드 실패 시 OBJ로 폴백 시도 (있을 경우)
            if (type === 'glb') {
                console.warn('GLB 로드 실패, OBJ로 재시도');
                loadModel(`obj5.obj`, 'obj');
            } else if (fileName !== 'obj1.obj') {
                console.warn('재시도: obj1.obj 로드 시도');
                loadModel('obj1.obj', 'obj');
            }
        });
}

function animate() {
    if (!renderer) return;
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

// 비딩 게임 관련 변수
const imacBiddingGame = document.getElementById('imac-bidding-game');
const gameTimerDisplay = document.getElementById('game-timer');
const gamePriceSlider = document.getElementById('game-price-slider');
const gameCurrentValue = document.getElementById('game-current-value');
const gameResultOverlay = document.getElementById('game-result-overlay');
const startBidBtn = document.getElementById('start-bid-btn');

let gameTimerInterval;
let timeLeft = 60;
let currentGameIndex = 0;
let gameScene, gameCamera, gameRenderer, gameControls, gameModel;
const gameViewerContainer = document.getElementById('game-3d-viewer');

// 상품별 고유 데이터 (목표가, 설명 등)
const productData = [
    { target: 2213, desc: "" },
    { target: 11299, desc: "" },
    { target: 4225, desc: "" },
    { target: 8005, desc: "" },
    { target: 1540, desc: "" },
    { target: 6720, desc: "" },
    { target: 3390, desc: "" },
    { target: 9100, desc: "" },
    { target: 5120, desc: "" },
    { target: 12000, desc: "" }
];

// 옥션 룸 닫기 (다치 카테고리로)
closeAuctionBtn.addEventListener('click', () => {
    imacAuctionRoom.classList.remove('active');
    imacProducts.classList.add('active');

    // 3D 리소스 정리
    if (renderer) {
        renderer.dispose();
        if (renderer.domElement && viewerContainer.contains(renderer.domElement)) {
            viewerContainer.removeChild(renderer.domElement);
        }
        renderer = null;
    }
});

// "START TO BID" 클릭 시 게임 시작
startBidBtn.addEventListener('click', () => {
    imacAuctionRoom.classList.remove('active');
    imacBiddingGame.classList.add('active');

    // 이전 3D 리소스 정리
    if (renderer) {
        renderer.dispose();
        if (renderer.domElement && viewerContainer.contains(renderer.domElement)) {
            viewerContainer.removeChild(renderer.domElement);
        }
        renderer = null;
    }

    startBiddingGame(currentGameIndex);
});

function startBiddingGame(index) {
    currentGameIndex = index;
    const data = productData[index - 1];

    // UI 초기화
    document.getElementById('game-item-name').textContent = `code.${index.toString().padStart(2, '0')}`;
    document.getElementById('game-item-desc').textContent = data.desc;
    gamePriceSlider.value = 0;
    gameCurrentValue.textContent = "0";
    gameResultOverlay.style.display = 'none';

    // 타이머 초기화 (60초)
    timeLeft = 60;
    updateTimerDisplay();
    clearInterval(gameTimerInterval);
    gameTimerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        if (timeLeft <= 0) {
            endGame("TIME UP!");
        }
    }, 1000);

    // 3D 뷰어 초기화
    initGameThreeJS();
    if (index === 5) {
        loadGameModel(`obj${index}.glb`, 'glb');
    } else {
        loadGameModel(`obj${index}.obj`, 'obj');
    }
}

function updateTimerDisplay() {
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    gameTimerDisplay.textContent = `${min.toString().padStart(2, '0')} : ${sec.toString().padStart(2, '0')}`;
}

// 슬라이더 변경 이벤트
gamePriceSlider.addEventListener('input', () => {
    const val = parseInt(gamePriceSlider.value).toLocaleString();
    gameCurrentValue.textContent = val;
});

// 리셋 버튼
document.getElementById('game-reset-btn').addEventListener('click', () => {
    gamePriceSlider.value = 0;
    gameCurrentValue.textContent = "0";
});

// 제출 버튼
document.getElementById('game-submit-btn').addEventListener('click', () => {
    endGame("SUBMITTED!");
});

function endGame(status) {
    clearInterval(gameTimerInterval);
    const userVal = parseInt(gamePriceSlider.value);
    const targetVal = productData[currentGameIndex - 1].target;
    const diff = Math.abs(targetVal - userVal);
    const accuracy = Math.max(0, 100 - (diff / targetVal * 100)).toFixed(1);

    document.getElementById('result-status').textContent = status;
    document.getElementById('game-result-text').innerHTML = `
        시간 종료! 당신의 값: <strong>${userVal.toLocaleString()} DZC</strong> / 
        감정가와의 차이: <strong>${diff.toLocaleString()} DZC</strong> / 
        정확도: <strong>${accuracy}%</strong> (IEAA 감정가: ${targetVal.toLocaleString()} DZC)
    `;
    gameResultOverlay.style.display = 'flex';
}

// 결과창 닫기 (카테고리로 이동)
document.getElementById('result-close-btn').addEventListener('click', () => {
    gameResultOverlay.style.display = 'none';
    imacBiddingGame.classList.remove('active');
    imacProducts.classList.add('active');

    // 게임 3D 리소스 정리
    if (gameRenderer) {
        gameRenderer.dispose();
        if (gameRenderer.domElement && gameViewerContainer.contains(gameRenderer.domElement)) {
            gameViewerContainer.removeChild(gameRenderer.domElement);
        }
        gameRenderer = null;
    }
});

// 게임용 Three.js 초기화 및 로드 (메인과 분리하여 관리)
function initGameThreeJS() {
    if (gameRenderer) {
        if (gameRenderer.domElement && gameViewerContainer.contains(gameRenderer.domElement)) {
            gameViewerContainer.removeChild(gameRenderer.domElement);
        }
    }
    gameScene = new THREE.Scene();
    const rect = gameViewerContainer.getBoundingClientRect();
    gameCamera = new THREE.PerspectiveCamera(45, rect.width / rect.height, 0.1, 5000);
    gameCamera.position.set(0, 0, 10);
    gameRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    gameRenderer.setPixelRatio(window.devicePixelRatio);
    gameRenderer.setSize(rect.width, rect.height);
    gameViewerContainer.appendChild(gameRenderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    gameScene.add(ambientLight);
    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.0);
    gameScene.add(hemisphereLight);
    const pointLight = new THREE.PointLight(0xffffff, 1.5);
    gameCamera.add(pointLight);
    gameScene.add(gameCamera);

    gameControls = new THREE.OrbitControls(gameCamera, gameRenderer.domElement);
    gameControls.enableDamping = true;

    function gameAnimate() {
        if (!gameRenderer) return;
        requestAnimationFrame(gameAnimate);
        gameControls.update();
        gameRenderer.render(gameScene, gameCamera);
    }
    gameAnimate();
}

// 게임 뒤로가기 버튼
document.getElementById('game-back-btn').addEventListener('click', () => {
    clearInterval(gameTimerInterval);
    imacBiddingGame.classList.remove('active');
    imacProducts.classList.add('active');

    // 게임 3D 리소스 정리
    if (gameRenderer) {
        gameRenderer.dispose();
        if (gameRenderer.domElement && gameViewerContainer.contains(gameRenderer.domElement)) {
            gameViewerContainer.removeChild(gameRenderer.domElement);
        }
        gameRenderer = null;
    }
});

function loadGameModel(fileName, type) {
    let loader = (type === 'glb') ? new THREE.GLTFLoader() : new THREE.OBJLoader();
    loader.load(fileName, (result) => {
        if (gameModel) gameScene.remove(gameModel);
        let object = (type === 'glb') ? result.scene : result;
        if (type !== 'glb') {
            object.traverse((child) => {
                if (child.isMesh) {
                    child.material = new THREE.MeshPhongMaterial({ color: 0xcccccc, specular: 0x111111, shininess: 30 });
                }
            });
        }
        gameModel = object;
        const box = new THREE.Box3().setFromObject(object);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        object.position.sub(center);
        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = gameCamera.fov * (Math.PI / 180);
        gameCamera.position.z = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 1.8;
        gameCamera.updateProjectionMatrix();
        gameScene.add(object);
    });
}
