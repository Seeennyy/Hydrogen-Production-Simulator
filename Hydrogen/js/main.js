/**
 * Main Application Controller
 * Hydrogen Production Simulator - Main Application Logic
 */

class HydrogenApp {
    constructor() {
        this.simulation = null;
        this.visualization = null;
        this.charts = null;
        this.isInitialized = false;
        
        // UI elements
        this.controls = {};
        this.displays = {};
        
        // Initialize application
        this.init();
    }
    
    async init() {
        try {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.setupApplication());
            } else {
                this.setupApplication();
            }
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.showError('Application initialization failed. Please refresh the page.');
        }
    }
    
    setupApplication() {
        this.initializeModules();
        this.setupEventListeners();
        this.setupUI();
        this.startApplication();
        this.isInitialized = true;
        
        console.log('Hydrogen Production Simulator initialized successfully!');
    }
    
    initializeModules() {
        // Initialize simulation engine
        this.simulation = new HydrogenSimulation();
        
        // Initialize 3D visualization
        this.visualization = new HydrogenVisualization('threejs-container');
        
        // Initialize charts
        this.charts = new HydrogenCharts();
        
        // Start visualization animation
        this.visualization.startAnimation();
    }
    
    setupEventListeners() {
        // Parameter control listeners
        this.setupParameterControls();
        
        // Simulation control listeners
        this.setupSimulationControls();
        
        // Custom event listeners
        this.setupCustomEvents();
        
        // Window events
        this.setupWindowEvents();
    }
    
    setupParameterControls() {
        const parameters = ['voltage', 'current', 'temperature', 'pressure', 'water-quality'];
        
        parameters.forEach(param => {
            const slider = document.getElementById(param);
            const display = document.getElementById(`${param}-value`);
            
            if (slider && display) {
                // Store references
                this.controls[param] = slider;
                this.displays[param] = display;
                
                // Add event listeners
                slider.addEventListener('input', (e) => {
                    this.updateParameter(param, e.target.value);
                });
                
                slider.addEventListener('change', (e) => {
                    this.finalizeParameterChange(param, e.target.value);
                });
            }
        });
    }
    
    setupSimulationControls() {
        // Play/Pause button
        const playPauseBtn = document.getElementById('play-pause');
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => this.toggleSimulation());
        }
        
        // Reset button
        const resetBtn = document.getElementById('reset');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetSimulation());
        }
        
        // Auto-optimize button
        const optimizeBtn = document.getElementById('optimize');
        if (optimizeBtn) {
            optimizeBtn.addEventListener('click', () => this.autoOptimize());
        }
    }
    
    setupCustomEvents() {
        // Listen for parameter changes from simulation
        document.addEventListener('parameterChange', (event) => {
            this.updateUIFromSimulation(event.detail);
        });
        
        // Listen for simulation state changes
        document.addEventListener('simulationStateChange', (event) => {
            this.handleSimulationStateChange(event.detail);
        });
    }
    
    setupWindowEvents() {
        // Handle window resize
        window.addEventListener('resize', () => {
            if (this.visualization) {
                this.visualization.handleResize();
            }
        });
        
        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseSimulation();
            }
        });
    }
    
    setupUI() {
        // Initialize UI displays
        this.updateAllDisplays();
        
        // Add loading animations
        this.addLoadingAnimations();
        
        // Setup tooltips and help
        this.setupHelpSystem();
    }
    
    updateParameter(param, value) {
        // Update display immediately for smooth UI
        this.updateParameterDisplay(param, value);
        
        // Update simulation parameter
        if (this.simulation) {
            this.simulation.updateParameter(this.getParameterName(param), value);
        }
        
        // Update visualization based on parameter
        this.updateVisualizationFromParameter(param, value);
    }
    
    finalizeParameterChange(param, value) {
        // Finalize the parameter change
        if (this.simulation) {
            this.simulation.updateParameter(this.getParameterName(param), value);
        }
        
        // Add visual feedback
        this.addParameterChangeFeedback(param);
    }
    
    getParameterName(uiParam) {
        const paramMap = {
            'voltage': 'voltage',
            'current': 'currentDensity',
            'temperature': 'temperature',
            'pressure': 'pressure',
            'water-quality': 'waterQuality'
        };
        return paramMap[uiParam] || uiParam;
    }
    
    updateParameterDisplay(param, value) {
        const display = this.displays[param];
        if (!display) return;
        
        const unit = this.getParameterUnit(param);
        display.textContent = `${value}${unit}`;
        
        // Add visual feedback
        display.style.transform = 'scale(1.1)';
        display.style.color = '#4ecdc4';
        
        setTimeout(() => {
            display.style.transform = 'scale(1)';
            display.style.color = '#a8e6cf';
        }, 200);
    }
    
    getParameterUnit(param) {
        const units = {
            'voltage': 'V',
            'current': ' A/cm²',
            'temperature': '°C',
            'pressure': ' bar',
            'water-quality': ' ppm'
        };
        return units[param] || '';
    }
    
    updateVisualizationFromParameter(param, value) {
        if (!this.visualization) return;
        
        const numValue = parseFloat(value);
        
        switch (param) {
            case 'voltage':
                this.visualization.setElectronSpeed(numValue / 2);
                this.visualization.updateElectrodeIntensity(numValue / 10);
                break;
            case 'current':
                this.visualization.setBubbleSpeed(numValue);
                this.visualization.setElectronSpeed(numValue);
                break;
            case 'temperature':
                const opacity = 0.3 + (numValue - 20) / 100;
                this.visualization.updateElectrolyteOpacity(opacity);
                break;
            case 'pressure':
                // Pressure affects bubble behavior
                const bubbleSpeed = 0.02 / Math.sqrt(numValue);
                this.visualization.setBubbleSpeed(bubbleSpeed);
                break;
            case 'water-quality':
                // Water quality affects electrolyte clarity
                const clarity = 1 - (numValue / 100);
                this.visualization.updateElectrolyteOpacity(0.3 + clarity * 0.4);
                break;
        }
    }
    
    updateUIFromSimulation(data) {
        // Update metric displays
        this.updateMetricDisplay('efficiency', data.metrics.efficiency + '%');
        this.updateMetricDisplay('h2-production', data.metrics.h2Production + ' L/min');
        this.updateMetricDisplay('o2-production', data.metrics.o2Production + ' L/min');
        this.updateMetricDisplay('power-input', data.metrics.powerInput + ' kW');
        this.updateMetricDisplay('energy-cost', '$' + data.metrics.energyCost + '/kWh');
        
        // Update charts
        if (this.charts) {
            this.charts.updateFromSimulationData(data);
        }
    }
    
    updateMetricDisplay(id, value) {
        const display = document.getElementById(id);
        if (display) {
            display.textContent = value;
            
            // Add animation
            display.style.transform = 'scale(1.05)';
            display.style.color = '#4ecdc4';
            
            setTimeout(() => {
                display.style.transform = 'scale(1)';
                display.style.color = '#4ecdc4';
            }, 300);
        }
    }
    
    updateAllDisplays() {
        if (!this.simulation) return;
        
        const params = this.simulation.parameters;
        Object.keys(params).forEach(param => {
            const uiParam = this.getUIParameterName(param);
            if (uiParam && this.controls[uiParam]) {
                this.controls[uiParam].value = params[param];
                this.updateParameterDisplay(uiParam, params[param]);
            }
        });
        
        this.updateUIFromSimulation({ metrics: this.simulation.metrics });
    }
    
    getUIParameterName(simParam) {
        const reverseMap = {
            'voltage': 'voltage',
            'currentDensity': 'current',
            'temperature': 'temperature',
            'pressure': 'pressure',
            'waterQuality': 'water-quality'
        };
        return reverseMap[simParam];
    }
    
    toggleSimulation() {
        if (!this.simulation) return;
        
        if (this.simulation.isRunning) {
            this.pauseSimulation();
        } else {
            this.startSimulation();
        }
    }
    
    startSimulation() {
        if (!this.simulation) return;
        
        this.simulation.startSimulation();
        this.visualization.startAnimation();
        
        // Update button
        const btn = document.getElementById('play-pause');
        if (btn) {
            btn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            btn.className = 'btn btn-secondary';
        }
        
        // Add running indicator
        this.addRunningIndicator();
    }
    
    pauseSimulation() {
        if (!this.simulation) return;
        
        this.simulation.pauseSimulation();
        this.visualization.stopAnimation();
        
        // Update button
        const btn = document.getElementById('play-pause');
        if (btn) {
            btn.innerHTML = '<i class="fas fa-play"></i> Start';
            btn.className = 'btn btn-primary';
        }
        
        // Remove running indicator
        this.removeRunningIndicator();
    }
    
    resetSimulation() {
        if (!this.simulation) return;
        
        this.simulation.resetSimulation();
        this.visualization.stopAnimation();
        
        // Reset button state
        const btn = document.getElementById('play-pause');
        if (btn) {
            btn.innerHTML = '<i class="fas fa-play"></i> Start';
            btn.className = 'btn btn-primary';
        }
        
        // Reset UI
        this.updateAllDisplays();
        this.resetCharts();
        this.removeRunningIndicator();
        
        // Add reset feedback
        this.addResetFeedback();
    }
    
    autoOptimize() {
        if (!this.simulation) return;
        
        // Disable optimize button during optimization
        const btn = document.getElementById('optimize');
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Optimizing...';
        }
        
        // Run optimization
        const optimalParams = this.simulation.autoOptimize();
        
        // Update UI after optimization
        setTimeout(() => {
            this.updateAllDisplays();
            
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-magic"></i> Auto-Optimize';
            }
            
            // Show optimization results
            this.showOptimizationResults(optimalParams);
        }, 2500);
    }
    
    handleSimulationStateChange(data) {
        switch (data.state) {
            case 'start':
                this.addRunningIndicator();
                break;
            case 'pause':
                this.removeRunningIndicator();
                break;
            case 'reset':
                this.removeRunningIndicator();
                this.resetCharts();
                break;
        }
    }
    
    addRunningIndicator() {
        const container = document.querySelector('.visualization-container');
        if (container && !document.getElementById('running-indicator')) {
            const indicator = document.createElement('div');
            indicator.id = 'running-indicator';
            indicator.className = 'running-indicator';
            indicator.innerHTML = '<i class="fas fa-circle"></i> Simulation Running';
            container.appendChild(indicator);
        }
    }
    
    removeRunningIndicator() {
        const indicator = document.getElementById('running-indicator');
        if (indicator) {
            indicator.remove();
        }
    }
    
    addParameterChangeFeedback(param) {
        const control = this.controls[param];
        if (control) {
            control.style.boxShadow = '0 0 20px rgba(168, 230, 207, 0.6)';
            setTimeout(() => {
                control.style.boxShadow = '';
            }, 500);
        }
    }
    
    addResetFeedback() {
        const container = document.querySelector('.app-container');
        const feedback = document.createElement('div');
        feedback.className = 'reset-feedback';
        feedback.innerHTML = '<i class="fas fa-check-circle"></i> Simulation Reset';
        container.appendChild(feedback);
        
        setTimeout(() => {
            feedback.remove();
        }, 2000);
    }
    
    addLoadingAnimations() {
        // Add subtle loading animations to metrics
        const metrics = document.querySelectorAll('.metric');
        metrics.forEach((metric, index) => {
            metric.style.animationDelay = `${index * 0.1}s`;
            metric.classList.add('fade-in');
        });
    }
    
    setupHelpSystem() {
        // Add help tooltips to parameters
        const helpData = {
            'voltage': 'Applied voltage across electrodes. Higher voltage increases reaction rate but reduces efficiency.',
            'current': 'Current density through electrodes. Higher current increases production but causes more losses.',
            'temperature': 'Operating temperature. Higher temperature improves kinetics but increases thermal losses.',
            'pressure': 'Operating pressure. Higher pressure improves gas separation but requires more energy.',
            'water-quality': 'Water purity in ppm. Lower values (higher purity) improve efficiency and electrode life.'
        };
        
        Object.keys(helpData).forEach(param => {
            const control = this.controls[param];
            if (control) {
                this.addTooltip(control, helpData[param]);
            }
        });
    }
    
    addTooltip(element, text) {
        element.addEventListener('mouseenter', (e) => {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = text;
            document.body.appendChild(tooltip);
            
            const rect = element.getBoundingClientRect();
            tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + 'px';
            tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
            
            element.addEventListener('mouseleave', () => {
                tooltip.remove();
            }, { once: true });
        });
    }
    
    resetCharts() {
        if (this.charts) {
            this.charts.resetCharts();
        }
    }
    
    showOptimizationResults(params) {
        const results = document.createElement('div');
        results.className = 'optimization-results';
        results.innerHTML = `
            <h4><i class="fas fa-star"></i> Optimization Complete</h4>
            <p>Optimal parameters found for maximum efficiency:</p>
            <ul>
                <li>Voltage: ${params.voltage}V</li>
                <li>Current: ${params.currentDensity} A/cm²</li>
                <li>Temperature: ${params.temperature}°C</li>
                <li>Pressure: ${params.pressure} bar</li>
                <li>Water Quality: ${params.waterQuality} ppm</li>
            </ul>
        `;
        
        document.body.appendChild(results);
        
        setTimeout(() => {
            results.remove();
        }, 5000);
    }
    
    showError(message) {
        const error = document.createElement('div');
        error.className = 'error-message';
        error.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${message}`;
        document.body.appendChild(error);
        
        setTimeout(() => {
            error.remove();
        }, 5000);
    }
    
    startApplication() {
        // Start with a brief demonstration
        setTimeout(() => {
            this.startSimulation();
            
            // Stop after 5 seconds for user to explore
            setTimeout(() => {
                this.pauseSimulation();
            }, 5000);
        }, 1000);
    }
    
    // Export functionality
    exportSimulationData() {
        if (!this.simulation) return null;
        
        const data = this.simulation.exportData();
        const chartData = this.charts ? this.charts.exportChartData() : null;
        
        return {
            ...data,
            charts: chartData,
            exportTime: new Date().toISOString()
        };
    }
    
    // Import functionality
    importSimulationData(data) {
        if (!data || !this.simulation) return false;
        
        try {
            // Import parameters
            if (data.parameters) {
                Object.keys(data.parameters).forEach(param => {
                    this.simulation.updateParameter(param, data.parameters[param]);
                });
            }
            
            // Import historical data
            if (data.history) {
                this.simulation.history = data.history;
            }
            
            // Update UI
            this.updateAllDisplays();
            
            return true;
        } catch (error) {
            console.error('Failed to import simulation data:', error);
            return false;
        }
    }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.hydrogenApp = new HydrogenApp();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HydrogenApp;
}
