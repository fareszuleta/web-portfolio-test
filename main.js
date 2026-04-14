import * as THREE from 'three';

// ---- CONFIGURACIÓN BÁSICA ----
const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030014, 0.03); // Ajustado para un mundo más amplio

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 15);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// Ocultar el cursor extra de OrbitControls, dejándolo fijo
// No usaremos OrbitControls para permitir drag and drop a nivel página.

// ---- ESFERA DE PARTÍCULAS REACTIVA (Reducidas como complemento) ----
const particlesCount = 1200; // Drásticamente menos partículas
const geometry = new THREE.BufferGeometry();
const posArray = new Float32Array(particlesCount * 3);
const initialPosArray = new Float32Array(particlesCount * 3);

// Distribuir en una nube esférica muy dispersa
const radius = 6;
for (let i = 0; i < particlesCount; i++) {
    // Aumentamos drásticamente la aleatoriedad (* 8.0) para que estén esparcidas
    const r = radius + (Math.random() - 0.5) * 8.0; 
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.acos((Math.random() * 2) - 1);
    
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);

    // X, Y, Z
    posArray[i * 3] = x;
    posArray[i * 3 + 1] = y;
    posArray[i * 3 + 2] = z;

    initialPosArray[i * 3] = x;
    initialPosArray[i * 3 + 1] = y;
    initialPosArray[i * 3 + 2] = z;
}

geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

// Cargar una textura circular de forma procedural utilizando canvas para que sean "mini-círculos" y no cuadrados
const circleCanvas = document.createElement('canvas');
circleCanvas.width = 32;
circleCanvas.height = 32;
const ctx = circleCanvas.getContext('2d');
ctx.beginPath();
ctx.arc(16, 16, 14, 0, Math.PI * 2);
ctx.fillStyle = "#ffffff";
ctx.fill();
const circleTexture = new THREE.CanvasTexture(circleCanvas);

const material = new THREE.PointsMaterial({
    size: 4, // El tamaño en píxeles al quitar el attenuation
    sizeAttenuation: false, // Fija el tamaño en pantalla indiferentemente de la distancia
    color: 0x00f3ff,
    transparent: true,
    opacity: 0.8,
    map: circleTexture,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

const particlesMesh = new THREE.Points(geometry, material);
// Como ahora es todo el fondo, se queda centrada abarcando todo
scene.add(particlesMesh);

// ---- FIGURA CENTRAL CREATIVA (ÁTOMO CUÁNTICO / DATA CORE) ----
const centralGroup = new THREE.Group();
centralGroup.position.x = 5; // Acompaña a la nube a la derecha

// 1. Núcleo Holográfico (Geometría Dodecaedro en wireframe)
const coreGeo = new THREE.DodecahedronGeometry(0.8, 1);
const coreMat = new THREE.MeshStandardMaterial({
    color: 0x00f3ff,
    emissive: 0x00f3ff,
    emissiveIntensity: 0.8,
    wireframe: true
});
const innerCore = new THREE.Mesh(coreGeo, coreMat);
centralGroup.add(innerCore);

// 2. Anillos Orbitales (Electrones / Flujos de datos rectos)
const orbitGeo = new THREE.TorusGeometry(2.5, 0.02, 16, 100);
const orbitMatCyan = new THREE.MeshBasicMaterial({ color: 0x00f3ff, side: THREE.DoubleSide });
const orbitMatMagenta = new THREE.MeshBasicMaterial({ color: 0xff00ff, side: THREE.DoubleSide });

const ring1 = new THREE.Mesh(orbitGeo, orbitMatCyan);
ring1.rotation.x = Math.PI / 2;
centralGroup.add(ring1);

const ring2 = new THREE.Mesh(orbitGeo, orbitMatMagenta);
ring2.rotation.y = Math.PI / 2;
centralGroup.add(ring2);

const ring3 = new THREE.Mesh(orbitGeo, orbitMatCyan);
ring3.rotation.x = Math.PI / 4;
ring3.rotation.y = Math.PI / 4;
centralGroup.add(ring3);

const ring4 = new THREE.Mesh(orbitGeo, orbitMatMagenta);
ring4.rotation.x = -Math.PI / 4;
ring4.rotation.y = Math.PI / 4;
centralGroup.add(ring4);

// 3. Pequeños fragmentos (bits de cristal) orbitando el núcleo
const dataGeo = new THREE.OctahedronGeometry(0.15, 0);
const dataMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transmission: 1, ior: 1.5, roughness: 0.1, emissive: 0xffffff, emissiveIntensity: 0.2
});

for(let i=0; i<6; i++){
    const dataMesh = new THREE.Mesh(dataGeo, dataMat);
    // Atributos falsos para controlar sus órbitas en el bucle
    dataMesh.userData = { 
        angle: Math.random() * Math.PI * 2, 
        radius: 1.0 + Math.random(), 
        speed: 0.02 + (Math.random() * 0.03),
        offsetY: (Math.random() - 0.5) * 2 
    };
    centralGroup.add(dataMesh);
}

// Luz irradiando del núcleo
const coreLight = new THREE.PointLight(0x00f3ff, 20, 15);
centralGroup.add(coreLight);

// Hacer la figura central entera mucho más grande (Escala al 180%)
centralGroup.scale.set(1.8, 1.8, 1.8);
scene.add(centralGroup);

// ---- SEGUNDA CAPA (Partículas lejanas de ambiente) ----
const starsGeo = new THREE.BufferGeometry();
const starsPos = new Float32Array(2000 * 3);
for(let i=0; i<6000; i++) {
    starsPos[i] = (Math.random() - 0.5) * 100;
}
starsGeo.setAttribute('position', new THREE.BufferAttribute(starsPos, 3));
// El mismo tamaño de puntos y sizeAttenuation false para que todas sean del mismo tamaño
const starsMat = new THREE.PointsMaterial({ color: 0xff00ff, size: 4, sizeAttenuation: false, transparent: true, opacity: 0.4 });
const starsMesh = new THREE.Points(starsGeo, starsMat);
scene.add(starsMesh);

// ---- RAYCASTER E INTERACCIÓN DEL MOUSE ----
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2(-10, -10); // Inicializar fuera de pantalla
let scrollY = window.scrollY;

// Plano invisible para intersectar el raycaster a la altura de las partículas (Z=0 aprox)
const planeGeo = new THREE.PlaneGeometry(100, 100);
const planeMat = new THREE.MeshBasicMaterial({visible: false});
const invisiblePlane = new THREE.Mesh(planeGeo, planeMat);
scene.add(invisiblePlane);

document.addEventListener('mousemove', (event) => {
    // Mouse normalizado -1 a +1
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
});

// ---- BUCLE DE ANIMACIÓN ----
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    // Rotación suave de las partículas generales
    particlesMesh.rotation.y = elapsedTime * 0.05;
    particlesMesh.rotation.z = Math.sin(elapsedTime * 0.1) * 0.1;
    
    // Rotación del Átomo Cuántico
    centralGroup.rotation.y = elapsedTime * 0.1;
    centralGroup.rotation.x = Math.sin(elapsedTime * 0.5) * 0.1;
    innerCore.rotation.y = -elapsedTime * 0.8;
    innerCore.rotation.z = elapsedTime * 0.4;
    centralGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.3; // Flotación

    // Acrobacias de los anillos
    ring1.rotation.y += 0.002;
    ring1.rotation.z += 0.005;
    ring2.rotation.x -= 0.005;
    ring3.rotation.z -= 0.003;
    ring4.rotation.x += 0.004;

    // Órbitas de los "bits" de cristal alrededor del núcleo
    centralGroup.children.forEach(child => {
        if(child.userData && child.userData.speed){
             child.userData.angle += child.userData.speed;
             child.position.x = Math.cos(child.userData.angle) * child.userData.radius;
             child.position.z = Math.sin(child.userData.angle) * child.userData.radius;
             child.position.y = child.userData.offsetY + Math.sin(elapsedTime * 2 + child.userData.angle) * 0.5;
             child.rotation.x += 0.02;
             child.rotation.y += 0.03;
        }
    });
    
    // El scroll afecta la posición de la cámara dando efecto Parallax. 
    // Lo aceleramos (0.025) para que el Átomo pase rápidamente hacia arriba y desaparezca 
    camera.position.y = - (scrollY * 0.025);

    // Calcular la posición 3D real del mouse intersectando el plano invisible
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(invisiblePlane);
    
    let targetPoint = null;
    if (intersects.length > 0) {
        targetPoint = intersects[0].point;
    }

    // INTERACCIÓN DE ATRACCIÓN ("GRAVEDAD")
    const positions = particlesMesh.geometry.attributes.position.array;
    
    // Necesitamos llevar la lógica de la posición en base al mundo local del mesh
    // por lo que debemos revertir la transformación de rotación
    
    for (let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        
        let targetX = initialPosArray[i3];
        let targetY = initialPosArray[i3 + 1];
        let targetZ = initialPosArray[i3 + 2];

        // Obtener la posición en el mundo de la partícula para calcular distancia al ratón
        const localPos = new THREE.Vector3(targetX, targetY, targetZ);
        const worldPos = localPos.clone().applyMatrix4(particlesMesh.matrixWorld);

        if (targetPoint) {
            // Evaluamos la distancia en 2D (XY) para que el ratón afecte hasta al fondo más profundo en Z
            const dx = targetPoint.x - worldPos.x;
            const dy = targetPoint.y - worldPos.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            const influenceArea = 10.0; // Radio más masivo

            if (dist < influenceArea && dist > 0) {
                const dirX = dx / dist;
                const dirY = dy / dist;
                
                // Intensidad agresiva de repulsión
                const force = (influenceArea - dist) / influenceArea;
                
                // REPULSIÓN: Efecto mucho más amplio y disperso (como desplazar agua)
                targetX -= dirX * force * 15.0 + (Math.random() - 0.5) * force * 3.0; 
                targetY -= dirY * force * 15.0 + (Math.random() - 0.5) * force * 3.0;
            }
        }

        // Interpolación LINEAL más lenta al regresar (0.05) para un efecto viscoso, más rápido al ir al mouse
        positions[i3] += (targetX - positions[i3]) * 0.05;
        positions[i3 + 1] += (targetY - positions[i3 + 1]) * 0.05;
        positions[i3 + 2] += (targetZ - positions[i3 + 2]) * 0.05;

        // Mayor movimiento de ola
        positions[i3 + 1] += Math.sin(elapsedTime * 2.0 + initialPosArray[i3]) * 0.02;
    }
    
    particlesMesh.geometry.attributes.position.needsUpdate = true;
    
    // Animar estrellas
    starsMesh.rotation.y = elapsedTime * 0.02;

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Arrancar loop
animate();
