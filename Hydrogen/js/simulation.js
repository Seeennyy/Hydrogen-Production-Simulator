/**
 * Hydrogen Production Simulation Engine
 * Advanced electrolysis simulation with real-time parameter calculations
 */

class HydrogenSimulation {
    constructor() {
        this.isRunning = false;
        this.simulationTime = 0;
        this.lastUpdate = Date.now();
        
        // System parameters
        this.parameters = {
            voltage: 1.8,           // Volts
            currentDensity: 1.0,    // A/cm²
            temperature: 25,         // °C
            pressure: 1,            // bar
            waterQuality: 1.0,      // ppm
            electrodeArea: 100,     // cm²
            electrolyteConcentration: 30 // wt% KOH
        };
        
        // Real-time metrics
        this.metrics = {
            efficiency: 75.2,
            h2Production: 2.4,
            o2Production: 1.2,
            powerInput: 3.2,
            energyCost: 0.08,
            cellVoltage: 1.8,
            currentEfficiency: 95.0,
            faradaicEfficiency: 98.5
        };
        
        // Historical data for charts
        this.history = {
            time: [],
            efficiency: [],
            h2Production: [],
            powerInput: [],
            temperature: [],
            pressure: []
        };
        
        // Initialize simulation
        this.initializeSimulation();
    }
    
    initializeSimulation() {
        this.updateMetrics();
        this.startDataCollection();
    }
    
    startDataCollection() {
        setInterval(() => {
            if (this.isRunning) {
                this.collectDataPoint();
            }
        }, 1000); // Collect data every second
    }
    
    collectDataPoint() {
        const currentTime = Date.now();
        const timeElapsed = (currentTime - this.simulationTime) / 1000;
        
        this.history.time.push(timeElapsed);
        this.history.efficiency.push(this.metrics.efficiency);
        this.history.h2Production.push(this.metrics.h2Production);
        this.history.powerInput.push(this.metrics.powerInput);
        this.history.temperature.push(this.parameters.temperature);
        this.history.pressure.push(this.parameters.pressure);
        
        // Keep only last 60 data points
        if (this.history.time.length > 60) {
            this.history.time.shift();
            this.history.efficiency.shift();
            this.history.h2Production.shift();
            this.history.powerInput.shift();
            this.history.temperature.shift();
            this.history.pressure.shift();
        }
    }
    
    updateParameter(name, value) {
        this.parameters[name] = parseFloat(value);
        this.updateMetrics();
        this.triggerParameterChange(name, value);
    }
    
    updateMetrics() {
        // Calculate efficiency based on parameters
        this.metrics.efficiency = this.calculateEfficiency();
        
        // Calculate production rates
        this.metrics.h2Production = this.calculateH2Production();
        this.metrics.o2Production = this.metrics.h2Production / 2; // Stoichiometric ratio
        
        // Calculate power input
        this.metrics.powerInput = this.calculatePowerInput();
        
        // Calculate energy cost
        this.metrics.energyCost = this.calculateEnergyCost();
        
        // Update cell voltage
        this.metrics.cellVoltage = this.calculateCellVoltage();
        
        // Update efficiencies
        this.metrics.currentEfficiency = this.calculateCurrentEfficiency();
        this.metrics.faradaicEfficiency = this.calculateFaradaicEfficiency();
    }
    
    calculateEfficiency() {
        // Theoretical efficiency (thermodynamic)
        const theoreticalEfficiency = 83.0; // % at 25°C
        
        // Temperature effect
        const tempEffect = 1 + (this.parameters.temperature - 25) * 0.002;
        
        // Pressure effect
        const pressureEffect = 1 + (this.parameters.pressure - 1) * 0.01;
        
        // Current density effect (higher current = lower efficiency due to overpotential)
        const currentEffect = 1 - (this.parameters.currentDensity - 0.5) * 0.1;
        
        // Water quality effect
        const waterEffect = 1 - (this.parameters.waterQuality - 0.1) * 0.005;
        
        // Voltage effect (higher voltage = lower efficiency)
        const voltageEffect = 1 - (this.parameters.voltage - 1.23) * 0.15;
        
        let efficiency = theoreticalEfficiency * tempEffect * pressureEffect * 
                        currentEffect * waterEffect * voltageEffect;
        
        // Clamp between realistic bounds
        efficiency = Math.max(60, Math.min(85, efficiency));
        
        return Math.round(efficiency * 10) / 10;
    }
    
    calculateH2Production() {
        // Faraday's law: H2 production = (I × A × η × t) / (2 × F)
        // Where: I = current density, A = electrode area, η = faradaic efficiency
        // t = time (1 minute), F = Faraday constant
        
        const faradayConstant = 96485; // C/mol
        const time = 60; // seconds
        const faradaicEfficiency = this.metrics.faradaicEfficiency / 100;
        
        const h2Moles = (this.parameters.currentDensity * this.parameters.electrodeArea * 
                         faradaicEfficiency * time) / (2 * faradayConstant);
        
        // Convert to liters per minute at STP
        const gasConstant = 0.0821; // L·atm/(mol·K)
        const temperature = this.parameters.temperature + 273.15; // Convert to Kelvin
        const pressure = this.parameters.pressure; // bar
        
        const h2Volume = (h2Moles * gasConstant * temperature) / pressure;
        
        return Math.round(h2Volume * 10) / 10;
    }
    
    calculatePowerInput() {
        // Power = Voltage × Current × Area
        const current = this.parameters.currentDensity * this.parameters.electrodeArea;
        const power = this.parameters.voltage * current / 1000; // Convert to kW
        
        return Math.round(power * 10) / 10;
    }
    
    calculateEnergyCost() {
        // Base energy cost per kWh
        const baseCost = 0.12; // $/kWh
        
        // Efficiency penalty
        const efficiencyPenalty = (85 - this.metrics.efficiency) / 85;
        
        // Temperature penalty (higher temp = higher cost)
        const tempPenalty = (this.parameters.temperature - 25) / 100;
        
        let cost = baseCost * (1 + efficiencyPenalty + tempPenalty);
        
        return Math.round(cost * 100) / 100;
    }
    
    calculateCellVoltage() {
        // Theoretical voltage (Nernst equation)
        const theoreticalVoltage = 1.23; // V at 25°C, 1 atm
        
        // Temperature effect
        const tempEffect = (this.parameters.temperature - 25) * 0.003;
        
        // Pressure effect
        const pressureEffect = (this.parameters.pressure - 1) * 0.01;
        
        // Overpotential (increases with current density)
        const overpotential = this.parameters.currentDensity * 0.3;
        
        let cellVoltage = theoreticalVoltage + tempEffect + pressureEffect + overpotential;
        
        return Math.round(cellVoltage * 100) / 100;
    }
    
    calculateCurrentEfficiency() {
        // Current efficiency depends on water quality and temperature
        let efficiency = 98.0;
        
        // Water quality effect
        efficiency -= (this.parameters.waterQuality - 0.1) * 0.1;
        
        // Temperature effect
        efficiency -= (this.parameters.temperature - 25) * 0.05;
        
        return Math.max(90, Math.min(99, Math.round(efficiency * 10) / 10));
    }
    
    calculateFaradaicEfficiency() {
        // Faradaic efficiency is typically very high for water electrolysis
        let efficiency = 99.5;
        
        // Slight decrease with higher current density
        efficiency -= (this.parameters.currentDensity - 0.5) * 0.5;
        
        // Water quality effect
        efficiency -= (this.parameters.waterQuality - 0.1) * 0.02;
        
        return Math.max(97, Math.min(99.9, Math.round(efficiency * 10) / 10));
    }
    
    startSimulation() {
        this.isRunning = true;
        this.simulationTime = Date.now();
        this.triggerSimulationStateChange('start');
    }
    
    pauseSimulation() {
        this.isRunning = false;
        this.triggerSimulationStateChange('pause');
    }
    
    resetSimulation() {
        this.isRunning = false;
        this.simulationTime = 0;
        this.history = {
            time: [],
            efficiency: [],
            h2Production: [],
            powerInput: [],
            temperature: [],
            pressure: []
        };
        this.triggerSimulationStateChange('reset');
    }
    
    autoOptimize() {
        // Find optimal parameters for maximum efficiency
        const optimalParams = this.findOptimalParameters();
        
        // Animate parameter changes
        this.animateParameterChanges(optimalParams);
        
        return optimalParams;
    }
    
    findOptimalParameters() {
        // Simple optimization algorithm
        const optimal = {
            voltage: 1.5,        // Lower voltage = higher efficiency
            currentDensity: 0.8, // Moderate current density
            temperature: 60,      // Higher temperature = better kinetics
            pressure: 5,          // Moderate pressure
            waterQuality: 0.1     // High purity water
        };
        
        return optimal;
    }
    
    animateParameterChanges(targetParams) {
        const duration = 2000; // 2 seconds
        const steps = 20;
        const stepDuration = duration / steps;
        
        let step = 0;
        const interval = setInterval(() => {
            step++;
            
            // Interpolate between current and target values
            Object.keys(targetParams).forEach(param => {
                const current = this.parameters[param];
                const target = targetParams[param];
                const progress = step / steps;
                
                const newValue = current + (target - current) * progress;
                this.updateParameter(param, newValue);
            });
            
            if (step >= steps) {
                clearInterval(interval);
            }
        }, stepDuration);
    }
    
    // Event system for UI updates
    triggerParameterChange(param, value) {
        const event = new CustomEvent('parameterChange', {
            detail: { parameter: param, value: value, metrics: this.metrics }
        });
        document.dispatchEvent(event);
    }
    
    triggerSimulationStateChange(state) {
        const event = new CustomEvent('simulationStateChange', {
            detail: { state: state, metrics: this.metrics }
        });
        document.dispatchEvent(event);
    }
    
    // Get current simulation state
    getCurrentState() {
        return {
            parameters: { ...this.parameters },
            metrics: { ...this.metrics },
            history: { ...this.history },
            isRunning: this.isRunning
        };
    }
    
    // Export simulation data
    exportData() {
        return {
            timestamp: new Date().toISOString(),
            parameters: this.parameters,
            metrics: this.metrics,
            history: this.history
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HydrogenSimulation;
}
