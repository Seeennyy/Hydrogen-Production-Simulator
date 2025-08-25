/**
 * 3D Visualization Module for Hydrogen Production
 * Interactive Three.js visualization of electrolysis process
 */

class HydrogenVisualization {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        // 3D Objects
        this.electrolyzer = null;
        this.cathode = null;
        this.anode = null;
        this.electrolyte = null;
        this.h2Bubbles = [];
        this.o2Bubbles = [];
        this.electrons = [];
        this.waterMolecules = [];
        
        // Animation properties
        this.animationId = null;
        this.isAnimating = false;
        this.bubbleSpeed = 0.02;
        this.electronSpeed = 0.05;
        this.moleculeSpeed = 0.01;
        
        // Initialize visualization
        this.init();
    }
    
    init() {
        try {
            // Check if Three.js is loaded
            if (typeof THREE === 'undefined') {
                throw new Error('Three.js library not loaded');
            }
            
            this.setupScene();
            this.setupCamera();
            this.setupRenderer();
            this.setupControls();
            this.createElectrolyzer();
            this.createElectrolyte();
            this.createElectrodes();
            this.createParticles();
            this.setupLighting();
            this.animate();
            this.handleResize();
            
            console.log('Visualization initialized successfully');
        } catch (error) {
            console.error('Failed to initialize visualization:', error);
            this.showFallbackMessage();
        }
    }
    
    showFallbackMessage() {
        if (this.container) {
            this.container.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #a8e6cf; text-align: center; padding: 2rem;">
                    <div>
                        <h3>3D Visualization Unavailable</h3>
                        <p>The 3D visualization could not be loaded due to missing dependencies.</p>
                        <p>Please ensure you have a modern browser with WebGL support.</p>
                        <p>Error: ${this.getErrorMessage()}</p>
                    </div>
                </div>
            `;
        }
    }
    
    getErrorMessage() {
        if (typeof THREE === 'undefined') {
            return 'Three.js library not loaded';
        }
        if (typeof THREE.OrbitControls === 'undefined') {
            return 'OrbitControls not available';
        }
        return 'Unknown error';
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
        this.scene.fog = new THREE.Fog(0x0a0a0a, 50, 200);
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(15, 10, 15);
        this.camera.lookAt(0, 0, 0);
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true 
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.renderer.domElement);
    }
    
    setupControls() {
        try {
            // Try to use OrbitControls if available
            if (typeof THREE.OrbitControls !== 'undefined') {
                this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
                this.controls.enableDamping = true;
                this.controls.dampingFactor = 0.05;
                this.controls.maxDistance = 50;
                this.controls.minDistance = 5;
                console.log('OrbitControls initialized');
            } else {
                // Fallback to basic controls
                this.setupBasicControls();
                console.log('Using basic controls (fallback)');
            }
        } catch (error) {
            console.warn('OrbitControls failed, using basic controls:', error);
            this.setupBasicControls();
        }
    }
    
    setupBasicControls() {
        // Simple mouse controls without OrbitControls
        let isMouseDown = false;
        let mouseX = 0;
        let mouseY = 0;
        
        this.renderer.domElement.addEventListener('mousedown', (event) => {
            isMouseDown = true;
            mouseX = event.clientX;
            mouseY = event.clientY;
        });
        
        this.renderer.domElement.addEventListener('mouseup', () => {
            isMouseDown = false;
        });
        
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            if (isMouseDown) {
                const deltaX = event.clientX - mouseX;
                const deltaY = event.clientY - mouseY;
                
                this.camera.position.x += deltaX * 0.01;
                this.camera.position.y -= deltaY * 0.01;
                this.camera.lookAt(0, 0, 0);
                
                mouseX = event.clientX;
                mouseY = event.clientY;
            }
        });
        
        // Add wheel zoom
        this.renderer.domElement.addEventListener('wheel', (event) => {
            const zoom = event.deltaY > 0 ? 1.1 : 0.9;
            this.camera.position.multiplyScalar(zoom);
        });
    }
    
    createElectrolyzer() {
        // Main electrolyzer tank
        const tankGeometry = new THREE.CylinderGeometry(8, 8, 12, 32);
        const tankMaterial = new THREE.MeshPhongMaterial({
            color: 0x4a90e2,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        
        this.electrolyzer = new THREE.Mesh(tankGeometry, tankMaterial);
        this.electrolyzer.position.y = 0;
        this.electrolyzer.castShadow = true;
        this.electrolyzer.receiveShadow = true;
        this.scene.add(this.electrolyzer);
        
        // Tank rim
        const rimGeometry = new THREE.TorusGeometry(8.2, 0.3, 16, 32);
        const rimMaterial = new THREE.MeshPhongMaterial({ color: 0x2c3e50 });
        const rim = new THREE.Mesh(rimGeometry, rimMaterial);
        rim.position.y = 6;
        this.scene.add(rim);
        
        // Base
        const baseGeometry = new THREE.CylinderGeometry(9, 9, 1, 32);
        const baseMaterial = new THREE.MeshPhongMaterial({ color: 0x34495e });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.y = -6.5;
        this.scene.add(base);
    }
    
    createElectrolyte() {
        // Electrolyte solution
        const electrolyteGeometry = new THREE.CylinderGeometry(7.5, 7.5, 10, 32);
        const electrolyteMaterial = new THREE.MeshPhongMaterial({
            color: 0x3498db,
            transparent: true,
            opacity: 0.6
        });
        
        this.electrolyte = new THREE.Mesh(electrolyteGeometry, electrolyteMaterial);
        this.electrolyte.position.y = 0;
        this.scene.add(this.electrolyte);
        
        // Add some texture to the electrolyte
        const texture = this.createElectrolyteTexture();
        electrolyteMaterial.map = texture;
    }
    
    createElectrolyteTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        // Create a subtle pattern
        ctx.fillStyle = '#3498db';
        ctx.fillRect(0, 0, 256, 256);
        
        for (let i = 0; i < 100; i++) {
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
            ctx.beginPath();
            ctx.arc(
                Math.random() * 256,
                Math.random() * 256,
                Math.random() * 3,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(2, 2);
        
        return texture;
    }
    
    createElectrodes() {
        // Cathode (negative electrode)
        const cathodeGeometry = new THREE.CylinderGeometry(0.3, 0.3, 8, 16);
        const cathodeMaterial = new THREE.MeshPhongMaterial({
            color: 0xe74c3c,
            emissive: 0x8e44ad,
            emissiveIntensity: 0.2
        });
        
        this.cathode = new THREE.Mesh(cathodeGeometry, cathodeMaterial);
        this.cathode.position.set(-3, 0, 0);
        this.cathode.castShadow = true;
        this.scene.add(this.cathode);
        
        // Anode (positive electrode)
        const anodeGeometry = new THREE.CylinderGeometry(0.3, 0.3, 8, 16);
        const anodeMaterial = new THREE.MeshPhongMaterial({
            color: 0xf39c12,
            emissive: 0xe67e22,
            emissiveIntensity: 0.2
        });
        
        this.anode = new THREE.Mesh(anodeGeometry, anodeMaterial);
        this.anode.position.set(3, 0, 0);
        this.anode.castShadow = true;
        this.scene.add(this.anode);
        
        // Electrode connections
        this.createElectrodeConnections();
    }
    
    createElectrodeConnections() {
        // Cathode connection wire
        const wireGeometry = new THREE.CylinderGeometry(0.1, 0.1, 4, 8);
        const wireMaterial = new THREE.MeshPhongMaterial({ color: 0x95a5a6 });
        
        const cathodeWire = new THREE.Mesh(wireGeometry, wireMaterial);
        cathodeWire.position.set(-3, 6, 0);
        cathodeWire.rotation.z = Math.PI / 2;
        this.scene.add(cathodeWire);
        
        // Anode connection wire
        const anodeWire = new THREE.Mesh(wireGeometry, wireMaterial);
        anodeWire.position.set(3, 6, 0);
        anodeWire.rotation.z = Math.PI / 2;
        this.scene.add(anodeWire);
        
        // Connection terminals
        const terminalGeometry = new THREE.SphereGeometry(0.2, 16, 16);
        const terminalMaterial = new THREE.MeshPhongMaterial({ color: 0xf1c40f });
        
        const cathodeTerminal = new THREE.Mesh(terminalGeometry, terminalMaterial);
        cathodeTerminal.position.set(-3, 8, 0);
        this.scene.add(cathodeTerminal);
        
        const anodeTerminal = new THREE.Mesh(terminalGeometry, terminalMaterial);
        anodeTerminal.position.set(3, 8, 0);
        this.scene.add(anodeTerminal);
    }
    
    createParticles() {
        // Create water molecules
        for (let i = 0; i < 50; i++) {
            this.createWaterMolecule();
        }
        
        // Create initial bubbles
        for (let i = 0; i < 20; i++) {
            this.createH2Bubble();
            this.createO2Bubble();
        }
        
        // Create electrons
        for (let i = 0; i < 30; i++) {
            this.createElectron();
        }
    }
    
    createWaterMolecule() {
        const molecule = new THREE.Group();
        
        // Oxygen atom (larger, blue)
        const oxygenGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const oxygenMaterial = new THREE.MeshPhongMaterial({ color: 0x3498db });
        const oxygen = new THREE.Mesh(oxygenGeometry, oxygenMaterial);
        molecule.add(oxygen);
        
        // Hydrogen atoms (smaller, white)
        const hydrogenGeometry = new THREE.SphereGeometry(0.15, 16, 16);
        const hydrogenMaterial = new THREE.MeshPhongMaterial({ color: 0xecf0f1 });
        
        const h1 = new THREE.Mesh(hydrogenGeometry, hydrogenMaterial);
        h1.position.set(0.4, 0.2, 0);
        molecule.add(h1);
        
        const h2 = new THREE.Mesh(hydrogenGeometry, hydrogenMaterial);
        h2.position.set(-0.4, 0.2, 0);
        molecule.add(h2);
        
        // Random position within electrolyte
        molecule.position.set(
            (Math.random() - 0.5) * 12,
            (Math.random() - 0.5) * 8,
            (Math.random() - 0.5) * 12
        );
        
        this.waterMolecules.push(molecule);
        this.scene.add(molecule);
    }
    
    createH2Bubble() {
        const bubbleGeometry = new THREE.SphereGeometry(0.2 + Math.random() * 0.3, 16, 16);
        const bubbleMaterial = new THREE.MeshPhongMaterial({
            color: 0xe74c3c,
            transparent: true,
            opacity: 0.7
        });
        
        const bubble = new THREE.Mesh(bubbleGeometry, bubbleMaterial);
        
        // Start from cathode area
        bubble.position.set(
            -3 + (Math.random() - 0.5) * 2,
            -3,
            (Math.random() - 0.5) * 2
        );
        
        // Add glow effect
        const glowGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const glowMaterial = new THREE.MeshPhongMaterial({
            color: 0xe74c3c,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        bubble.add(glow);
        
        this.h2Bubbles.push(bubble);
        this.scene.add(bubble);
    }
    
    createO2Bubble() {
        const bubbleGeometry = new THREE.SphereGeometry(0.2 + Math.random() * 0.3, 16, 16);
        const bubbleMaterial = new THREE.MeshPhongMaterial({
            color: 0xf39c12,
            transparent: true,
            opacity: 0.7
        });
        
        const bubble = new THREE.Mesh(bubbleGeometry, bubbleMaterial);
        
        // Start from anode area
        bubble.position.set(
            3 + (Math.random() - 0.5) * 2,
            -3,
            (Math.random() - 0.5) * 2
        );
        
        // Add glow effect
        const glowGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const glowMaterial = new THREE.MeshPhongMaterial({
            color: 0xf39c12,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        bubble.add(glow);
        
        this.o2Bubbles.push(bubble);
        this.scene.add(bubble);
    }
    
    createElectron() {
        const electronGeometry = new THREE.SphereGeometry(0.05, 16, 16);
        const electronMaterial = new THREE.MeshPhongMaterial({
            color: 0xf1c40f,
            emissive: 0xf39c12,
            emissiveIntensity: 0.5
        });
        
        const electron = new THREE.Mesh(electronGeometry, electronMaterial);
        
        // Random position
        electron.position.set(
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 6,
            (Math.random() - 0.5) * 10
        );
        
        this.electrons.push(electron);
        this.scene.add(electron);
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);
        
        // Main directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.camera.left = -20;
        directionalLight.shadow.camera.right = 20;
        directionalLight.shadow.camera.top = 20;
        directionalLight.shadow.camera.bottom = -20;
        this.scene.add(directionalLight);
        
        // Point lights for electrodes
        const cathodeLight = new THREE.PointLight(0xe74c3c, 1, 10);
        cathodeLight.position.copy(this.cathode.position);
        this.scene.add(cathodeLight);
        
        const anodeLight = new THREE.PointLight(0xf39c12, 1, 10);
        anodeLight.position.copy(this.anode.position);
        this.scene.add(anodeLight);
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        if (this.isAnimating) {
            this.updateParticles();
            this.updateElectrodes();
        }
        
        if (this.controls && this.controls.update) {
            this.controls.update();
        }
        
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
    
    updateParticles() {
        // Update water molecules
        this.waterMolecules.forEach(molecule => {
            molecule.rotation.y += this.moleculeSpeed;
            molecule.position.y += (Math.random() - 0.5) * 0.01;
            
            // Keep within bounds
            if (molecule.position.y > 5) molecule.position.y = -5;
            if (molecule.position.y < -5) molecule.position.y = 5;
        });
        
        // Update H2 bubbles (rise from cathode)
        this.h2Bubbles.forEach(bubble => {
            bubble.position.y += this.bubbleSpeed;
            bubble.rotation.y += 0.02;
            
            // Reset bubble when it reaches top
            if (bubble.position.y > 5) {
                bubble.position.y = -3;
                bubble.position.x = -3 + (Math.random() - 0.5) * 2;
                bubble.position.z = (Math.random() - 0.5) * 2;
            }
        });
        
        // Update O2 bubbles (rise from anode)
        this.o2Bubbles.forEach(bubble => {
            bubble.position.y += this.bubbleSpeed * 0.8; // O2 rises slower
            bubble.rotation.y += 0.02;
            
            // Reset bubble when it reaches top
            if (bubble.position.y > 5) {
                bubble.position.y = -3;
                bubble.position.x = 3 + (Math.random() - 0.5) * 2;
                bubble.position.z = (Math.random() - 0.5) * 2;
            }
        });
        
        // Update electrons (flow from anode to cathode)
        this.electrons.forEach(electron => {
            electron.position.x -= this.electronSpeed;
            electron.rotation.y += 0.1;
            
            // Reset electron when it reaches cathode
            if (electron.position.x < -3) {
                electron.position.x = 3;
                electron.position.y = (Math.random() - 0.5) * 6;
                electron.position.z = (Math.random() - 0.5) * 6;
            }
        });
    }
    
    updateElectrodes() {
        // Subtle electrode animations
        if (this.cathode && this.cathode.material) {
            this.cathode.material.emissiveIntensity = 0.2 + Math.sin(Date.now() * 0.005) * 0.1;
        }
        if (this.anode && this.anode.material) {
            this.anode.material.emissiveIntensity = 0.2 + Math.sin(Date.now() * 0.005 + Math.PI) * 0.1;
        }
    }
    
    startAnimation() {
        this.isAnimating = true;
    }
    
    stopAnimation() {
        this.isAnimating = false;
    }
    
    setBubbleSpeed(speed) {
        this.bubbleSpeed = speed * 0.02;
    }
    
    setElectronSpeed(speed) {
        this.electronSpeed = speed * 0.05;
    }
    
    updateElectrolyteOpacity(opacity) {
        if (this.electrolyte && this.electrolyte.material) {
            this.electrolyte.material.opacity = opacity;
        }
    }
    
    updateElectrodeIntensity(intensity) {
        if (this.cathode && this.cathode.material) {
            this.cathode.material.emissiveIntensity = intensity;
        }
        if (this.anode && this.anode.material) {
            this.anode.material.emissiveIntensity = intensity;
        }
    }
    
    handleResize() {
        window.addEventListener('resize', () => {
            if (this.camera && this.renderer && this.container) {
                this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
            }
        });
    }
    
    dispose() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        if (this.renderer) {
            this.renderer.dispose();
        }
        
        if (this.controls && this.controls.dispose) {
            this.controls.dispose();
        }
    }
}